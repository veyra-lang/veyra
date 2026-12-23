import variants from './gen/graph.mjs'
import { engine, integer } from './runtime.mjs'
/** Edges are [prerequisite, dependent]. A node reaches itself only through a cycle. */
export function dependencyGraph(size, edges) {
  const n = integer(size, 1, 512)
  const { a, e, bytes } = engine(variants, n)
  const id = i => integer(i, 0, n - 1, 'Node')
  for (const [u, v] of edges) e.link(id(u), id(v))
  e.layout(n)
  const nodes = Array.from({ length: n }, (_, i) => ({
    index: i,
    component: a['node.component'][i],
    cycle: !!a['node.cyclic'][i],
    level: a['node.level'][i],
    offset: a['node.offset'][i],
  }))
  return {
    nodes,
    bytes,
    components: e.components.value,
    levels: e.levels.value,
    path: (u, v) => !!e.path(id(u), id(v)),
    affected(u) {
      id(u)
      const result = []
      for (let j = 0; j < n; j++) if (j !== u && e.path(u, j)) result.push(j)
      return result
    },
  }
}
