import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { createHash } from 'node:crypto'

const data = JSON.parse(read('results/dom-0.1.2.json'))
assert.equal(
  'sha512-' +
    createHash('sha512')
      .update(read('web/static/downloads/veyra-lang-react-0.1.1.tgz'))
      .digest('base64'),
  data.baseline,
)
assert.deepEqual(
  data.engines.map(e => e.name),
  ['chromium', 'webkit'],
)
assert.equal(data.rounds, 36)
const median = list => {
  const v = list.slice().sort((x, y) => x - y)
  return (v[v.length >> 1] + v[(v.length - 1) >> 1]) / 2
}
const keys = ['Veyra', 'React', 'TypeScript', 'Rows', 'ClassicTS', 'Previous']
const reports = {}
let samples = 0
for (const browser of data.engines) {
  assert.deepEqual(
    browser.tests.map(r => r.n),
    [120, 1200],
  )
  for (const test of browser.tests) {
    assert.equal(test.results.length, 9)
    assert.equal(test.batch * test.n, 4800)
    const n = test.n
    // Reconstruct the Fisher–Yates permutation and solve LIS by quadratic DP.
    const shuffled = Array.from({ length: n }, (_, i) => i),
      length = new Int32Array(n)
    let seed = 32791
    for (let i = n - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const j = Math.floor((seed * (i + 1)) / 2 ** 32)
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    for (let i = 0; i < n; i++) {
      length[i] = 1
      for (let j = 0; j < i; j++)
        if (shuffled[j] < shuffled[i]) length[i] = Math.max(length[i], 1 + length[j])
    }
    const min = [0, 0, 0, 1, 1, 2, n - Math.max(...length), n - 1, 0]
    for (const [i, row] of test.results.entries()) {
      assert.deepEqual(Object.keys(row.versions), keys)
      for (const key of keys) {
        const v = row.versions[key]
        assert.equal(v.ms.length, data.rounds)
        assert.equal(v.commit.length, data.rounds)
        if (key !== 'React') assert.equal(v.moves, min[i])
        else assert.ok(v.moves >= min[i] && v.moves <= n)
        for (let j = 0; j < data.rounds; j++) {
          assert.ok(v.ms[j] >= v.commit[j] && Number.isFinite(v.ms[j]) && v.commit[j] >= 0)
          samples++
        }
        if (n === 1200) assert.equal(test.nextFrame[key].length, data.frames)
      }
      for (const [a, b] of [
        ['Veyra', 'Previous'],
        ['Veyra', 'React'],
        ['Veyra', 'TypeScript'],
        ['Rows', 'TypeScript'],
        ['Rows', 'React'],
      ]) {
        const stats = (reports[a + ' against ' + b] ??= {
          lower: 0,
          equal: 0,
          higher: 0,
          ratios: [],
          consistent: 0,
        })
        const x = row.versions[a].ms,
          y = row.versions[b].ms
        const l = median(x),
          r = median(y)
        const wins = x.filter((v, j) => v < y[j]).length
        if (wins >= 27 && l <= r * 0.95) stats.consistent++
        stats[l < r ? 'lower' : l === r ? 'equal' : 'higher']++
        stats.ratios.push(r / l)
      }
    }
  }
}
assert.equal(samples, 7776)
for (const [key, { ratios, ...counts }] of Object.entries(reports))
  console.log(key, counts, 'median ratio', median(ratios).toFixed(3))
console.log(samples, 'timed batches, all minimum-move checks passed')
