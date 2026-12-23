import variants from './gen/rig.mjs'
import { engine, integer, finite, floats } from './runtime.mjs'
/** A single parent-ordered forest of local [x, y, radians] triples. */
export function pose2D(parents, from, to) {
  const n = integer(parents.length, 1, 16384, 'Bones')
  if (from.length !== 3 * n || to.length !== 3 * n)
    throw RangeError('Expected exactly three coordinates per bone')
  const { a, e, bytes } = engine(variants, n)
  for (let i = 0; i < n; i++) a.parent[i] = integer(parents[i], -1, i - 1, 'Parent')
  floats(a.a, from)
  floats(a.b, to)
  const transforms = a.matrix.subarray(0, 6 * n)
  return {
    bytes,
    length: n,
    blend(phase) {
      e.blend(n, Math.max(0, Math.min(1, finite(phase))))
      return transforms
    },
  }
}
