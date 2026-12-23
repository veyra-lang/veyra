import { instantiate } from '@veyra-lang/veyra'
const programs = new WeakMap()
export function engine(variants, capacity, rows = capacity) {
  const cfg = variants.find(([c, r]) => capacity <= c && rows <= r)
  if (!cfg) throw RangeError('Dataset exceeds the largest precompiled variant.')
  if (!programs.has(cfg)) {
    const bytes = Uint8Array.from(atob(cfg[2]), c => c.charCodeAt(0))
    programs.set(cfg, new WebAssembly.Module(bytes))
  }
  const vm = instantiate(programs.get(cfg))
  return { e: vm.exports, a: vm.arrays, bytes: vm.manifest.memory, capacity: cfg[0] }
}
export function integer(n, lo, hi, label = 'Count') {
  if (!Number.isSafeInteger(n) || n < lo || n > hi)
    throw RangeError(label + ' must be an integer from ' + lo + ' to ' + hi)
  return n
}
export function finite(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) throw TypeError('Expected a finite number')
  return n
}
export function floats(to, src) {
  if (src.length > to.length) throw RangeError('Input too long')
  for (let i = 0; i < src.length; i++) {
    const n = finite(src[i])
    if (!Number.isFinite(Math.fround(n))) throw RangeError('Value exceeds Float32 range')
    to[i] = n
  }
}
export function terms(text) {
  if (typeof text !== 'string') throw TypeError('Expected a string')
  return (
    text
      .normalize('NFKC')
      .toLowerCase()
      .match(/[\p{L}\p{N}\p{M}]+/gu) || []
  )
}
