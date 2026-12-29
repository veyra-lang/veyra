// A single atomic word binds the phase to the generation. Old messages
// cannot claim a later slot even if the phase has returned to READY.
import { count, ROW } from './layout.js'
export const FREE = 0,
  FILLING = 1,
  READY = 2,
  RUNNING = 3,
  DONE = 4,
  READING = 5,
  RETIRED = 6
export const LAST = 0x1fffffff
const STRIDE = 16
export function control(n) {
  return new Int32Array(new SharedArrayBuffer(n * STRIDE * 4))
}
export function validateControl(words, n) {
  if (
    !(words instanceof Int32Array) ||
    !(words.buffer instanceof SharedArrayBuffer) ||
    words.buffer.growable ||
    words.length !== n * STRIDE ||
    words.byteOffset !== 0 ||
    words.buffer.byteLength !== words.byteLength
  )
    throw TypeError('Expected a separate fixed control table')
}
export function tag(generation, phase) {
  if (
    !Number.isSafeInteger(generation) ||
    generation < 0 ||
    generation > LAST ||
    !Number.isSafeInteger(phase) ||
    phase < 0 ||
    phase > RETIRED
  )
    throw RangeError('Bad generation or phase')
  return (generation << 3) | phase
}
function at(words, i) {
  if (!Number.isSafeInteger(i) || i < 0 || i >= words.length / STRIDE) throw RangeError('Bad slot')
  return i * STRIDE
}
export function phase(words, i) {
  return Atomics.load(words, at(words, i)) & 7
}
export function claim(words, i) {
  const pos = at(words, i)
  const prev = Atomics.load(words, pos)
  if ((prev & 7) !== FREE) return 0
  const n = prev >>> 3
  if (n === LAST) {
    Atomics.compareExchange(words, pos, prev, tag(n, RETIRED))
    return 0
  }
  return Atomics.compareExchange(words, pos, prev, tag(n + 1, FILLING)) === prev ? n + 1 : 0
}
export function transition(words, i, g, prior, next) {
  const before = tag(g, prior)
  return Atomics.compareExchange(words, at(words, i), before, tag(g, next)) === before
}
export function held(words, i, g, expected) {
  return Atomics.load(words, at(words, i)) === tag(g, expected)
}
export function retire(words, i) {
  const pos = at(words, i)
  const current = Atomics.load(words, pos)
  // Terminal only. Retiring never authorises anyone to reuse a slot.
  Atomics.store(words, pos, tag(current >>> 3, RETIRED))
}

export function processBatch(words, frames, kernel, message) {
  const { slot, generation, rows } = message
  count(rows)
  if (!transition(words, slot, generation, READY, RUNNING))
    return { type: 'stale', slot, generation }
  try {
    const bytes = kernel.encode(frames[slot], rows)
    if (bytes !== -1 && bytes !== rows * ROW) throw Error('Incorrect byte count')
    if (!transition(words, slot, generation, RUNNING, DONE))
      throw Error('Retired during processing')
    return { type: 'result', slot, generation, bytes }
  } catch (e) {
    transition(words, slot, generation, RUNNING, RETIRED)
    throw e
  }
}
