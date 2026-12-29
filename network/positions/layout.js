// A slot holds complete input columns and one output prefix.
export const CAP = 4096
export const ROW = 5
export const SLOT_BYTES = CAP * (4 + 4 + 1 + ROW)
export const fields = Object.freeze(
  [
    ['x', Int32Array, CAP, 'int'],
    ['z', Int32Array, CAP, 'int'],
    ['flags', Uint8Array, CAP, 'byte'],
    ['payload', Uint8Array, CAP * ROW, 'byte'],
  ].map(Object.freeze),
)

export function count(n) {
  if (!Number.isSafeInteger(n) || n < 0 || n > CAP) throw RangeError('Bad row count')
  return n
}
export function size(n, max) {
  if (!Number.isSafeInteger(n) || n < 1 || n > max) throw RangeError('Bad worker or slot count')
  return n
}
export function hasSharing() {
  return (
    typeof SharedArrayBuffer === 'function' &&
    (typeof globalThis.crossOriginIsolated === 'undefined' ||
      globalThis.crossOriginIsolated === true)
  )
}
export function slots(n = 2) {
  if (!hasSharing()) throw Error('Shared slots require an isolated browser context or Node')
  const store = new SharedArrayBuffer(size(n, 64) * SLOT_BYTES)
  let offset = 0
  return Array.from({ length: n }, () => {
    const frame = {}
    for (const [name, T, length] of fields) {
      frame[name] = new T(store, offset, length)
      offset += frame[name].byteLength
    }
    return frame
  })
}

// Use one fixed backing store. Keeping a single object also makes overlap
// checks meaningful. Distinct wrappers can alias a shared data block.
const verified = new WeakSet()
export function requireSlot(frame) {
  if (!verified.has(frame) || frame.payload.length !== CAP * ROW)
    throw TypeError('Expected validated slot views')
}
export function checkSlots(list) {
  if (!hasSharing()) throw Error('Shared memory unavailable')
  if (!Array.isArray(list)) throw TypeError('Expected slots')
  size(list.length, 64)
  const ranges = []
  let store
  const frames = Array.from(list, src => {
    const target = {}
    for (const [name, T, n] of fields) {
      const col = src?.[name]
      if (
        !ArrayBuffer.isView(col) ||
        !(col instanceof T) ||
        col.length !== n ||
        col.byteLength !== n * T.BYTES_PER_ELEMENT
      )
        throw TypeError('Wrong type or length for ' + name)
      store ??= col.buffer
      if (!(store instanceof SharedArrayBuffer) || store.growable || col.buffer !== store)
        throw TypeError('Use one fixed SharedArrayBuffer for all slots')
      const start = col.byteOffset,
        end = start + col.byteLength
      if (start % T.BYTES_PER_ELEMENT || end > store.byteLength) throw RangeError('Invalid span')
      ranges.push([start, end])
      // Snapshot the descriptor, avoiding application-defined subarray methods.
      target[name] = new T(store, start, n)
    }
    return Object.freeze(target)
  })
  ranges.sort((a, b) => a[0] - b[0])
  for (let i = 1; i < ranges.length; i++)
    if (ranges[i][0] < ranges[i - 1][1]) throw RangeError('Slots overlap')
  for (const frame of frames) verified.add(frame)
  return Object.freeze(frames)
}

export function inspect(module) {
  if (!(module instanceof WebAssembly.Module)) throw TypeError('Expected a compiled module')
  if (WebAssembly.Module.imports(module).length) throw TypeError('The example has no imports')
  const sections = WebAssembly.Module.customSections(module, 'veyra')
  if (sections.length !== 1) throw TypeError('Build with Veyra metadata')
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(sections[0]))
}

// Validate a matching compiler manifest. This checks a data contract,
// not the behaviour of arbitrary third-party executable code.
export function layout(manifest, bytes) {
  const { arrays, functions, memory, growth } = manifest
  const method = functions?.find(x => x.name === 'encode')
  if (method?.result !== 'int' || method.params?.length !== 1 || method.params[0].type !== 'int')
    throw TypeError('Expected encode(int) -> int')
  if (
    !Array.isArray(arrays) ||
    !Number.isSafeInteger(memory) ||
    memory < 0 ||
    memory % 65536 ||
    !Number.isSafeInteger(bytes) ||
    bytes < memory ||
    bytes % 65536
  )
    throw RangeError('Invalid memory size')
  const extent = growth ? growth.start : memory
  const limit = growth ? growth.maximumPages * 65536 : memory
  if (
    !Number.isSafeInteger(extent) ||
    extent < 0 ||
    extent > memory ||
    !Number.isSafeInteger(limit) ||
    limit < bytes ||
    (growth &&
      (!Number.isSafeInteger(growth.maximumPages) ||
        !Number.isSafeInteger(growth.maximum) ||
        growth.maximum < extent ||
        growth.maximum > limit))
  )
    throw RangeError('Unexpected memory layout')
  const ranges = []
  const spec = fields.map(([name, T, n, expected]) => {
    const matches = arrays.filter(a => a.name === name)
    if (matches.length !== 1) throw TypeError('Missing or duplicate ' + name)
    const row = matches[0]
    const width = T.BYTES_PER_ELEMENT
    const storage = row.storage ?? row.ty
    if (
      row.kind !== 'buffer' ||
      row.shape !== undefined ||
      row.flex !== undefined ||
      storage !== expected ||
      row.ty !== 'int' ||
      row.size !== n ||
      row.bytes !== n * width ||
      (row.stride !== undefined && row.stride !== width)
    )
      throw TypeError('Invalid layout for ' + name)
    if (
      !Number.isSafeInteger(row.offset) ||
      row.offset < 0 ||
      row.offset % width ||
      row.offset > extent - row.bytes
    )
      throw RangeError('Invalid offset for ' + name)
    const end = row.offset + row.bytes
    if (ranges.some(([a, b]) => a < end && row.offset < b)) throw RangeError('Columns overlap')
    ranges.push([row.offset, end])
    return Object.freeze({ name, T, n, offset: row.offset })
  })
  return Object.freeze({ initial: memory, limit, spec: Object.freeze(spec) })
}

// A single owner may transfer this whole backing store to a worker.
// The old wrapper becomes detached. Always borrow from the reply.
export function packetViews(data = new ArrayBuffer(SLOT_BYTES)) {
  if (!(data instanceof ArrayBuffer) || data.resizable || data.byteLength !== SLOT_BYTES)
    throw TypeError('Expected one fixed transferable buffer')
  const frame = {}
  let offset = 0
  for (const [name, T, n] of fields) {
    frame[name] = new T(data, offset, n)
    offset += frame[name].byteLength
  }
  verified.add(frame)
  return Object.freeze(frame)
}
