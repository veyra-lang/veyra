import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { Flight } from '../game/simulation.mjs'
const sources = Object.fromEntries(
  ['flight', 'profile', 'bridge', 'swarm'].map(k => [k, read('game/' + k + '.vey', 'utf8')]),
)
export const game = opts => new Flight(sources, { density: 16384, ...opts })

test('win with manual steering and with autopilot, lose after misses, clean reset', () => {
  const sim = game()
  for (const mode of ['no-input', 'pilot', 'manual']) {
    sim.reset()
    for (let n = 0; n < 10000 && !sim.f.outcome.value; n++) {
      const { x, y, gate } = sim.read()
      const a = sim.arrays
      const ax = mode === 'manual' ? Math.max(-1, Math.min(1, (a['ring.x'][gate] - x) * 0.078)) : 0
      const ay = mode === 'manual' ? Math.max(-1, Math.min(1, (a['ring.y'][gate] - y) * 0.1)) : 0
      sim.safe('fly', ax, ay, mode === 'pilot', mode === 'pilot')
    }
    const s = sim.read()
    if (mode === 'no-input') {
      assert.equal(s.outcome, -1)
      assert.equal(s.shield, 0)
    } else {
      assert.equal(s.outcome, 1)
      assert.equal(s.gate, 24)
      assert.equal(s.hits, 24)
      assert.ok(s.score > 25000)
    }
    const t = s.clock
    sim.safe('fly', 1, 1, true, true)
    assert.equal(sim.f.clock.value, t)
  }
  sim.reset()
  assert.equal(sim.f.shield.value, 4)
  assert.equal(sim.f.hits.value, 0)
  assert.ok(sim.arrays['ring.result'].every(i => !i))
})
test('flight and swarm agree across SIMD and scalar implementations', () => {
  const a = game({ simd: true }),
    b = game({ simd: false })
  for (let i = 0; i < 90; i++) {
    const input = { auto: true, boost: i > 20 && i < 65 }
    a.advance(0.023, input)
    b.advance(0.023, input)
    assert.deepEqual(a.state, b.state)
  }
  assert.deepEqual(
    new Uint8Array(a.motes.exports.memory.buffer),
    new Uint8Array(b.motes.exports.memory.buffer),
  )
})
test('live tuning keeps track position, rejects infinite loop and recovers late failure', () => {
  let failed = 0
  const g = game({ onError: () => failed++ })
  for (let n = 0; n < 90; n++) g.advance(0.032, { auto: true })
  const s = g.read(),
    track = g.arrays['ring.depth'].slice()
  assert.throws(() =>
    g.replace(sources.profile.replace('return match', 'while true {} return match')),
  )
  g.replace(sources.profile.replace('114.0', '202.0'))
  assert.deepEqual(g.read(), s)
  assert.deepEqual(g.arrays['ring.depth'], track)
  g.advance(0.1, { auto: true })
  assert.ok(g.state.speed > s.speed + 10)
  g.replace(g.profile.replace('return 0.53', 'if t>3.1 && t<5.0 { while true {} } return 0.53'))
  for (let n = 0; n < 10; n++) g.advance(0.1, { auto: true })
  assert.equal(failed, 1)
  assert.ok(g.state.gate > s.gate)
  assert.match(g.profile, /202.0/)
})
test('rewound inputs branch into a deterministic replay with different frame intervals', () => {
  const sim = game()
  for (let i = 0; i < 40; i++) sim.advance(0.05, { auto: true })
  const at = sim.state.clock
  for (let i = 0; i < 10; i++) sim.advance(0.05, { rewind: true })
  assert.ok(Math.abs(sim.state.clock - at + 1) < 0.01)
  for (let i = 0; i < 1400 && !sim.state.outcome; i++)
    sim.advance(0.071, { auto: true, boost: i % 4 < 2 })
  assert.equal(sim.state.outcome, 1)
  const { score, clock, clean, gate } = sim.state
  assert.ok(sim.replay())
  for (let i = 0; i < 3000 && !sim.state.outcome; i++) sim.advance(0.031, {})
  assert.deepEqual(
    [sim.state.score, sim.state.clock, sim.state.clean, sim.state.gate],
    [score, clock, clean, gate],
  )
  assert.equal(sim.cursor, sim.tape.length)
})
