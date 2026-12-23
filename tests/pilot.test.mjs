import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { Flight } from '../game/simulation.mjs'
import { train, brain, coach } from '../game/coach.mjs'
import { loadWeights } from '../src/index.mjs'
const sources = Object.fromEntries(
  ['flight', 'profile', 'bridge', 'swarm', 'policy', 'bot', 'demonstrations'].map(k => [
    k,
    read('game/' + k + '.vey', 'utf8'),
  ]),
)

test('learn from demonstrations, export, then drive actual game ticks without teacher or assist', () => {
  const results = train(sources)
  assert.equal(results.samples, 20832)
  assert.ok(results.history.at(-1) < results.history[0] * 0.2)
  assert.ok(results.before.hits < results.full.hits)
  assert.equal(results.compact.wins, 8)
  const sim = new Flight(sources, { density: 16384 })
  for (const [mode, bytes] of Object.entries(results.weights)) {
    const policy = brain(sources.policy, bytes)
    assert.equal(policy.mode, mode)
    assert.equal(policy.v.exports.teacher, undefined)
    assert.equal(policy.v.exports.tick, undefined)
    sim.reset(104)
    for (let i = 0; i < 1200 && !sim.state.outcome; i++) sim.advance(0.071, { brain: policy })
    const { clock, score, hits } = sim.state
    assert.equal(hits, 24)
    assert.equal(sim.state.outcome, 1)
    assert.ok(sim.replay())
    for (let i = 0; i < 1200 && !sim.state.outcome; i++) sim.advance(0.08, {})
    assert.equal(sim.state.score, score)
    assert.equal(sim.state.clock, clock)
  }
})
test('unseen tracks including a different course seed range', () => {
  const { weights } = train(sources)
  const evalRun = coach(sources, { simd: false })
  loadWeights(evalRun.v, 'Pilot', weights.int8)
  const r = evalRun.evaluate(2, 1001, 20)
  assert.equal(r.wins, 20)
  assert.equal(r.hits, 480)
})
