// Public package API (including JS wrappers) vs standalone TypeScript in one Node process.
import { fileURLToPath } from 'node:url'
import { writeFileSync as write } from 'node:fs'
import { cpus, arch, platform, release } from 'node:os'
import assert from 'node:assert/strict'
import * as tools from '../../packages/tools/index.mjs'
import * as ts from './reference.ts'
import { version } from '../../src/index.mjs'
import diffVariants from '../../packages/tools/gen/diff.mjs'
import { engine } from '../../packages/tools/runtime.mjs'
process.chdir(fileURLToPath(new URL('../..', import.meta.url)))

const smoke = process.argv.includes('--quick')
const rounds = smoke ? 5 : 21,
  goal = smoke ? 1 : 12
const middle = list => list.slice().sort((x, y) => x - y)[list.length >> 1]
const report = {
  when: new Date().toISOString(),
  node: process.version,
  v8: process.versions.v8,
  cpu: cpus()[0]?.model,
  os: [platform(), arch(), release()].join(' '),
  version,
  rounds,
  goalMs: goal,
  unit: 'microseconds',
  seed: 17935,
  cases: {},
}
let seed = report.seed
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const int = n => Math.floor(random() * n)
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const close = (a, b, tol = 1e-10) =>
  assert.ok(
    Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)),
    a + ' != ' + b,
  )
