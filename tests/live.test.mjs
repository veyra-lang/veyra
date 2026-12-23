import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LiveModule } from '../src/index.mjs'

const a =
  'state n=10 buffer x:real[2] mask m[17] pub fn step() -> int {n+=1 x[1]+=1.0 m[16]=true return n}'
test('preserves globals and re-lays columns by name, including mask tails', () => {
  const l = new LiveModule(a, { probe: vm => vm.call('step') })
  assert.equal(l.call('step'), 11)
  const b =
    'state extra=40 mask m[33] state n=100 buffer x:real[5] pub fn step() -> int {n+=extra return n}'
  l.vm.arrays.m[0] = 0xffffffff
  l.replace(b)
  assert.equal(l.call('step'), 51)
  assert.equal(l.vm.arrays.x[1], 1)
  assert.equal(l.vm.arrays.x[4], 0)
  assert.equal(l.vm.arrays.m[0], 0x1ffff)
  assert.ok(l.undo())
  assert.equal(l.call('step'), 52)
  assert.equal(l.vm.arrays.x[1], 2)
  assert.ok(!l.undo())
})
test('compilation errors, probe traps and incompatible edits are atomic', () => {
  const l = new LiveModule(a, { budget: 100, probe: vm => vm.call('step') })
  const m = l.vm
  for (const src of [
    'no',
    a.replace('n+=1', 'while true {}'),
    a.replace('[2]', '[1]'),
    a.replace('[17]', '[16]'),
    a.replace('real[2]', 'double[2]'),
    a.replace('state n=10', 'state other=42 state n=10.0').replace('return n', 'return int(n)'),
    a.replace('step()', 'step(j:int)'),
  ]) {
    assert.throws(() => l.replace(src))
    assert.equal(l.vm, m)
  }
  assert.equal(l.call('step'), 11)
})
test('restore partial writes on failure, keep good frames when reverting', () => {
  const l = new LiveModule(a, { budget: 60 })
  l.call('step')
  l.replace(a.replace('return n', 'if n==13 { while true {} } return n'))
  assert.equal(l.call('step'), 12)
  assert.throws(
    () => l.call('step'),
    e => e.reverted,
  )
  assert.equal(l.vm.exports.n.value, 12)
  assert.equal(l.vm.arrays.x[1], 2)
  assert.equal(l.call('step'), 13)
})
test('finite result and caller-supplied invariant', () => {
  const l = new LiveModule('state x=1 pub fn step() -> real {x+=1 return real(x)}', {
    validate: vm => {
      if (vm.exports.x.value > 3) throw RangeError('too high')
    },
  })
  l.replace(l.source.replace('real(x)', '0.0/0.0'))
  assert.throws(() => l.call('step'), /Non-finite/)
  assert.equal(l.call('step'), 2)
  assert.equal(l.call('step'), 3)
  assert.throws(() => l.call('step'), /too high/)
  assert.equal(l.vm.exports.x.value, 3)
})
