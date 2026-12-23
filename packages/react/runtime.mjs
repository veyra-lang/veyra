import { instantiate } from '@veyra-lang/veyra'
const programs = new WeakMap()
export function engine(variants, n) {
  integer(n, 0, 1048576)
  const spec = variants.find(([limit]) => limit >= n)
  if (!programs.has(spec)) {
    const bytes = Uint8Array.from(atob(spec[2]), c => c.charCodeAt(0))
    programs.set(spec, new WebAssembly.Module(bytes))
  }
  const vm = instantiate(programs.get(spec))
  return { e: vm.exports, a: vm.arrays, capacity: spec[0], bytes: vm.manifest.memory }
}
export function finite(v) {
  if (!Number.isFinite(v)) throw TypeError('Expected a finite number')
  return v
}
export function integer(n, lo, hi) {
  if (!Number.isSafeInteger(n) || n < lo || n > hi)
    throw RangeError('Expected an integer in ' + lo + '..' + hi)
  return n
}