let sink = 0
// Escape every constructed index through the same single slot, including
// the specialised TypeScript closures, without retaining a history.
let built
function retain(value) {
  built = value
  return 1
}
function measure(fn, n) {
  const t = performance.now()
  let out = 0
  for (let i = 0; i < n; i++) out += fn(i)
  const elapsed = performance.now() - t
  assert.ok(Number.isFinite(out))
  sink += out
  return elapsed
}
function compare(fnA, fnB) {
  // Identical per-round operation counts, in complete blocks of the input
  // cycle. Both programs see the same inputs and run the same number of times.
  const calls = [fnA, fnB],
    samples = [[], []]
  let batch = 1
  for (let i = 0; i < 4; i++) {
    measure(fnA, 1)
    measure(fnB, 1)
  }
  while (batch < 16384) {
    const t = Math.min(measure(fnA, batch), measure(fnB, batch))
    if (t >= goal * 0.5) break
    batch *= 2
  }
  for (let r = 0; r < rounds; r++)
    for (let j = 0; j < 2; j++) {
      const k = (r + j) & 1
      samples[k].push(+((measure(calls[k], batch) * 1000) / batch).toFixed(6))
    }
  const [a, b] = samples.map(raw => ({ median: middle(raw), raw }))
  return { batch, veyra: a, typescript: b, ratio: b.median / a.median }
}
function record(id, operation, baseline, check, bytes, a, b, verify, setup) {
  verify()
  const time = compare(a, b)
  verify()
  const build = setup ? compare(...setup.map(fn => () => retain(fn()))) : undefined
  if (setup) {
    assert.ok(built)
    built = null
  }
  report.cases[id] = { operation, baseline, check, bytes, time, build }
  console.log(
    id,
    bytes,
    'B',
    time.veyra.median,
    time.typescript.median,
    'µs',
    time.ratio.toFixed(2) + '×',
  )
}
{
  const n = 32768,
    values = many(n, () => int(1000)),
    last = n * 2 - 2
  const cells = values.concat(many(n - 1, i => ['+', 2 * i, 2 * i + 1]))
  const a = tools.createSheet(cells),
    b = ts.sumTree(values)
  const edit = many(32, i => [i * 997, values[i * 997] + 1])
  const cycle = [...edit, ...edit.map(([i]) => [i, values[i]])]
  const va = () => {
    let sum = 0
    for (const [i, v] of cycle) {
      a.set(i, v)
      sum += a.get(last)
    }
    return sum
  }
  const vb = () => {
    let sum = 0
    for (const [i, v] of cycle) sum += b.set(i, v)
    return sum
  }
  record(
    'sheet',
    '64 edits and root reads in a tree of 65,535 cells.',
    'TypeScript uses the exact parent formula of a balanced sum tree. Veyra accepts arbitrary acyclic formulas and maintains a change list for subscribers.',
    'All intermediate root values and every final cell.',
    a.bytes,
    va,
    vb,
    () => {
      for (const [i, v] of cycle) {
        a.set(i, v)
        assert.equal(a.get(last), b.set(i, v))
      }
      assert.deepEqual(a.snapshot(), b.values)
    },
    [() => tools.createSheet(cells), () => ts.sumTree(values)],
  )
}
{
  const n = 262144,
    data = Float64Array.from(many(n, i => (i % 757 === 0 ? NaN : int(9000) / 32)))
  const a = tools.timeSeries(data),
    b = ts.extrema(data)
  const va = i => a.window(768, (i & 7) * 191, n - 91),
    vb = i => b(768, (i & 7) * 191, n - 91)
  record(
    'series',
    'Map 262,144 signal samples to 768 pixel columns.',
    'Both versions build a segment tree. The TypeScript version reuses the supplied power-of-two input. Veyra validates and copies it.',
    'All minimum and maximum indices and gap counts in eight viewports.',
    a.bytes,
    i => va(i).hi[11],
    i => vb(i).hi[11],
    () => {
      for (let i = 0; i < 8; i++) assert.deepEqual(va(i), vb(i))
    },
    [() => tools.timeSeries(data), () => ts.extrema(data)],
  )
}
{
  const n = 240,
    edges = many(700, () => {
      const a = int(n - 1)
      return [a, a + 1 + int(n - a - 1)]
    })
  edges.push([127, 118], [40, 20])
  const va = () => tools.dependencyGraph(n, edges),
    vb = () => ts.graph(n, edges)
  record(
    'graph',
    'Build reachability and a layout for 240 nodes and 702 edges.',
    'Both versions use packed rows. TypeScript increments an array of per-level offsets. Veyra counts preceding nodes in the same level.',
    'Each node, component, level and all 57,600 reachability answers.',
    va().bytes,
    () => va().components,
    () => vb().components,
    () => {
      const a = va(),
        b = vb()
      assert.deepEqual(a.nodes, b.nodes)
      assert.equal(a.components, b.components)
      assert.equal(a.levels, b.levels)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) assert.equal(a.path(i, j), b.path(i, j))
    },
  )
}
{
  const n = 4096,
    dim = 32,
    data = Float32Array.from(many(n * dim, () => random() * 2 - 1))
  const queries = many(8, () => Float32Array.from(many(dim, () => random() * 2 - 1)))
  const a = tools.vectorIndex(data, dim),
    b = ts.vectors(data, dim)
  const va = i => a.search(queries[i & 7], 8),
    vb = i => b(queries[i & 7], 8)
  const check = () => {
    for (let i = 0; i < 8; i++) {
      const left = va(i),
        right = vb(i)
      assert.equal(left.length, right.length)
      for (let k = 0; k < left.length; k++) {
        assert.equal(left[k].index, right[k].index)
        close(left[k].similarity, right[k].similarity)
      }
    }
  }
  record(
    'vectors',
    'Rank the top eight of 4,096 vectors with 32 dimensions.',
    'Both versions precompute inverse norms and use double-precision sums. The TypeScript index retains the original Float32 array.',
    'The order and cosine scores of eight queries.',
    a.bytes,
    i => va(i)[0].index,
    i => vb(i)[0].index,
    check,
    [() => tools.vectorIndex(data, dim), () => ts.vectors(data, dim)],
  )
}
{
  const n = 4096
  const docs = many(n, i => many(9, () => 'word' + int(128)).join(' ') + ' group' + (i % 8))
  const queries = many(8, i => 'word' + (i + 20) + ' group' + i + ' word' + i)
  const a = tools.textIndex(docs),
    b = ts.bm25(docs)
  const va = i => a.search(queries[i & 7], 10),
    vb = i => b(queries[i & 7], 10)
  const check = () => {
    for (let i = 0; i < 8; i++) {
      const p = va(i),
        q = vb(i)
      assert.equal(p.length, q.length)
      for (let j = 0; j < p.length; j++) {
        assert.equal(p[j].index, q[j].index)
        close(p[j].score, q[j].score)
      }
    }
  }
  record(
    'text',
    'Search three terms in 4,096 documents and return ten hits.',
    'Both indexes tokenize in JavaScript and score matching postings with BM25. TypeScript retains a map of arrays. Veyra flattens postings into two columns.',
    'Ranked document IDs and scores on eight queries.',
    a.bytes,
    i => va(i)[0].index,
    i => vb(i)[0].index,
    check,
    [() => tools.textIndex(docs), () => ts.bm25(docs)],
  )
}
{
  const data = n => many(n, i => (i % 137 === 0 ? null : i % 5 === 0 ? 's' + int(1200) : int(3200)))
  const l = data(16384),
    r = data(24576)
  const va = () => tools.auditJoin(l, r, { limit: 256 }),
    vb = () => ts.join(l, r, 256)
  record(
    'join',
    'Count matches for 16,384 × 24,576 keys and copy 256 pairs.',
    'TypeScript builds a map of right-side lists. Veyra interns both inputs and performs the count and prefix extraction using integer links.',
    'Total counts, unmatched rows, many-to-many counts and both index arrays.',
    va().bytes,
    () => va().rows,
    () => vb().rows,
    () => {
      const { bytes, ...rest } = va()
      assert.deepEqual(rest, vb())
    },
  )
}
{
  const lines = many(630, i => 'instruction ' + i + ' ' + int(1000) + '\n')
  const l = lines.join(''),
    r = lines
      .filter((_, i) => i % 19 !== 0)
      .map((s, i) => (i % 21 === 0 ? 'extra ' + i + '\n' + s : s))
      .join('')
  const va = () => tools.diffLines(l, r),
    vb = () => ts.diff(l, r)
  const bytes = engine(diffVariants, 630).bytes
  record(
    'diff',
    'Diff two text files with 630 original lines, 34 deletions and 29 insertions.',
    'TypeScript uses a complete Uint16 longest-common-subsequence table, about 772 KiB here. Veyra reconstructs the edit sequence with two scratch rows and a recursive split.',
    'Both original texts reconstructed from the edit scripts, plus the same minimum edit count.',
    bytes,
    () => va().length,
    () => vb().length,
    () => {
      const a = va(),
        b = vb()
      for (const script of [a, b]) {
        assert.equal(
          script
            .filter(i => i.op !== 'insert')
            .map(i => i.text)
            .join(''),
          l,
        )
        assert.equal(
          script
            .filter(i => i.op !== 'remove')
            .map(i => i.text)
            .join(''),
          r,
        )
        assert.equal(script.filter(i => i.op === 'remove').length, 34)
        assert.equal(script.filter(i => i.op === 'insert').length, 29)
      }
      assert.equal(a.length, b.length)
    },
  )
}
{
  const sprites = many(384, () => ({ width: 8 + int(96), height: 6 + int(64) }))
  const va = () => tools.packSprites(sprites, { width: 1024, padding: 2 }),
    vb = () => ts.atlas(sprites, 1024, 2)
  record(
    'atlas',
    'Pack 384 sprites into a 1,024-pixel skyline with two-pixel gutters.',
    'Both implementations sort by height and keep a deque for a running maximum. TypeScript fills a subrange for each placement.',
    'Every sprite coordinate and size, atlas dimensions and occupancy.',
    va().bytes,
    () => va().height,
    () => vb().height,
    () => {
      const { bytes, ...rest } = va()
      assert.deepEqual(rest, vb())
    },
  )
}
{
  const n = 1024,
    parents = Int32Array.from(many(n, i => (i === 0 ? -1 : (i - 1) >> 1)))
  const pose = () => Float32Array.from(many(n * 3, () => 2 * random() - 1))
  const l = pose(),
    r = pose()
  const a = tools.pose2D(parents, l, r),
    b = ts.rig(parents, l, r)
  const va = i => a.blend((i & 7) / 8),
    vb = i => b((i & 7) / 8)
  record(
    'rig',
    'Blend 1,024 bones and compose 6,144 matrix coefficients.',
    'TypeScript uses double intermediates and stores Float32 results. Veyra uses single precision throughout. Both reuse their matrix arrays.',
    'All coefficients at eight phases with a tolerance of 0.00002 times max(1, |reference|).',
    a.bytes,
    i => va(i).at(-1),
    i => vb(i).at(-1),
    () => {
      for (let i = 0; i < 8; i++) {
        const x = va(i),
          y = vb(i)
        assert.equal(x.length, y.length)
        for (let j = 0; j < x.length; j++) close(x[j], y[j], 0.00002)
      }
    },
    [() => tools.pose2D(parents, l, r), () => ts.rig(parents, l, r)],
  )
}
{
  const n = 2047
  const nodes = many(n, i => ({
    id: i + 100,
    children: i * 2 + 2 < n ? [i * 2 + 101, i * 2 + 102] : [],
    callFrame: { functionName: 'step' + (i % 29) },
  }))
  const samples = many(40000, () => 100 + int(n)),
    timeDeltas = many(40000, () => int(300))
  const trace = { nodes, samples, timeDeltas }
  const va = () => tools.cpuProfile(trace),
    vb = () => ts.profile(trace)
  record(
    'profile',
    'Roll up 40,000 samples in a balanced 2,047-node call tree.',
    'TypeScript walks this known shallow tree recursively. Veyra checks the tree, validates sample IDs and uses a bottom-up queue for arbitrary tree depth.',
    'All frame names, positions, parents, self times, inclusive times and the total duration.',
    va().bytes,
    () => va().micros,
    () => vb().micros,
    () => {
      const { bytes, ...rest } = va()
      assert.deepEqual(rest, vb())
    },
  )
}
assert.ok(Number.isFinite(sink))
assert.equal(Object.keys(report.cases).length, 10)
if (!smoke) write('results/workshop.json', JSON.stringify(report, null, 2) + '\n')
