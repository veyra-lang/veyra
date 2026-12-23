import variants from './gen/profile.mjs'
import { engine, integer } from './runtime.mjs'
// Chrome DevTools CPU profile, with integer microseconds for every sample.
export function cpuProfile({ nodes, samples, timeDeltas }) {
  if (
    !Array.isArray(nodes) ||
    !Array.isArray(samples) ||
    !Array.isArray(timeDeltas) ||
    timeDeltas.length !== samples.length
  )
    throw TypeError('Expected nodes, samples and matching timeDeltas')
  const n = integer(nodes.length, 1, 131072, 'Nodes')
  const { a, e, bytes } = engine(variants, n)
  const ids = new Map()
  for (let i = 0; i < n; i++) {
    const id = nodes[i].id
    integer(id, 0, Number.MAX_SAFE_INTEGER, 'Node ID')
    if (ids.has(id)) throw Error('Duplicate node ID')
    ids.set(id, i)
  }
  function lookup(id) {
    if (!ids.has(id)) throw RangeError('Unknown node ID')
    return ids.get(id)
  }
  const parents = a['node.parent']
  parents.fill(-1)
  for (const [j, obj] of nodes.entries()) {
    if (obj.children != null && !Array.isArray(obj.children)) throw Error('Expected child IDs')
    for (const child of obj.children || []) {
      const k = lookup(child)
      if (parents[k] !== -1) throw Error('A node has multiple parents')
      parents[k] = j
    }
  }
  for (let i = 0; i < samples.length; i += 4096) {
    const len = Math.min(4096, samples.length - i)
    for (let j = 0; j < len; j++) {
      a['sample.frame'][j] = lookup(samples[i + j])
      a['sample.micros'][j] = integer(timeDeltas[i + j], 0, Number.MAX_SAFE_INTEGER, 'Time delta')
    }
    e.ingest(len)
  }
  if (!e.rollup(n)) throw Error('Cycle in CPU profile')
  let roots = 0
  for (let i = 0; i < n; i++) if (parents[i] === -1) roots++
  if (roots !== 1) throw Error('Expected exactly one CPU profile root')
  if (!Number.isSafeInteger(e.micros.value))
    throw RangeError('Accumulated time exceeds the safe integer range')
  return {
    bytes,
    micros: e.micros.value,
    frames: nodes.map(({ callFrame: f = {} }, index) => ({
      name: String(f.functionName || '(anonymous)'),
      url: String(f.url || ''),
      line: f.lineNumber ?? -1,
      column: f.columnNumber ?? -1,
      parent: parents[index],
      self: a['node.self'][index],
      total: a['node.total'][index],
    })),
  }
}
// Only self time is additive across frames. Summing inclusive time would
// double count a recursive function or adjacent levels of the same stack.
export function compareProfiles(before, after) {
  const result = new Map()
  for (const [profile, side] of [
    [before, 'before'],
    [after, 'after'],
  ]) {
    for (const { name, url, line, column, self } of profile.frames) {
      const key = JSON.stringify([name, url, line, column])
      if (!result.has(key)) result.set(key, { name, url, line, column, before: 0, after: 0 })
      result.get(key)[side] += self
    }
  }
  return [...result.values()]
    .map(item => ({ ...item, delta: item.after - item.before }))
    .sort((a, b) => b.delta - a.delta)
}
