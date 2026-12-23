import { fail } from './parser.mjs'

// A kernel always has a WebAssembly implementation. Only a deliberately
// restricted, statically independent subset gets a second entry point in WGSL.
const storage = '@group(0) @binding(0) var<storage, read_write> data: array<f32>;'
const access = (a, i) => 'data[' + a.offset / 4 + 'u + ' + i + ']'
function pointwise(mod, f, loop) {
  const reads = new Set(),
    writes = new Set(),
    params = [],
    state = new Map(),
    args = new Map()
  const ref = x => {
    if (x.sym.kind === 'state') {
      if (!state.has(x.sym)) {
        state.set(x.sym, params.length)
        params.push({ global: x.sym.name })
      }
      return param(state.get(x.sym))
    }
    if (x.sym.index >= f.params.length) return 'v' + x.sym.index
    if (!args.has(x.sym)) {
      args.set(x.sym, params.length)
      params.push({ arg: x.sym.name })
    }
    return param(args.get(x.sym))
  }
  const param = i => 'params[' + (i >> 2) + 'u][' + (i & 3) + 'u]'
  const prelude = []
  let next = 0
  function cache(code) {
    const v = 'aux' + next++
    prelude.push('let ' + v + ' = ' + code + ';')
    return v
  }
  function expr(x) {
    if (x.ty !== 'real') fail(x.t, 'The kernel prelude requires real-valued arithmetic.')
    if (x.kind === 'num') {
      if (!Number.isFinite(x.value)) fail(x.t, 'A GPU kernel needs finite literals.')
      if (Object.is(x.value, -0)) return '(-0.0f)'
      const s = String(x.value)
      return (
        (x.value < 0 ? '(' : '') + s + (!/[e.]/.test(s) ? '.0f' : 'f') + (x.value < 0 ? ')' : '')
      )
    }
    if (x.kind === 'read') return ref(x)
    if (x.kind === 'load') {
      if (x.index.sym !== loop.idx) fail(x.t, 'No cross-row reads are permitted in GPU kernels.')
      reads.add(x.arr.name)
      return access(x.arr, 'id.x')
    }
    if (x.kind === 'call' && mod.imports.includes(x.sym) && x.sym.name !== 'log10')
      return x.sym.name + '(' + x.args.map(expr).join(', ') + ')'
    if (x.kind === 'unary') return '(-' + expr(x.x) + ')'
    if (x.kind === 'binary') return '(' + expr(x.a) + ' ' + x.op + ' ' + expr(x.b) + ')'
    if (x.kind === 'builtin') {
      const args = x.args.map(expr)
      if (x.name === 'sqr') {
        const v = cache(args[0])
        return '(' + v + ' * ' + v + ')'
      }
      if (x.name === 'sat') return 'saturate(' + args[0] + ')'
      if (x.name === 'smooth') return 'smoothstep(0.0f, 1.0f, ' + args[0] + ')'
      if (x.name === 'clamp') return 'min(max(' + args[0] + ', ' + args[1] + '), ' + args[2] + ')'
      if (x.name === 'mix') {
        const v = cache(args[0])
        return '(' + v + ' + (' + args[1] + ' - ' + v + ') * ' + args[2] + ')'
      }
      return x.name + '(' + args.join(', ') + ')'
    }
    fail(x.t, 'Unsupported operation in kernel.')
  }
  const lines = []
  for (const s of [...f.checked.slice(0, -1), ...loop.body]) {
    const rhs = expr(s.x)
    lines.push(...prelude.splice(0))
    if (s.kind === 'init') lines.push('let v' + s.sym.index + ' = ' + rhs + ';')
    else {
      writes.add(s.a.arr.name)
      lines.push(access(s.a.arr, 'id.x') + ' = ' + rhs + ';')
    }
  }
  const count = loop.end.value
  if (params.length > 4096) fail(f.id, 'Too many uniform inputs.')
  // Flatten a two-dimensional dispatch for arrays beyond 65535 workgroups.
  const groups = Math.ceil(count / 128),
    gx = Math.min(65535, groups)
  const wgsl = `${storage}
${params.length ? '@group(0) @binding(1) var<uniform> params: array<vec4<f32>, ' + Math.ceil(params.length / 4) + '>;' : ''}
@compute @workgroup_size(128)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let index = gid.x + gid.y * ${gx * 128}u;
  if (index >= ${count}u) { return; }
  ${lines.join('\n  ').replaceAll('id.x', 'index')}
}`
  return {
    name: f.name,
    kind: 'each',
    groups: [gx, Math.ceil(groups / gx), 1],
    reads: [...reads],
    writes: [...writes],
    params,
    wgsl,
  }
}

