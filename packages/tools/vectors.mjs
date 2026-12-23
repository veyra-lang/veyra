import variants from './gen/vectors.mjs'
import { engine, integer, floats } from './runtime.mjs'
/** Row-major embeddings. Rows and queries use Float32, dot products use Float64. */
export function vectorIndex(data, width) {
  integer(width, 1, 4096, 'Dimension')
  const rows = integer(data.length / width, 1, 262144, 'Row count')
  const { a, e, bytes } = engine(variants, data.length, rows)
  floats(a.data, data)
  e.index(rows, width)
  function search(query, k = 5) {
    if (query.length !== width) throw RangeError('Query size differs from the index')
    integer(k, 1, 256, 'k')
    floats(a.query, query)
    e.search(k)
    return Array.from({ length: e.found.value }, (_, i) => ({
      index: a['top.row'][i],
      similarity: a['top.score'][i],
    }))
  }
  return { rows, width, bytes, search }
}
