import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { load, instantiate, packetCodec } from '../src/index.mjs'
import { prediction } from '../packages/net/index.mjs'
const source = read('examples/prediction.vey', 'utf8')
const options = { input: 'Keys', snapshot: 'Frame' }
const motion = vm => ['x', 'y', 'vx', 'vy'].map(id => vm.exports[id].value)
function state(vm) {
  const [px, py, dx, dy] = motion(vm)
  return { px, py, dx, dy }
}
const bytes = vm => Buffer.from(new Uint8Array(vm.exports.memory.buffer))
test('authority and client converge after jitter, reordering, missed confirmations and sequence wrap', () => {
  const client = load(source),
    authority = instantiate(client.module)
  const predictionState = prediction(client, { ...options, start: 2147483640, capacity: 16 })
  const inputs = packetCodec(authority, 'Keys'),
    frames = packetCodec(authority, 'Frame')
  const history = []
  let stale = 0,
    applied = 0
  for (let i = 0; i < 350; i++) {
    const packet = predictionState.push({ ax: Math.cos(i / 37), ay: Math.sin(i / 23) })
    const input = inputs.unpack(packet)
    assert.equal(input.seq, (2147483640 + i) | 0)
    if (i % 39 === 13) authority.call('gust')
    authority.call('step', input.ax, input.ay)
    history.push(frames.pack({ seq: input.seq, ...state(authority) }))
    packet.fill(0)
    if (i > 10 && i % 3 !== 0) {
      const offset = i % 7 === 0 ? 9 : 5
      const result = predictionState.receive(history[i - offset])
      if (result.status === 'stale') stale++
      else {
        applied++
        assert.equal(result.replayed, offset)
      }
    }
    assert.ok(predictionState.pending <= 16)
  }
  assert.ok(stale > 0 && applied > 100)
  assert.equal(predictionState.receive(history.at(-1)).replayed, 0)
  assert.equal(predictionState.pending, 0)
  assert.deepEqual(motion(client), motion(authority))
})
test('input ring refuses overflow, distinguishes old and future states, and allows explicit resync', () => {
  const vm = load(source),
    other = instantiate(vm.module)
  const q = prediction(vm, { ...options, capacity: 2 })
  const f = packetCodec(other, 'Frame')
  const one = q.push({ ax: 1, ay: 0 })
  q.push({ ax: 0, ay: 1 })
  assert.equal(q.push({ ax: 0, ay: 0 }), null)
  assert.equal(q.next, 2)
  assert.equal(q.confirmed, -1)
  assert.deepEqual(q.pendingAt(0), one)
  q.pendingAt(0).fill(0)
  assert.deepEqual(q.pendingAt(0), one)
  const saved = motion(vm),
    buffer = bytes(vm)
  for (const [seq, label] of [
    [-1, 'stale'],
    [-3, 'stale'],
    [10, 'future'],
  ]) {
    assert.equal(q.receive(f.pack({ seq, ...state(other) })).status, label)
    assert.deepEqual(motion(vm), saved)
    assert.deepEqual(bytes(vm), buffer)
  }
  assert.equal(q.resync(f.pack({ seq: 15, ...state(other) })).status, 'resynced')
  assert.equal(q.pending, 0)
  assert.equal(q.next, 16)
  assert.deepEqual(motion(vm), motion(other))
  assert.throws(() => q.pendingAt(0), RangeError)
})
test('invalid input, corrupt frames and failed replays restore the state and leave the queue usable', () => {
  const text = `packet I[1]{seq:int,delta:int} packet F[2]{seq:int,value:int}
    buffer values:int[4] state n=0
    pub fn step(delta:int){n+=delta values[0]=n assert n<10}
    pub fn anchor(value:int){n=value values[0]=value assert n>=0}`
  const vm = load(text),
    other = instantiate(vm.module)
  const q = prediction(vm, { input: 'I', snapshot: 'F', capacity: 8 })
  const f = packetCodec(other, 'F')
  q.push({ delta: 2 })
  q.push({ delta: 4 })
  const memory = bytes(vm),
    inputs = q.pendingAt(0)
  for (const run of [
    () => q.push({ delta: 44 }),
    () => q.receive(new Uint8Array(5)),
    () => q.receive(f.pack({ seq: 0, value: 7 })),
    () => q.resync(f.pack({ seq: 11, value: -1 })),
  ]) {
    assert.throws(run)
    assert.deepEqual(bytes(vm), memory)
    assert.equal(q.pending, 2)
    assert.equal(q.next, 2)
    assert.equal(vm.exports.n.value, 6)
    assert.deepEqual(q.pendingAt(0), inputs)
  }
  assert.equal(q.receive(f.pack({ seq: 0, value: 1 })).replayed, 1)
  assert.equal(vm.exports.n.value, 5)
  assert.equal(vm.arrays.values[0], 5)
})
test('prediction verifies packet shapes and reserves bounded history before accepting input', () => {
  const vm = load(source)
  for (const flags of [
    { input: 'Frame' },
    { step: 'gust' },
    { apply: 'main' },
    { capacity: 0 },
    { sequence: 'ax' },
    { start: 2 ** 31 },
    { capacity: 65537 },
    { maxBytes: 200 },
    { maxBytes: 128 * 18 + 2 },
  ]) {
    assert.throws(() => prediction(vm, { ...options, ...flags }))
  }
  const state = prediction(vm, { ...options, capacity: 64 })
  assert.ok(state.bytes < 2048)
})

test('the interactive model really diverges, waits for the server and converges after replay', async () => {
  const { flight } = await import('../web/network/link.mjs')
  const { compile } = await import('../src/index.mjs')
  const m = flight(compile(source).bytes)
  for (let i = 0; i < 148; i++) m.advance()
  assert.equal(m.read().bytes, 1774)
  m.gust()
  for (let i = 0; i < 18; i++) m.advance()
  assert.ok(m.read().gap > 0.1)
  for (let i = 0; i < 20; i++) m.advance()
  assert.equal(m.read().gap, 0)
  assert.ok(m.read().replays >= 20)
  assert.equal(m.read().corrections, 1)
  m.hold(true)
  for (let i = 0; i < 500; i++) m.advance()
  assert.equal(m.read().pending, 90)
  m.hold(false)
  assert.equal(m.read().pending, 0)
  assert.ok(m.read().stale >= 90)
  assert.deepEqual(m.read().client, m.read().server)
  m.delay(0)
  m.jitter(false)
  for (let i = 0; i < 100; i++) m.advance()
  assert.equal(m.read().pending, 0)
})
