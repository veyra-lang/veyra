import variants from './gen/text.mjs'
import { engine, integer, terms } from './runtime.mjs'
/** A small BM25 inverted index with one posting per distinct (document, term) pair. */
export function textIndex(documents) {
  const n = integer(documents.length, 1, 65536, 'Documents')
  let size = 0,
    total = 0
  const lists = new Map(),
    lengths = new Int32Array(n)
  for (let i = 0; i < n; i++) {
    const tokens = terms(documents[i]),
      unique = new Map()
    total += tokens.length
    lengths[i] = tokens.length
    for (const t of tokens) unique.set(t, (unique.get(t) || 0) + 1)
    for (const [key, freq] of unique) {
      if (++size > 1048576) throw RangeError('Too many postings')
      if (!lists.has(key)) lists.set(key, [])
      lists.get(key).push(i, freq)
    }
  }
  const { e, a, bytes } = engine(variants, size, n)
  const offsets = new Map()
  a['document.size'].set(lengths)
  let p = 0
  for (const [term, list] of lists) {
    offsets.set(term, [p, list.length >> 1])
    for (let i = 0; i < list.length; i += 2) {
      a['posting.doc'][p] = list[i]
      a['posting.freq'][p++] = list[i + 1]
    }
  }
  lists.clear()
  e.build(n, Math.max(1 / n, total / n))
  function search(query, k = 10) {
    integer(k, 1, 256, 'k')
    e.begin()
    for (const t of new Set(terms(query))) if (offsets.has(t)) e.term(...offsets.get(t))
    e.rank(k)
    return Array.from({ length: e.found.value }, (_, i) => {
      const index = a.best[i]
      return { index, score: a['document.score'][index] }
    })
  }
  return { bytes, postings: size, vocabulary: offsets.size, search }
}