function matrix(mod, f, operation) {
  const [, kind, list] = /^(matmul|affine)\(([^)]+)\)$/.exec(operation)
  const names = list.split(','),
    affine = kind === 'affine'
  const [a, b, c, d] = names.map(n => mod.arrays.find(a => a.name === n))
  const out = affine ? d : c,
    [m, k] = a.shape,
    n = out.shape[1]
  if (Math.max(m, n) > 65535 * 8) fail(f.id, 'Matrix exceeds WebGPU dispatch limits.')
  const bias = affine ? ' + ' + access(c, 'col') : ''
  // Match dot() on the other two targets. Sum each fourth feature into
  // its own lane, fold the pairs, then append the one to three tail terms.
  const body = affine
    ? `if(k+t<${k - (k % 4)}u) {
        partial[t%4u] += tileA[lid.y*8u+t] * tileB[t*8u+lid.x];
      }`
    : 'acc += tileA[lid.y*8u+t] * tileB[t*8u+lid.x];'
  const reducePairs = affine
    ? `tileA[i]=partial.x+partial.y;
  tileB[i]=partial.z+partial.w;
  workgroupBarrier();`
    : ''
  const finish = affine
    ? `var acc=tileA[i]+tileB[i];
    for(var j=${k - (k % 4)}u; j<${k}u; j+=1u) {
      acc += ${access(a, 'row * ' + k + 'u + j')} * ${access(b, 'col * ' + k + 'u + j')};
    }`
    : ''
  const wgsl = `${storage}
var<workgroup> tileA: array<f32, 64>;
var<workgroup> tileB: array<f32, 64>;
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let row=gid.y;
  let col=gid.x;
  let i=lid.y*8u + lid.x;
  ${affine ? 'var partial=vec4<f32>(0.0f);' : 'var acc=0.0f;'}
  for(var k=0u; k<${k}u; k+=8u) {
    tileA[i]=0.0f;
    tileB[i]=0.0f;
    if(row<${m}u && k+lid.x<${k}u) {
      tileA[i]=${access(a, 'row * ' + k + 'u + k + lid.x')};
    }
    if(col<${n}u && k+lid.y<${k}u) {
      tileB[i]=${access(b, affine ? 'col * ' + k + 'u + k + lid.y' : '(k + lid.y) * ' + n + 'u + col')};
    }
    workgroupBarrier();
    for(var t=0u; t<8u; t+=1u) {
      ${body}
    }
    workgroupBarrier();
  }
  ${reducePairs}
  if(row<${m}u && col<${n}u) {
    ${finish}
    ${access(out, 'row * ' + n + 'u + col')} = acc${bias};
  }
}`
  return {
    name: f.name,
    kind,
    reads: [...new Set(names.slice(0, -1))],
    writes: [out.name],
    groups: [Math.ceil(n / 8), Math.ceil(m / 8), 1],
    params: [],
    wgsl,
  }
}
export function gpuKernels(mod, ops) {
  return mod.funcs
    .filter(f => f.kernel)
    .map(f => {
      if (
        f.ty !== 'void' ||
        !f.checked.length ||
        f.checked.slice(0, -1).some(s => s.kind !== 'init' || s.sym.mutable) ||
        f.params.some(p => p.ty !== 'real')
      )
        fail(f.id, 'A kernel has only real inputs and one each, affine or matmul operation.')
      const s = f.checked.at(-1)
      if (s.kind === 'range' && s.pointwise) return pointwise(mod, f, s)
      if (
        s.kind === 'discard' &&
        s.x.kind === 'call' &&
        !f.params.length &&
        f.checked.length === 1
      ) {
        const match = s.x.sym.name.match(/^__vop(\d+)$/)
        if (match && /^(matmul|affine)\(/.test(ops[+match[1]]))
          return matrix(mod, f, ops[+match[1]])
      }
      fail(
        f.id,
        'GPU lowering requires a pointwise real each loop, matmul or affine. Use fn alone for sequential code.',
      )
    })
}
