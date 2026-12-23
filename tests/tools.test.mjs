import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createSheet,
  timeSeries,
  dependencyGraph,
  vectorIndex,
  textIndex,
  auditJoin,
  diffLines,
  packSprites,
  pose2D,
  cpuProfile,
  compareProfiles,
} from '../packages/tools/index.mjs'

let seed = 710
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const rand = n => Math.floor(random() * n)
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))

test('formula updates are atomic and count repeated and shared dependencies once', () => {
  const s = createSheet([2, 4, ['+', 0, 1], ['*', 3 + 1, 2], ['+', 2, 2], 9])
  assert.equal(s.get(3), 72)
  let changed = []
  const off = s.subscribe(rows => {
    changed = [...rows]
  })
  assert.equal(
    s.batch([
      [0, 10],
      [1, 8],
      [0, 4],
    ]),
    5,
  )
  assert.deepEqual(new Set(changed), new Set([0, 1, 2, 3, 4]))
  assert.equal(s.get(3), 288)
  assert.throws(() =>
    s.batch([
      [0, 45],
      [3, 12],
    ]),
  )
  assert.equal(s.get(0), 4)
  assert.throws(() => createSheet([['+', 1, 0], 1]), /Cyclic/)
  assert.throws(() => createSheet([['+', 0, 1]]), /Cell/)
  off()
  assert.equal(s.set(1, 8), 0)
  assert.equal(s.set(5, 7), 1)
  assert.ok(s.bytes <= 65536)
})
test('random formula graph matches an eager reevaluation', () => {
  const cells = many(1200, i =>
    i < 120 ? rand(100) : [['+', '-', 'min', 'max'][rand(4)], rand(i), rand(i)],
  )
  const s = createSheet(cells)
  for (let n = 0; n < 60; n++) {
    const i = rand(120)
    s.set(i, (cells[i] = rand(500)))
    const v = []
    for (const c of cells) {
      if (typeof c === 'number') {
        v.push(c)
        continue
      }
      const [op, u, w] = c,
        x = v[u],
        y = v[w]
      v.push(
        op === '+' ? x + y : op === '-' ? x - y : op === 'min' ? Math.min(x, y) : Math.max(x, y),
      )
    }
    assert.deepEqual([...s.snapshot()], v)
  }
})
test('time series preserves a single-sample spike, ties and gaps across scales', () => {
  const sample = many(3407, () => (rand(9) === 0 ? NaN : rand(20)))
  sample[2177] = 1000
  const t = timeSeries(sample)
  for (let i = 0; i < 200; i++) {
    const start = rand(sample.length - 1),
      end = start + 1 + rand(sample.length - start)
    const v = sample.slice(start, end).filter(Number.isFinite)
    const g = t.range(start, end)
    assert.equal(g.missing, end - start - v.length)
    if (v.length) {
      assert.equal(g.min, Math.min(...v))
      assert.equal(g.max, Math.max(...v))
      assert.equal(g.hi, sample.indexOf(g.max, start))
      assert.equal(g.lo, sample.indexOf(g.min, start))
    } else assert.ok(Number.isNaN(g.max))
  }
  for (const n of [1, 3, 4, 577, 1750, 3407, 4100]) {
    const { hi, gaps } = t.window(n)
    assert.ok(hi.includes(2177))
    assert.equal(
      gaps.reduce((a, b) => a + b),
      sample.filter(Number.isNaN).length,
    )
  }
  assert.throws(() => t.window(0))
})
test('packed reachability and strongly connected components match graph traversal across words', () => {
  const n = 77,
    edges = many(102, () => [rand(n), rand(n)])
  const g = dependencyGraph(n, edges)
  for (let i = 0; i < n; i++) {
    const seen = new Set()
    function step(x) {
      for (const [a, b] of edges)
        if (a === x && !seen.has(b)) {
          seen.add(b)
          step(b)
        }
    }
    step(i)
    assert.equal(seen.has(i), g.nodes[i].cycle)
    for (let j = 0; j < n; j++) {
      assert.equal(seen.has(j), g.path(i, j))
      if (i !== j && g.path(i, j) && g.path(j, i))
        assert.equal(g.nodes[i].component, g.nodes[j].component)
    }
    seen.delete(i)
    assert.deepEqual(new Set(g.affected(i)), seen)
  }
})
test('cosine ranking matches brute force, ignores zero vectors and keeps stable ties', () => {
  const rows = 512,
    d = 32,
    data = new Float32Array(many(rows * d, () => random() - 0.5)),
    q = data.slice(32, 64)
  data.fill(0, 0, d)
  data.set(q, d * 2)
  const index = vectorIndex(data, d)
  const norm = x => Math.sqrt(x.reduce((s, n) => s + n * n, 0))
  const ref = many(rows - 1, k => {
    const i = k + 1,
      x = data.subarray(i * d, (i + 1) * d)
    return { i, s: x.reduce((s, n, j) => s + n * q[j], 0) / (norm(q) * norm(x)) }
  }).sort((a, b) => b.s - a.s)
  const actual = index.search(q, 12)
  for (const [i, row] of actual.entries()) {
    assert.equal(row.index, ref[i].i)
    assert.ok(Math.abs(row.similarity - ref[i].s) < 1e-12)
  }
  assert.deepEqual(index.search(new Float32Array(d)), [])
  assert.throws(() => index.search([1]))
  assert.throws(() => vectorIndex([NaN], 1))
})
test('search term frequency, Unicode normalization and repeated queries', () => {
  const docs = ['Море и небо', 'море море', 'кофе', 'café', '', 'море']
  const s = textIndex(docs)
  const observed = s.search('МОРЕ')
  assert.deepEqual(
    observed.map(r => r.index),
    [1, 5, 0],
  )
  assert.equal(s.search('cafe\u0301')[0].index, 3)
  assert.deepEqual(s.search('море море'), observed)
  assert.deepEqual(s.search('inexistent'), [])
  assert.ok(s.search('небо кофе')[0].score > 0)
})
test('join preserves duplicate order, null semantics and counts beyond i32 without allocating the Cartesian product', () => {
  const x = auditJoin([1, '1', 1, 3, NaN], [1, 1, '1', null], { limit: 4 })
  assert.equal(x.rows, 5)
  assert.equal(x.manyToMany, 1)
  assert.deepEqual([...x.left], [0, 0, 1, 2])
  assert.deepEqual([...x.right], [0, 1, 2, 0])
  assert.equal(x.unmatchedLeft, 2)
  assert.equal(x.unmatchedRight, 1)
  const y = auditJoin(new Int32Array(65536), new Int32Array(65536))
  assert.equal(y.rows, 4294967296)
  assert.equal(y.left.length, 0)
})
test('line diff round-trips both sides and has minimal edit count on independent dynamic programming cases', () => {
  for (let n = 0; n < 80; n++) {
    const a = many(rand(17), () => ['🙂\n', 'A\r\n', 'Б\n', '\n'][rand(4)])
    const b = many(rand(17), () => ['🙂\n', 'A\r\n', 'Б\n', '\n'][rand(4)])
    const result = diffLines(a.join(''), b.join(''))
    for (const [text, skip] of [
      [a, 'insert'],
      [b, 'remove'],
    ])
      assert.equal(
        result
          .filter(r => r.op !== skip)
          .map(r => r.text)
          .join(''),
        text.join(''),
      )
    const ref = many(a.length + 1, () => new Int32Array(b.length + 1))
    for (let i = 0; i < a.length; i++)
      for (let j = 0; j < b.length; j++)
        ref[i + 1][j + 1] = a[i] === b[j] ? ref[i][j] + 1 : Math.max(ref[i][j + 1], ref[i + 1][j])
    assert.equal(result.filter(r => r.op === 'equal').length, ref[a.length][b.length])
  }
  assert.equal(diffLines('unbroken', 'unbroken')[0].op, 'equal')
})
test('packed textures retain their gutters with zero overlap', () => {
  const input = many(256, () => ({ width: rand(40) + 1, height: rand(40) + 1 }))
  const atlas = packSprites(input, { width: 527, padding: 2 })
  assert.ok(atlas.occupancy > 0.38 && atlas.occupancy < 1)
  const filled = new Set()
  for (const [i, { x, y, width, height }] of atlas.sprites.entries()) {
    assert.deepEqual({ width, height }, input[i])
    assert.ok(x >= 2 && x + width <= atlas.width - 2 && y >= 2 && y + height <= atlas.height - 2)
    for (let j = y - 2; j < y + height + 2; j++)
      for (let k = x - 2; k < x + width + 2; k++) {
        const index = j * atlas.width + k
        assert.ok(!filled.has(index))
        filled.add(index)
      }
  }
  assert.throws(() => packSprites([{ width: 512, height: 1 }], { width: 512, padding: 2 }))
})
test('pose interpolation takes the short arc and composes world transforms', () => {
  const rig = pose2D([-1, 0, 1], [0, 0, 3, 10, 0, 0, 0, 7, 0], [2, 4, -3, 10, 0, 0, 0, 7, 0])
  const m = rig.blend(0.5)
  assert.ok(Math.abs(m[0] + 1) < 1e-6 && Math.abs(m[10] + 9) < 1e-4 && Math.abs(m[17] + 5) < 1e-4)
  assert.equal(rig.blend(0.9), m)
  assert.throws(() => pose2D([0], [0, 0, 0], [0, 0, 0]))
})
test('profile self times add up once even for recursion, tree rollup and cycle rejection', () => {
  const data = {
    nodes: [
      { id: 2, callFrame: { functionName: 'step' }, children: [3] },
      { id: 1, children: [2] },
      { id: 3, callFrame: { functionName: 'step' } },
    ],
    samples: [1, 2, 3],
    timeDeltas: [100, 200, 300],
  }
  const p = cpuProfile(data),
    q = cpuProfile({ ...data, timeDeltas: [30, 250, 350] })
  assert.equal(p.micros, 600)
  assert.deepEqual(
    p.frames.map(f => f.total),
    [500, 600, 300],
  )
  assert.equal(compareProfiles(p, q).find(row => row.name === 'step').delta, 100)
  assert.throws(
    () =>
      cpuProfile({
        ...data,
        nodes: [
          { id: 1, children: [2] },
          { id: 2, children: [3] },
          { id: 3, children: [1] },
        ],
      }),
    /Cycle/,
  )
})

test('sheet capacity expands in steps and disconnected profiles are rejected', () => {
  const small = createSheet(new Float64Array(65536))
  const next = createSheet(new Float64Array(65537))
  assert.ok(next.bytes <= small.bytes * 2)
  assert.throws(
    () => cpuProfile({ nodes: [{ id: 1 }, { id: 2 }], samples: [2], timeDeltas: [1] }),
    /one CPU profile root/,
  )
})
