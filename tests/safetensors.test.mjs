import { test } from 'node:test'
import assert from 'node:assert/strict'
import { load, loadSafeTensors, saveSafeTensors } from '../src/index.mjs'

test('SafeTensors round-trip with custom layer prefixes and validation before writing', () => {
  const text = 'net Brain[6] { 13 relu 3 softmax }'
  const a = load(text),
    b = load(text)
  a.call('Brain_seed', 313)
  const file = saveSafeTensors(a, 'Brain', ['fc1', 'fc2'])
  assert.throws(() => loadSafeTensors(b, 'Brain', file))
  loadSafeTensors(b, 'Brain', file, ['fc1', 'fc2'])
  assert.deepEqual(b.arrays.Brain_weights, a.arrays.Brain_weights)
  const before = saveSafeTensors(b, 'Brain')
  for (const bad of [
    before.slice(0, 7),
    before.slice(0, -1),
    new Uint8Array([...before, 0]),
    before.slice().fill(255, -4),
  ])
    assert.throws(() => loadSafeTensors(b, 'Brain', bad))
  const other = load(text.replace('relu', 'tanh'))
  assert.throws(() => loadSafeTensors(other, 'Brain', before))
  assert.deepEqual(saveSafeTensors(b, 'Brain'), before)
})

test('half and bfloat16 imports use little-endian data and reject non-finite parameters', () => {
  const b = load('net N[2]{ 1 linear }')
  const h = new TextEncoder().encode(
    JSON.stringify({
      'layers.0.weight': { shape: [1, 2], dtype: 'F16', data_offsets: [0, 4] },
      'layers.0.bias': { shape: [1], dtype: 'BF16', data_offsets: [4, 6] },
    }),
  )
  const file = new Uint8Array(8 + h.length + 6)
  new DataView(file.buffer).setBigUint64(0, BigInt(h.length), true)
  file.set(h, 8)
  file.set([0, 60, 0, 192, 64, 64], 8 + h.length)
  loadSafeTensors(b, 'N', file)
  assert.deepEqual([...b.arrays.N_weights], [1, -2])
  assert.equal(b.arrays.N_bias[0], 3)
  file.set([0, 124], 8 + h.length)
  assert.throws(() => loadSafeTensors(b, 'N', file))
})
