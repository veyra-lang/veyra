// Run next to a copy of records.json with Node.js. This checks exported
// aggregates and health samples. Individual mining latencies are not in
// the report, so their percentiles must remain reported observations.
import assert from 'node:assert/strict'
import { readFileSync as file } from 'node:fs'
const records = JSON.parse(file(new URL('./records.json', import.meta.url)))
assert.equal(Object.keys(records).length, 5)
for (const [id, run] of Object.entries(records)) {
  const c = run.consistency
  assert.equal(run.players, 1000)
  assert.equal(run.connected, run.players)
  assert.equal(run.kicked + run.timeoutCount + run.pendingAtEnd, 0)
  assert.equal(run.cpuLimit[0] / run.cpuLimit[1], run.cpu)
  assert.equal(run.memoryLimit, 2 ** 30)
  assert.equal(run.samples.length, run.healthMs.n)
  const health = run.samples.map(row => row[run.columns.indexOf('healthMs')]).sort((a, b) => a - b)
  for (const q of [50, 95, 99])
    assert.equal(health[Math.floor((health.length * q) / 100)], run.healthMs['p' + q])
  assert.equal(c.observers, 1000)
  assert.ok(c.checked > 0)
  assert.equal(c.mismatches, 0)
  for (const t of Object.values(run.latencyMs)) {
    assert.ok(t.n > 0 && t.p50 <= t.p95 && t.p95 <= t.p99 && t.p99 <= t.max)
  }
  if (run.scenario === 'quarry') {
    assert.equal(c.diggers, 1000)
    assert.equal(c.excavated, run.latencyMs.simultaneous.n + run.latencyMs.mine.n)
    assert.equal(c.addresses, c.excavated + 2 * run.players)
    // Stored durations are rounded to 0.01 s and rates to 0.1/s.
    const rate = c.minedPerSecond
    assert.ok(
      rate <= c.excavated / (run.duration - 0.005) + 0.05 &&
        rate >= c.excavated / (run.duration + 0.005) - 0.05,
    )
  } else if (run.scenario === 'facade') {
    const t = run.contest
    assert.equal(t.windows, 1)
    assert.equal(t.stacks, 1)
    assert.equal(t.rejectedPane, 999)
    assert.equal(t.rejectedLoot, 999)
    assert.equal(t.expected, t.count)
    for (const f of Object.values(c.fanout)) assert.equal(f.n, 1000)
  }
  console.log(
    id,
    run.connected,
    'connected,',
    c.checked,
    'values checked,',
    c.mismatches,
    'mismatches',
  )
}
