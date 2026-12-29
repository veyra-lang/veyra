import { count, ROW, CAP, layout, inspect, requireSlot } from './layout.js'

// One Veyra instance per worker. Only fixed scalar buffers are borrowed.
// A separate list may grow during a call and replace memory.buffer.
export function bind(exports, manifest) {
  const { memory, encode } = exports
  if (
    !(memory instanceof WebAssembly.Memory) ||
    !(memory.buffer instanceof ArrayBuffer) ||
    typeof encode !== 'function'
  )
    throw TypeError('Expected private WebAssembly memory and encode')
  const contract = layout(manifest, memory.buffer.byteLength)
  let last,
    views,
    epoch = 0
  function current() {
    const buffer = memory.buffer
    if (buffer.byteLength < contract.initial || buffer.byteLength > contract.limit)
      throw RangeError('Memory outside the declared range')
    if (buffer !== last || !views || views.x.length !== CAP) {
      const next = Object.create(null)
      for (const { name, T, n, offset } of contract.spec) next[name] = new T(buffer, offset, n)
      views = next
      last = buffer
      epoch++
    }
    return views
  }
  current()
  return Object.freeze({
    get epoch() {
      return epoch
    },
    // The calling worker has already validated and exclusively claimed the slot.
    encode(frame, n) {
      count(n)
      requireSlot(frame)
      const input = current()
      input.x.set(frame.x.subarray(0, n))
      input.z.set(frame.z.subarray(0, n))
      input.flags.set(frame.flags.subarray(0, n))
      const size = encode(n)
      const output = current()
      if (size === -1) return -1
      if (size !== n * ROW) throw RangeError('Unexpected result length')
      frame.payload.set(output.payload.subarray(0, size))
      return size
    },
  })
}
export function instantiateEncoder(module) {
  const manifest = inspect(module)
  return bind(new WebAssembly.Instance(module).exports, manifest)
}
