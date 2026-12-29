// Run with Node.js next to records.json, n33b-long40.json and n33b-long18.json.
// Check the totals and health samples. Individual mining times are unavailable,
// so the mining percentiles remain reported observations.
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

// Raw native reports have no queue-byte telemetry or server-side Node runtime.
// Keep them separate from the five normalized reports in the earlier archive.
for (const [id, budget] of [
  ['n33b-long40', 40000],
  ['n33b-long18', 18000],
]) {
  const { summary: run, samples } = JSON.parse(file(new URL('./' + id + '.json', import.meta.url)))
  const { consistency: c, latencyMs: ms, cgroup, healthMs, ticks } = run
  assert.equal(run.mode, 'veyra-native')
  assert.equal(run.node, null)
  assert.equal(run.scenario, 'quarry')
  assert.equal(run.duration, 900)
  assert.equal(cgroup.cpuMax, budget + ' 100000')
  assert.equal(+cgroup.memoryMax, 2 ** 30)
  assert.equal(run.cpuAffinity, 2)
  assert.equal(run.players, 1000)
  assert.equal(run.connected, run.players)
  assert.equal(c.diggers, run.players)
  assert.equal(c.observers, run.players)
  assert.equal(ms.simultaneous.n, run.players)
  assert.equal(ms.simultaneous.n + ms.mine.n, c.excavated)
  assert.equal(c.excavated, run.minePackets)
  assert.equal(c.excavated + 2 * run.players, c.addresses)
  assert.equal(+(c.excavated / run.duration).toFixed(1), c.minedPerSecond)
  assert.equal(c.peerLatencyMs.n, run.editsReceived)
  assert.ok(c.checked > 0)
  assert.equal(c.mismatches, 0)
  assert.equal(run.timeoutCount, 0)
  assert.equal(run.kicked, 0)
  assert.equal(run.pendingAtEnd, 0)
  assert.equal(ticks.dropped, 0)
  assert.equal(ticks.hz, 20)
  assert.equal(samples.length, healthMs.n)
  assert.equal(samples[0].start, 0)
  for (const [i, row] of samples.entries()) {
    assert.equal(row.online, run.players)
    assert.ok(i === 0 || samples[i - 1].start < row.start)
    for (const k of ['ms', 'tickMs', 'waiting']) assert.ok(Number.isFinite(row[k]) && row[k] >= 0)
  }
  const health = samples.map(row => row.ms).sort((a, b) => a - b)
  for (const q of [50, 95, 99])
    assert.equal(health[Math.floor((health.length * q) / 100)], healthMs['p' + q])
  assert.equal(health.at(-1), healthMs.max)
  for (const t of [...Object.values(ms), c.peerLatencyMs]) {
    assert.ok(t.n > 0 && t.p50 <= t.p95 && t.p95 <= t.p99 && t.p99 <= t.max)
  }
  console.log(id, c.excavated, 'blocks,', c.checked, 'values checked,', c.mismatches, 'mismatches')
}
