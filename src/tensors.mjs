import { generated, fail } from './parser.mjs'
import { constantScope } from './check.mjs'
import { networkSource } from './network.mjs'

const ops = new Set([
  'matmul',
  'affine',
  'softmax',
  'argmax',
  'normalize',
  'attention',
  'causal',
  'cosine',
])
const same = (a, b) => a.join() === b.join()

function kernel(op, names, shapes, t, id) {
  const [a, b, c, d] = names,
    [x, y, z, w] = shapes
  const bad = msg =>
    fail(
      t,
      op +
        ' needs ' +
        msg +
        '. Received ' +
        shapes.map(shape => '[' + shape.join(', ') + ']').join(', ') +
        '.',
    )
  const distinct = () => {
    if (names.slice(0, -1).includes(names.at(-1)))
      fail(t, 'The output of ' + op + ' must not alias an input.')
  }
  switch (op) {
    case 'matmul':
      if (
        names.length !== 3 ||
        x.length !== 2 ||
        y.length !== 2 ||
        !same(z, [x[0], y[1]]) ||
        x[1] !== y[0]
      )
        bad('A[m,k], B[k,n], out[m,n]')
      distinct()
      return `fn ${id}(){
        for __vi in 0..${x[0]} {
          for __vj in 0..${y[1]} {
            var __vsum = 0.0
            for __vk in 0..${x[1]} { __vsum += ${a}[__vi,__vk] * ${b}[__vk,__vj] }
            ${c}[__vi,__vj] = __vsum
          }
        }
      }`
    case 'affine':
      if (
        names.length !== 4 ||
        x.length !== 2 ||
        y.length !== 2 ||
        x[1] !== y[1] ||
        !same(z, [y[0]]) ||
        !same(w, [x[0], y[0]])
      )
        bad('X[batch,in], W[out,in], bias[out], out[batch,out]')
      distinct()
      return `fn ${id}(){
        for __vi in 0..${x[0]} {
          for __vj in 0..${y[0]} {
            ${d}[__vi,__vj] = dot(${a},__vi*${x[1]},${b},__vj*${x[1]},${x[1]}) + ${c}[__vj]
          }
        }
      }`
    case 'argmax':
      if (names.length !== 1 || x.length !== 1) bad('one vector')
      return `fn ${id}()->int {
        var __vmax = 0
        for __vi in 1..${x[0]} { if ${a}[__vi] > ${a}[__vmax] { __vmax = __vi } }
        return __vmax
      }`
    case 'normalize':
      if (names.length !== 1 || x.length !== 1) bad('one vector')
      return `fn ${id}(){
        var __vsum=0.0f64
        for __vi in 0..${x[0]} { __vsum+=sqr(double(${a}[__vi])) }
        let __vlen = sqrt(__vsum)
        if __vlen>0.0 { for __vi in 0..${x[0]} { ${a}[__vi]=real(double(${a}[__vi])/__vlen) } }
      }`
    case 'cosine':
      if (names.length !== 2 || x.length !== 1 || !same(x, y)) bad('two equal length vectors')
      return `fn ${id}()->real {
        var __vaa=0.0f64 var __vbb=0.0f64 var __vab=0.0f64
        for __vi in 0..${x[0]} {
          let __vu=double(${a}[__vi]) let __vv=double(${b}[__vi])
          __vaa+=sqr(__vu) __vbb+=sqr(__vv) __vab+=__vu*__vv
        }
        let __vden = sqrt(__vaa) * sqrt(__vbb)
        return __vden > 0.0 ? real(clamp(__vab / __vden,-1.0,1.0)) : 0.0
      }`
    case 'softmax': {
      if (names.length !== 1) bad('a vector or matrix')
      const at = x.length === 1 ? a + '[__vj]' : a + '[__vi,__vj]'
      return `fn ${id}(){
        for __vi in 0..${x.length === 1 ? 1 : x[0]} {
          var __vmax = ${at.replace('__vj', '0')}
          for __vj in 1..${x.at(-1)} { __vmax = max(__vmax,${at}) }
          var __vsum=0.0
          for __vj in 0..${x.at(-1)} {
            let __vp=exp(${at}-__vmax)
            ${at}=__vp
            __vsum+=__vp
          }
          for __vj in 0..${x.at(-1)} { ${at}/=__vsum }
        }
      }`
    }
    case 'attention':
    case 'causal': {
      if (
        names.length !== 4 ||
        x.length !== 2 ||
        y.length !== 2 ||
        z.length !== 2 ||
        x[1] !== y[1] ||
        z[0] !== y[0] ||
        !same(w, [x[0], z[1]])
      )
        bad('Q[m,d], K[n,d], V[n,v], out[m,v]')
      if (op === 'causal' && x[0] !== y[0]) bad('equal query and key counts')
      distinct()
      // Online softmax. No score matrix: one output row is the accumulator.
      const limit = op === 'causal' ? '__vi+1' : String(y[0])
      return `fn ${id}(){
        let __vscale=1.0 / sqrt(real(${x[1]}))
        for __vi in 0..${x[0]} {
          var __vmax=-3.4028234e38
          var __vsum=0.0
          for __vk in 0..${z[1]} { ${d}[__vi,__vk]=0.0 }
          for __vj in 0..${limit} {
            let __vs=dot(${a},__vi*${x[1]},${b},__vj*${x[1]},${x[1]})*__vscale
            let __vm=max(__vmax,__vs)
            let __vold=exp(__vmax-__vm)
            let __vnew=exp(__vs-__vm)
            __vsum=__vold*__vsum+__vnew
            for __vk in 0..${z[1]} {
              ${d}[__vi,__vk]=${d}[__vi,__vk]*__vold + ${c}[__vj,__vk]*__vnew
            }
            __vmax=__vm
          }
          for __vk in 0..${z[1]} { ${d}[__vi,__vk]/=__vsum }
        }
      }`
    }
  }
}

