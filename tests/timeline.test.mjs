import { test } from 'node:test'
import assert from 'node:assert/strict'
import { load, Timeline } from '../src/index.mjs'

test('history wraps, rewinds, branches, and respects a byte cap', () => {
  const v = load('state t=0 buffer a:int[2] pub fn tick(){ t+=1 a[1]=t*2 }')
  const h = new Timeline(v, { steps: 10, maxBytes: 64 })
  assert.equal(h.capacity, 4)
  for (let i = 0; i < 10; i++) {
    h.save()
    v.call('tick')
  }
  assert.equal(h.length, 4)
  assert.equal(h.rewind(2), 2)
  assert.equal(v.exports.t.value, 8)
  assert.equal(v.arrays.a[1], 16)
  h.save()
  v.exports.t.value = 20
  v.call('tick')
  assert.equal(h.rewind(), 1)
  assert.equal(v.arrays.a[1], 16)
  assert.equal(h.rewind(200), 2)
  assert.equal(v.exports.t.value, 6)
  assert.equal(h.rewind(), 0)
  assert.throws(() => h.rewind(0))
  assert.throws(() => new Timeline(v, { maxBytes: 1 }))
})
