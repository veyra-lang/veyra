import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { compile, instantiate, voxelWorld } from '../src/index.mjs'
import { archive, restore, BrushLog } from '../gallery/islands/session.mjs'
import { expedition } from '../tools/lib/expedition.mjs'

const artifact = compile(read('gallery/islands/sim.vey', 'utf8'))
function game(creative = false) {
  const v = instantiate(artifact),
    e = v.exports,
    w = voxelWorld(v, 'Land')
  e.init(902, creative)
  return { v, e, w, a: v.arrays }
}
test('complete three-island expedition using movement, picking, real costs and construction', () => {
  const { v, e, w, a } = game()
  const summary = expedition(v)
  assert.equal(summary.awake, 3)
  assert.equal(summary.fallCount, 0)
  assert.equal(summary.recipes, 6)
  assert.equal(summary.built, 34)
  assert.equal(a.bag[12], 0)
  const data = archive(v, w),
    t = game(true)
  restore(t.v, data)
  assert.equal(t.e.awake.value, 3)
  assert.deepEqual(t.w.cells, w.cells)
  assert.deepEqual(t.a.bag, a.bag)
  assert.equal(t.e.travel.value, e.travel.value)
  assert.equal(t.e.Land_solid.value, e.Land_solid.value)
  const corrupt = JSON.parse(data)
  corrupt.bag[3] = -1
  assert.throws(() => restore(t.v, JSON.stringify(corrupt)))
  assert.equal(t.e.awake.value, 3)
})
test('disconnect, reconnect, obstruct and clear the turbine', () => {
  const { e, a } = game()
  assert.equal(e.place(80, 35, 76, 11), 1)
  assert.equal(e.awake.value, 1)
  assert.equal(e.mine(80, 35, 76, 0.05), 0)
  assert.equal(e.mine(80, 35, 76, 0.06), 11)
  assert.equal(e.awake.value, 0)
  assert.equal(a.bag[11], 2)
  e.place(80, 35, 76, 11)
  e.change(76, 45, 76, 4)
  e.network()
  assert.equal(e.buried.value, 1)
  assert.equal(e.awake.value, 0)
  e.change(76, 45, 76, 0)
  e.network()
  assert.equal(e.awake.value, 1)
})
test('blocked craft, placement, jump, glider, fall recovery and edge guard', () => {
  const { e, a, w } = game()
  const before = a.bag.slice()
  assert.equal(e.craft(2), 0)
  assert.deepEqual(a.bag, before)
  assert.equal(e.place(80, 35, 81, 11), -3)
  assert.equal(e.place(20, 50, 20, 11), -2)
  assert.equal(e.place(80, 35, 76, 12), -4)
  a.bag[8] = 2
  a.bag[4] = 3
  a.bag[20] = 3
  assert.ok(e.craft(6))
  for (let i = 0; i < 90; i++) e.move(0, 0, i > 0, 0, 0)
  assert.equal(e.sail.value, 1)
  assert.ok(e.py.value > 35)
  e.home()
  for (let i = 0; i < 1700; i++) e.move(0, 1, 0, 0, 1)
  assert.ok(e.pz.value >= 58.7 && e.pz.value < 60)
  assert.equal(e.fallCount.value, 0)
  for (let i = 0; i < 255; i++) e.move(0, 1, 0, 0, 0)
  assert.equal(e.fallCount.value, 1)
  assert.equal(e.glider.value, 1)
  assert.equal(w.get(84, 35, 76), 13)
})
test('brush undo and redo survive mesh updates, protected devices survive stamps', () => {
  const { e, v, w } = game(true),
    log = new BrushLog(v)
  const before = w.cells.slice()
  assert.ok(log.save(e.stamp(81, 41, 85, 2, 10)))
  const after = w.cells.slice()
  assert.notDeepEqual(before, after)
  for (const id of w.dirtyChunks()) w.mesh(id)
  assert.ok(log.apply())
  assert.deepEqual(w.cells, before)
  assert.ok(log.apply(false))
  assert.deepEqual(w.cells, after)
  e.stamp(84, 35, 76, 2, 0)
  assert.equal(w.get(84, 35, 76), 13)
})
