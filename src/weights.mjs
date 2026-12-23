// Portable inference files. The header records the layer shape and activations.
// No executable code, optimizer state, input samples or application globals.
const activations = ['linear', 'relu', 'tanh', 'sigmoid', 'softmax']
const magic = [86, 89, 78, 49] // VYN1
function spec(vm, name) {
  const def = vm.manifest?.networks?.find(n => n.name === name)
  if (!def) throw TypeError('Unknown Veyra network ' + name)
  return def
}
function header(net, mode) {
  const size = 12 + 8 * net.layers.length
  const out = new Uint8Array(size),
    view = new DataView(out.buffer)
  out.set(magic)
  out[4] = mode === 'int8' ? 8 : 32
  out[5] = net.layers.length
  view.setUint32(8, net.input, true)
  for (const [j, l] of net.layers.entries()) {
    view.setUint32(12 + 8 * j, l.width, true)
    out[16 + 8 * j] = activations.indexOf(l.act)
  }
  return out
}
function sections(vm, net, mode) {
  const keys = mode === 'int8' ? ['packed', 'scales', 'frozenBias'] : ['weights', 'bias']
  return keys.map(k => vm.arrays[net.name + '_' + k])
}
function valid(value, isScale) {
  if (!Number.isFinite(value) || (isScale && value <= 0))
    throw RangeError('Invalid network parameter')
}
export function saveWeights(vm, name, mode = 'f32') {
  if (!['f32', 'int8'].includes(mode)) throw RangeError('Expected f32 or int8')
  const net = spec(vm, name),
    prefix = header(net, mode)
  if (mode === 'int8') vm.call(name + '_pack')
  const parts = sections(vm, net, mode)
  const out = new Uint8Array(prefix.length + parts.reduce((n, col) => n + col.byteLength, 0))
  out.set(prefix)
  const view = new DataView(out.buffer)
  let p = prefix.length
  for (const [idx, col] of parts.entries())
    for (const v of col) {
      if (col instanceof Int32Array) view.setInt32(p, v, true)
      else {
        valid(v, mode === 'int8' && idx === 1)
        view.setFloat32(p, v, true)
      }
      p += 4
    }
  return out
}
export function loadWeights(vm, name, bytes) {
  if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes)
  if (!(bytes instanceof Uint8Array)) throw TypeError('Expected byte array')
  const net = spec(vm, name),
    mode = bytes[4] === 8 ? 'int8' : 'f32',
    prefix = header(net, mode)
  const parts = sections(vm, net, mode)
  const size = prefix.length + parts.reduce((n, col) => n + col.byteLength, 0)
  if (bytes.byteLength !== size || prefix.some((x, i) => x !== bytes[i]))
    throw TypeError('Incompatible VYN1 file')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let p = prefix.length
  const prepared = parts.map((col, idx) => {
    const next = new col.constructor(col.length)
    for (let i = 0; i < next.length; i++) {
      if (next instanceof Int32Array) next[i] = view.getInt32(p, true)
      else {
        next[i] = view.getFloat32(p, true)
        valid(next[i], mode === 'int8' && idx === 1)
      }
      p += 4
    }
    return next
  })
  prepared.forEach((v, i) => parts[i].set(v))
  if (mode === 'f32') {
    for (const k of ['velocity', 'grad', 'gradBias']) vm.arrays[name + '_' + k].fill(0)
  }
  return mode
}
