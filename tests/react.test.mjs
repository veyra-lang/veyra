import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToString } from 'react-dom/server'
import {
  rowLayout,
  pointLayout,
  planKeys,
  VirtualList,
  PointCloud,
  useVeyra,
  useCell,
  createStore,
} from '../packages/react/index.mjs'
import { load } from '../src/index.mjs'
import { createSheet } from '../packages/tools/index.mjs'
test('Fenwick prefix, point lookup, resizing with an anchor and a million rows', () => {
  const t = rowLayout(1000000, 24)
  assert.equal(t.total, 24000000)
  assert.equal(t.index(23999999), 999999)
  assert.equal(t.measure(2, 34, 4), 10)
  assert.equal(t.index(72), 2)
  assert.equal(t.offset(4), 106)
  assert.deepEqual(t.window(0, 72, 0), { start: 0, end: 3, y: 0 })
  assert.equal(t.measure(18, 76, 4), 0)
  for (const height of [-1, 0, NaN]) assert.throws(() => t.measure(0, height))
})
test('key planner minimises moves and preserves ascending old indices', () => {
  const a = planKeys([1, 2, 3, 4, 5], [5, 1, 2, 3, 4])
  assert.equal(a.moves, 1)
  assert.equal(a.removed, 0)
  assert.throws(() => planKeys([1], [1, 1]), /Duplicate/)
  function permute(a, fn, l = 0) {
    if (l === a.length) return fn(a)
    for (let j = l; j < a.length; j++) {
      ;[a[j], a[l]] = [a[l], a[j]]
      permute(a, fn, l + 1)
      ;[a[j], a[l]] = [a[l], a[j]]
    }
  }
  permute([0, 1, 2, 3, 4], a => {
    const out = planKeys([0, 1, 2, 3, 4], a)
    const seq = a.filter((_, i) => out.keep[i])
    assert.deepEqual(
      seq,
      [...seq].sort((a, b) => a - b),
    )
    let max = 0
    for (let j = 0; j < 32; j++) {
      const pick = a.filter((_, i) => j & (1 << i))
      if (pick.every((n, i) => i === 0 || n > pick[i - 1])) max = Math.max(max, pick.length)
    }
    assert.equal(out.moves, 5 - max)
  })
})
test('SSR contains labels, list semantics, selected values and table data without a browser', () => {
  const x = [0, 5, 10],
    y = [20, 0, -10],
    domain = [0, 10, -10, 20]
  const layout = pointLayout(x, y)
  const view = layout.map(domain, 300, 300)
  assert.equal(view.x[1], 150)
  assert.equal(layout.pick(151, 202), 1)
  assert.equal(layout.pick(20, 54), -1)
  const chart = renderToString(
    h(PointCloud, { label: 'Balance', description: 'Drops from 20 to -10.', x, y, domain }),
  )
  assert.match(chart, /Drops from 20/)
  assert.match(chart, /<td>-10<\/td>/)
  const list = renderToString(
    h(VirtualList, {
      label: 'Items',
      count: 40000,
      height: 120,
      estimate: 20,
      renderItem: i => 'row ' + i,
    }),
  )
  assert.match(list, /aria-setsize="40000"/)
  assert.match(list, /row 0/)
  assert.doesNotMatch(list, /row 200/)
})
test('batched subscriptions, sheets and React server snapshots share one source of truth', () => {
  const store = createStore(load('state balance=9 pub fn add(n:int){balance+=n}'))
  const sheet = createSheet([2, 4, ['*', 0, 1]])
  let calls = 0
  const off = store.subscribe(() => calls++)
  store.batch(() => {
    store.call('add', 3)
    store.call('add', 5)
  })
  assert.equal(calls, 1)
  off()
  function Read() {
    return h(
      'output',
      null,
      String(useVeyra(store, vm => vm.exports.balance.value) + useCell(sheet, 2)),
    )
  }
  assert.equal(renderToString(h(Read)), '<output>25</output>')
})
