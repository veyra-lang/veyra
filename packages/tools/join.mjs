import variants from './gen/join.mjs'
import { engine, integer } from './runtime.mjs'
/** Exact inner-join cardinality, with an optional bounded prefix in stable left order. */
export function auditJoin(left, right, { limit = 0 } = {}) {
  integer(left.length, 0, 1048576)
  integer(right.length, 0, 1048576)
  integer(limit, 0, 1048576, 'Limit')
  const { a, e, bytes } = engine(variants, Math.max(limit, left.length, right.length))
  const ids = new Map()
  function fill(row, out) {
    for (let i = 0; i < row.length; i++) {
      const v = row[i]
      if (v == null || Number.isNaN(v)) {
        out[i] = -1
        continue
      }
      if (typeof v !== 'string' && !Number.isFinite(v))
        throw TypeError('Keys must be numbers, strings or missing')
      if (!ids.has(v)) ids.set(v, ids.size)
      out[i] = ids.get(v)
    }
  }
  fill(left, a.left)
  fill(right, a.right)
  e.join(left.length, right.length, ids.size, limit)
  const k = e.emitted.value
  return {
    bytes,
    rows: e.rows.value,
    unmatchedLeft: e.unmatched.value,
    unmatchedRight: e.orphan.value,
    manyToMany: e.many.value,
    left: a['pairs.l'].slice(0, k),
    right: a['pairs.r'].slice(0, k),
  }
}
