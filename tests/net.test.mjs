import { test } from 'node:test'
import assert from 'node:assert/strict'
import { load, packetCodec } from '../src/index.mjs'
import { channel, FrameReader, Latest, fetchPacket } from '../packages/net/index.mjs'

const source = 'packet Move[1] {seq:int, force:real, flag:bool, tool:byte}'
const v = load(source)
const codec = packetCodec(v, 'Move')
const msg = { seq: -3, force: 1.75, flag: true, tool: 241 }
test('exact wire layout and rejected frames preserve fields', () => {
  const b = codec.pack(msg)
  assert.deepEqual([...b], [86, 89, 1, 1, 16, 0, 253, 255, 255, 255, 0, 0, 224, 63, 1, 241])
  assert.deepEqual(codec.unpack(b), msg)
  for (const [i, n] of [
    [0, 0],
    [1, 0],
    [2, 9],
    [3, 2],
    [4, 98],
    [14, 2],
  ]) {
    const changed = b.slice()
    changed[i] = n
    assert.throws(() => codec.unpack(changed))
    assert.equal(v.exports.Move_tool.value, 241)
  }
  const bad = b.slice()
  new DataView(bad.buffer).setFloat32(10, Infinity, true)
  assert.throws(() => codec.unpack(bad))
  for (const extra of [
    { seq: 8.1 },
    { flag: 2 },
    { tool: -1 },
    { tool: 256 },
    { force: Infinity },
    { force: NaN },
    { force: 1e60 },
  ])
    assert.throws(() => codec.pack({ ...msg, ...extra }))
  assert.throws(() => codec.unpack(new Uint8Array(1 << 20)))
  assert.throws(() => load(source + ' packet Other[1]{z:int}'))
})
test('framing handles arbitrary chunk boundaries, multiple messages and a truncated tail', () => {
  const batch = Uint8Array.from(
    Array.from({ length: 64 }, (_, i) => [...codec.pack({ ...msg, seq: i })]).flat(),
  )
  for (const size of [1, 2, 3, 7, 15, 16, 17, 29, 1000, 1024]) {
    const got = []
    const f = new FrameReader(codec, p => got.push(p.seq))
    for (let i = 0; i < batch.length; i += size) f.write(batch.subarray(i, i + size))
    f.finish()
    assert.deepEqual(
      got,
      Array.from({ length: 64 }, (_, i) => i),
    )
    f.write(batch.subarray(0, 3))
    assert.throws(() => f.finish())
  }
})
test('sequence ordering crosses wrap; sender applies bounded backpressure', () => {
  const gate = new Latest()
  for (const i of [2147483646, 2147483647, -2147483648, -2147483647, -2147483645])
    assert.ok(gate.accept(i))
  assert.equal(gate.gaps, 1)
  assert.ok(!gate.accept(2147483647))
  const t = new EventTarget()
  Object.assign(t, {
    readyState: 1,
    bufferedAmount: 0,
    send(data) {
      this.dispatchEvent(new MessageEvent('message', { data }))
    },
  })
  const c = channel(t, codec, {
    receive: d => assert.equal(d.seq, -3),
    maxBuffered: 32,
    sequence: 'seq',
  })
  c.send(msg)
  c.send(msg)
  assert.equal(c.latest.stale, 1)
  t.bufferedAmount = 17
  assert.ok(!c.send(msg))
  assert.equal(c.stats.backpressure, 1)
  c.close()
  assert.ok(!c.send(msg))
})
test('bounded fetch reader', async () => {
  const url = b => 'data:application/octet-stream;base64,' + Buffer.from(b).toString('base64')
  assert.deepEqual(await fetchPacket(url(codec.pack(msg)), codec), msg)
  await assert.rejects(fetchPacket(url(new Uint8Array(20)), codec))
})
