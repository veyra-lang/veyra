import variants from './gen/diff.mjs'
import { engine } from './runtime.mjs'
function split(source) {
  if (typeof source !== 'string') throw TypeError('Expected plain text')
  return source.match(/[^\r\n]*(?:\r\n|[\r\n])|[^\r\n]+$/g) || []
}
/** Exact line diff. Each operation carries original text, including its line terminator. */
export function diffLines(before, after) {
  const l = split(before),
    r = split(after)
  const { a, e } = engine(variants, Math.max(l.length, r.length))
  const ids = new Map()
  function intern(t) {
    if (!ids.has(t)) ids.set(t, ids.size)
    return ids.get(t)
  }
  a.left.set(l.map(intern))
  a.right.set(r.map(intern))
  e.compare(l.length, r.length)
  const diff = []
  let x = 0,
    y = 0
  function advance(i, j) {
    while (x < i) diff.push({ op: 'remove', text: l[x++] })
    while (y < j) diff.push({ op: 'insert', text: r[y++] })
  }
  for (let t = 0; t < e.matches.value; t++) {
    advance(a['common.ai'][t], a['common.bi'][t])
    diff.push({ op: 'equal', text: l[x++] })
    y++
  }
  advance(l.length, r.length)
  return diff
}
