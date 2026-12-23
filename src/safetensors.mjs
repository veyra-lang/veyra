// Deliberately narrow SafeTensors adapter for one Veyra dense network.
// No object deserialization. The architecture is supplied by the program.
const invalid = detail => {
  throw new TypeError('SafeTensors: ' + detail)
}
const own = (o, k) => Object.hasOwn(o, k)
function mapping(vm, name, names) {
  const net = vm.manifest?.networks.find(n => n.name === name)
  if (!net) invalid('unknown network ' + name)
  const map = new Map()
  if (names && names.length !== net.layers.length) invalid('supply one prefix per layer')
  const add = (name, shape, target) => {
    if (map.has(name)) invalid('duplicate parameter name')
    map.set(name, { shape, target })
  }
  let w = net.input,
    wo = 0,
    bo = 0
  for (const [j, l] of net.layers.entries()) {
    const k = names?.[j] ?? 'layers.' + j
    if (typeof k !== 'string' || !k.length || k.length > 512) invalid('bad layer prefix')
    const h = l.width
    add(k + '.weight', [h, w], vm.arrays[name + '_weights'].subarray(wo, wo + w * h))
    add(k + '.bias', [h], vm.arrays[name + '_bias'].subarray(bo, bo + h))
    wo += w * h
    bo += h
    w = h
  }
  const activations = net.layers.map(l => l.act).join(',')
  return { map, activations }
}
export function saveSafeTensors(vm, name, names) {
  const { map, activations } = mapping(vm, name, names)
  const header = Object.create(null)
  header.__metadata__ = { format: 'pt', veyra_activations: activations }
  let size = 0
  for (const [key, { shape, target }] of map) {
    header[key] = { dtype: 'F32', shape, data_offsets: [size, size + target.byteLength] }
    size += target.byteLength
  }
  const prefix = new TextEncoder().encode(JSON.stringify(header))
  const n = Math.ceil(prefix.length / 8) * 8
  const out = new Uint8Array(8 + n + size),
    view = new DataView(out.buffer)
  view.setBigUint64(0, BigInt(n), true)
  out.fill(32, 8, 8 + n)
  out.set(prefix, 8)
  let p = 8 + n
  for (const { target } of map.values())
    for (const v of target) {
      if (!Number.isFinite(v)) invalid('non-finite weight')
      view.setFloat32(p, v, true)
      p += 4
    }
  return out
}
function half(n) {
  const sign = n & 0x8000 ? -1 : 1,
    exp = (n >>> 10) & 31,
    frac = n & 1023
  if (exp === 31) return NaN
  return sign * (exp === 0 ? frac * 2 ** -24 : (1 + frac / 1024) * 2 ** (exp - 15))
}
export function loadSafeTensors(vm, name, bytes, names) {
  if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes)
  if (!(bytes instanceof Uint8Array) || bytes.length < 10) invalid('expected a weight file')
  const { map, activations } = mapping(vm, name, names)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const n = Number(view.getBigUint64(0, true)),
    base = 8 + n
  if (n > 1048576 || base > bytes.length || bytes[8] !== 123)
    invalid('invalid header length or first character')
  const header = JSON.parse(
    new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(8, base)),
  )
  const meta = header.__metadata__
  if (meta !== undefined) {
    if (
      !meta ||
      Array.isArray(meta) ||
      typeof meta !== 'object' ||
      Object.values(meta).some(v => typeof v !== 'string')
    )
      invalid('bad metadata')
    if (own(meta, 'veyra_activations') && meta.veyra_activations !== activations)
      invalid('activation mismatch')
  }
  const namesInFile = Object.keys(header).filter(k => k !== '__metadata__')
  if (namesInFile.length !== map.size || namesInFile.some(k => !map.has(k)))
    invalid('expected exactly the declared weights and biases')
  const entries = []
  for (const [key, { shape, target }] of map) {
    const t = header[key]
    if (
      !t ||
      !Array.isArray(t.shape) ||
      shape.length !== t.shape.length ||
      shape.some((v, i) => v !== t.shape[i])
    )
      invalid('shape mismatch for ' + key)
    const type = t.dtype,
      width = type === 'F32' ? 4 : type === 'F16' || type === 'BF16' ? 2 : 0
    if (!width) invalid('expected F32, F16 or BF16')
    if (!Array.isArray(t.data_offsets) || t.data_offsets.length !== 2) invalid('bad offsets')
    const [s, e] = t.data_offsets
    if (
      !Number.isSafeInteger(s) ||
      !Number.isSafeInteger(e) ||
      s < 0 ||
      e > bytes.length - base ||
      e - s !== target.length * width
    )
      invalid('incorrect length for ' + key)
    entries.push({ s, e, width, type, target, key })
  }
  let end = 0
  for (const { s, e } of entries.sort((a, b) => a.s - b.s)) {
    if (s !== end) invalid('overlap or gap')
    end = e
  }
  if (end !== bytes.length - base) invalid('trailing data')
  const bits = new DataView(new ArrayBuffer(4))
  for (const t of entries) {
    t.temp = new Float32Array(t.target.length)
    for (let i = 0, p = base + t.s; i < t.target.length; i++, p += t.width) {
      let v
      if (t.type === 'F32') v = view.getFloat32(p, true)
      else if (t.type === 'F16') v = half(view.getUint16(p, true))
      else {
        bits.setUint32(0, view.getUint16(p, true) << 16, true)
        v = bits.getFloat32(0, true)
      }
      if (!Number.isFinite(v)) invalid('non-finite parameter in ' + t.key)
      t.temp[i] = v
    }
  }
  for (const { target, temp } of entries) target.set(temp)
  for (const k of ['velocity', 'grad', 'gradBias']) vm.arrays[name + '_' + k].fill(0)
  return name
}