export function lower(defs) {
  const shapes = new Map(),
    consts = constantScope(),
    networks = [],
    netNames = new Set(),
    out = [],
    helpers = new Map()
  function size(x) {
    const n = consts.readInt(x)
    if (!Number.isSafeInteger(n) || n <= 0 || n > 16777216)
      fail(x.t, 'Expected a positive constant tensor extent up to 16,777,216.')
    return n
  }
  function dimension(def) {
    const shape = def.dims.map(size)
    if (!shape.length || shape.length > 2 || shape[0] * (shape[1] ?? 1) > 16777216)
      fail(def.id, 'Expected a vector or matrix with at most 16,777,216 elements.')
    return shape
  }
  for (const d of defs) {
    const name = d.id.text
    if (name.startsWith('__v') || ops.has(name))
      fail(d.id, 'This name is reserved for tensor kernels.')
    consts.record(d)
    if (d.kind === 'tensor') {
      const shape = dimension(d)
      shapes.set(name, shape)
      out.push({
        ...d,
        kind: 'buffer',
        ty: 'real',
        shape,
        size: { kind: 'num', t: d.id, type: 'integer', value: shape[0] * (shape[1] ?? 1) },
      })
    } else if (d.kind === 'net') {
      if (netNames.has(name)) fail(d.id, 'Duplicate network ' + name + '.')
      netNames.add(name)
      const dims = dimension(d)
      if (dims.length !== 1 || d.layers.length < 1 || d.layers.length > 16)
        fail(d.id, 'A network takes one input width and 1 to 16 layers.')
      const layers = d.layers.map((l, i) => {
        const act = l.act.text,
          width = size(l.width)
        if (!['linear', 'relu', 'tanh', 'sigmoid', 'softmax'].includes(act))
          fail(l.act, 'Expected linear, relu, tanh, sigmoid or softmax.')
        if (act === 'softmax' && i !== d.layers.length - 1)
          fail(l.act, 'Softmax is an output activation.')
        return { width, act }
      })
      const spec = { name, input: dims[0], layers }
      const source = networkSource(spec, d.id)
      networks.push(spec)
      out.push(...generated(source, '<net ' + name + '>'))
      for (const [prop, n] of [
        ['input', spec.input],
        ['target', layers.at(-1).width],
        ['output', layers.at(-1).width],
      ])
        shapes.set(name + '_' + prop, [n])
    } else out.push(d)
  }
  // Rewrite only statically known network members. Every generated helper is
  // checked by the same type checker and goes through the normal Wasm emitter.
  function visit(o) {
    if (!o || typeof o !== 'object') return
    if (Array.isArray(o)) {
      for (const v of o) visit(v)
      return
    }
    for (const k of Object.keys(o)) if (k !== 't' && k !== 'file') visit(o[k])
    if (o.kind === 'member' && o.a.kind === 'id' && netNames.has(o.a.name)) {
      const prefix = o.a.name + '_',
        name = prefix + o.prop
      if (
        ![
          'input',
          'output',
          'target',
          'weights',
          'bias',
          'grad',
          'gradBias',
          'velocity',
          'packed',
          'scales',
          'frozenBias',
        ].includes(o.prop)
      )
        fail(o.t, 'Unknown network buffer ' + o.prop + '.')
      o.kind = 'id'
      o.name = name
      o.t = { ...o.t, text: name }
    } else if (o.kind === 'call') {
      const [owner, method] = o.name.split('.')
      if (method && netNames.has(owner)) {
        if (
          !['seed', 'predict', 'loss', 'backward', 'step', 'train', 'pack', 'predict8'].includes(
            method,
          )
        )
          fail(o.t, 'Unknown network method ' + method + '.')
        o.name = owner + '_' + method
        o.t = { ...o.t, text: o.name }
      }
      if (ops.has(o.name)) {
        const names = o.args.map(({ x, label }) => {
          if (label || x.kind !== 'id' || !shapes.has(x.name)) fail(x.t, 'Expected a tensor name.')
          return x.name
        })
        const key = o.name + '(' + names.join(',') + ')'
        if (!helpers.has(key)) {
          const id = '__vop' + helpers.size
          helpers.set(key, {
            id,
            source: kernel(
              o.name,
              names,
              names.map(n => shapes.get(n)),
              o.t,
              id,
            ),
          })
        }
        o.name = helpers.get(key).id
        o.t = { ...o.t, text: o.name }
        o.args = []
      }
    }
  }
  // A local shadow could otherwise redirect an apparent tensor operation
  // to a module-level buffer. Reserve tensor and net names in function scopes.
  for (const d of out) {
    if (d.kind === 'fn' && !d.generated) {
      const checkLocal = t => {
        if (t && (netNames.has(t.text) || shapes.has(t.text)))
          fail(t, 'Local name shadows a tensor or network.')
      }
      for (const p of d.params) checkLocal(p.id)
      const walk = body => {
        for (const s of body) {
          checkLocal(s.id)
          if (s.body) walk(s.body)
          if (s.yes) walk(s.yes)
          if (s.no) walk(s.no)
        }
      }
      walk(d.body)
    }
    visit(d)
  }
  for (const { id, source } of helpers.values())
    out.push(...generated(source, '<tensor ' + id + '>'))
  return { defs: out, networks, kernels: [...helpers.keys()] }
}
