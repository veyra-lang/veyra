// Small WebAssembly writer. No external assembler, dynamic JS evaluation or text translation.
// See https://webassembly.github.io/spec/core/binary/
const utf = new TextEncoder()
export const codeOf = { int: 0x7f, bool: 0x7f, real: 0x7d, double: 0x7c, v128: 0x7b, void: 0x40 }
export function u(n) {
  const b = []
  do {
    const byte = n & 127
    n >>>= 7
    b.push(byte | (n ? 128 : 0))
  } while (n)
  return b
}
export function signed(n) {
  const b = []
  n |= 0
  for (;;) {
    const byte = n & 127
    n >>= 7
    if ((!n && !(byte & 64)) || (n === -1 && byte & 64)) return [...b, byte]
    b.push(byte | 128)
  }
}
export function literal(ty, n) {
  if (ty === 'int' || ty === 'bool') return [0x41, ...signed(n)]
  const is32 = ty === 'real'
  const buf = new ArrayBuffer(is32 ? 4 : 8),
    dv = new DataView(buf)
  if (is32) dv.setFloat32(0, n, true)
  else dv.setFloat64(0, n, true)
  return [is32 ? 0x43 : 0x44, ...new Uint8Array(buf)]
}
const sized = a => [...u(a.length), ...a]
const str = text => sized(utf.encode(text))
const vector = arr => [...u(arr.length), ...arr.flat()]
const section = (id, arr) => (arr.length ? [id, ...sized(vector(arr))] : [])
const custom = (name, content) => [0, ...sized([...str(name), ...content])]
// JSON turns -0 into 0 and nonfinite numbers into null. Use explicit
// spellings on the wire and only decode numeric parameter defaults.
export function jsonNumber(_key, value) {
  if (typeof value !== 'number') return value
  if (Object.is(value, -0)) return '-0'
  return Number.isFinite(value) ? value : String(value)
}
export function assemble(mod, manifest) {
  const types = [],
    signature = new Map()
  function type(params, result) {
    const bytes = [
      0x60,
      ...vector(params.map(p => codeOf[p.ty])),
      ...vector(result === 'void' ? [] : [codeOf[result]]),
    ]
    const key = bytes.join(',')
    if (!signature.has(key)) {
      signature.set(key, types.length)
      types.push(bytes)
    }
    return u(signature.get(key))
  }
  const imp = mod.imports.map(f => [
    ...str(f.namespace || 'math'),
    ...str(f.name),
    0,
    ...type(f.params, f.ty),
  ])
  const fns = mod.funcs.map(f => type(f.params, f.ty))
  const pages = Math.ceil(mod.bytes / 65536)
  const memory = pages ? [[1, ...u(pages), ...u(pages)]] : []
  const globals = mod.states.map(s => [codeOf[s.ty], 1, ...literal(s.ty, s.value), 0x0b])
  const exports = []
  if (pages) exports.push([...str('memory'), 2, 0])
  mod.states.forEach(s => exports.push([...str(s.name), 3, ...u(s.index)]))
  mod.funcs.forEach(f => {
    if (f.pub) exports.push([...str(f.name), 0, ...u(f.index)])
  })
  const code = mod.funcs.map(f => {
    const groups = []
    for (const local of f.locals.slice(f.params.length)) {
      const ty = codeOf[local.ty]
      if (groups.at(-1)?.ty === ty) groups.at(-1).n++
      else groups.push({ ty, n: 1 })
    }
    const locals = vector(groups.map(g => [...u(g.n), g.ty]))
    return sized([...locals, ...f.bodyBytes, 0x0b])
  })
  const names = [...mod.imports, ...mod.funcs].map(f => [...u(f.index), ...str(f.name)])
  const info = mod.options.metadata
    ? [
        ...custom('name', [1, ...sized(vector(names))]),
        ...custom('veyra', utf.encode(JSON.stringify(manifest, jsonNumber))),
      ]
    : []
  return Uint8Array.from([
    0,
    97,
    115,
    109,
    1,
    0,
    0,
    0,
    ...section(1, types),
    ...section(2, imp),
    ...section(3, fns),
    ...section(5, memory),
    ...section(6, globals),
    ...section(7, exports),
    ...section(10, code),
    ...info,
  ])
}
