import test from 'node:test'
import assert from 'node:assert/strict'
import { rowPlanner } from '../packages/react/layout.mjs'

const match = rowPlanner()
function check(before, after, quadratic = true) {
  const first = new Map(before.map((value, i) => [value, i]))
  const expected = after.map(value => first.get(value) ?? -1)
  const remain = new Set(after)
  const { order, live, keep } = match(Int32Array.from(before), Int32Array.from(after))
  assert.deepEqual([...order], expected)
  assert.deepEqual(
    [...live],
    before.map(id => +remain.has(id)),
  )
  const kept = expected.filter((p, i) => (keep ? keep[i] : p >= 0))
  assert.ok(kept.every((p, i) => p >= 0 && (!i || kept[i - 1] < p)))
  if (quadratic) {
    // Independent O(n²) oracle, including holes for inserts and removals.
    const d = new Array(after.length).fill(0)
    for (let i = 0; i < expected.length; i++)
      if (expected[i] >= 0) {
        d[i] = 1
        for (let j = 0; j < i; j++)
          if (expected[j] >= 0 && expected[j] < expected[i]) d[i] = Math.max(d[i], d[j] + 1)
      }
    assert.equal(kept.length, Math.max(0, ...d))
  }
}

test('integer row plans match a quadratic reference over edits, shuffles, large and signed keys', () => {
  let seed = 8519491
  const rand = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % n
  function sequence(ids) {
    const copy = ids.filter(() => rand(6) !== 0)
    for (let i = copy.length - 1; i > 0; i--) {
      const j = rand(i + 1)
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }
  for (let turn = 0; turn < 1500; turn++) {
    const ids = Array.from({ length: rand(97) }, (_, i) => (i - 45) * (turn % 4 ? 1 : 512))
    ids.push(-2147483648, 2147483647)
    check(sequence(ids), sequence(ids))
  }
  check([], [])
  check([-2147483648, 0, 1, -1, 2147483647], [2, 1, -2147483648, 2147483647])
  check([4, 3, 2, 1], [])
  check([], [9, 8, 7])
})
test('key matching grows across page boundaries, refuses duplicates and does not alias previous results', () => {
  const colliding = Array.from({ length: 50 }, (_, i) => i * 128)
  check(colliding, [...colliding].reverse())
  for (const ids of [
    [1, 1],
    [0, -0],
    [-2147483648, -2147483648],
    [...colliding, 0],
  ]) {
    assert.throws(() => match(new Int32Array(0), Int32Array.from(ids)), /Duplicate key/)
    assert.throws(() => match(Int32Array.from(ids), new Int32Array(0)), /Duplicate key/)
  }
  const retained = match(Int32Array.of(1, 2, 3), Int32Array.of(3, 2, 1))
  const copy = structuredClone(retained)
  for (const n of [127, 128, 129, 257, 513, 1025, 2047, 2048, 2049, 4097, 65536]) {
    const ids = Array.from({ length: n }, (_, i) => i + n)
    check(ids, [...ids.slice(-1), ...ids.slice(0, -1)], false)
    check(
      ids,
      ids.map(i => (i % 5 === 0 ? -i : i)),
      false,
    )
  }
  assert.deepEqual(retained, copy)
  match.release()
  check([3, 5, 8], [5, 1, 3])
})
