import { test } from 'node:test'
import assert from 'node:assert/strict'
import { load, compile, voxelWorld, decodeFace } from '../src/index.mjs'

const world = (size = '16,16,16', side = 8) =>
  voxelWorld(load('world L[' + size + '] chunk ' + side + ' {air,stone,gold}'), 'L')
test('byte buffers pack contiguous values; world column and cell loops use X, Y, Z order', () => {
  const v = load(`buffer a:byte[10]
    world M[7,8,9] chunk 4 {air,gem}
    pub fn main()->int {
      a[4]=512+19
      for x,z in M { M[x,0,z]=M.gem }
      var sum=0
      for x,y,z in M {sum+=M[x,y,z]}
      return sum
    }`)
  assert.equal(v.call('main'), 63)
  assert.equal(v.arrays.a.byteLength, 10)
  assert.equal(v.arrays.a[4], 19)
  assert.equal(v.arrays.M_cells.byteLength, 504)
  assert.throws(() => compile('world X[8,8,8] { stone,air }'), SyntaxError)
  assert.throws(() => compile('world X[8,8,8] chunk 3 { air,stone }'), SyntaxError)
})
test('greedy meshing merges a solid chunk into six faces, invalidates adjacent chunks only on occupancy changes', () => {
  const w = world()
  assert.equal(w.fill(0, 0, 0, 8, 8, 8, 1), 512)
  assert.equal(w.mesh(0).length, 12)
  for (const i of w.dirtyChunks()) w.mesh(i)
  assert.deepEqual(w.dirtyChunks(), [])
  assert.equal(w.set(7, 7, 7, 1), 0)
  assert.deepEqual(w.dirtyChunks(), [])
  w.set(7, 7, 7, 2)
  assert.deepEqual(w.dirtyChunks(), [0])
  w.mesh(0)
  w.set(7, 7, 7, 0)
  assert.deepEqual(w.dirtyChunks(), [0, 1, 2, 4])
  assert.equal(w.get(-1, 1, 2), 0)
  assert.equal(w.set(1, 1, 1, 12), 0)
  assert.equal(w.set(1, 16, 1, 1), 0)
  assert.equal(w.neighbors(2, 2, 2), 6)
  assert.equal(w.top(7, 7), 6)
})
test('DDA hits and outward normals, box contact, zero direction and max reach', () => {
  const w = world(),
    e = w.vm.exports
  w.set(4, 4, 4, 2)
  for (const a of [0, 1, 2])
    for (const s of [-1, 1]) {
      const p = [4.5, 4.5, 4.5],
        d = [0, 0, 0]
      p[a] += s * 7
      d[a] = -s * 2
      assert.equal(w.pick(...p, ...d, 6.49), 0)
      assert.equal(w.pick(...p, ...d, 6.51), 2)
      assert.equal(e['L_n' + 'xyz'[a]].value, s)
      assert.equal(e.L_distance.value, 6.5)
    }
  assert.equal(w.pick(4.5, 4.5, 4.5, 0, 0, 0, 10), 0)
  assert.equal(w.pick(4.5, 4.5, 4.5, 0, 0, 1, 0), 2)
  assert.equal(w.overlaps(3, 3, 3, 4, 4, 4), 0)
  assert.equal(w.overlaps(3, 3, 3, 4.01, 4.01, 4.01), 1)
  assert.equal(w.overlaps(5, 4, 4, 6, 5, 5), 0)
})
test('RLE and raw round trip, validation is atomic', () => {
  for (const dense of [false, true]) {
    const a = world('33,24,96', 16),
      b = world('33,24,96', 8)
    if (dense) {
      for (let i = 0; i < a.cells.length; i++) a.cells[i] = i % 3
      a.rebuild()
    } else {
      a.ball(1, 3, 4, 3, 1)
      a.line(0, 0, 0, 13, 22, 10, 2)
    }
    const bytes = a.save()
    b.restore(bytes)
    assert.deepEqual(b.cells, a.cells)
    assert.equal(b.vm.exports.L_solid.value, a.vm.exports.L_solid.value)
    for (const broken of [bytes.slice(0, -1), bytes.slice().fill(245, 0, 1)])
      assert.throws(() => b.restore(broken))
    assert.deepEqual(b.cells, a.cells)
    if (!dense) assert.ok(bytes.length < 1000)
  }
})
test('random chunk boundaries: each visible unit face appears exactly once, with its material', () => {
  for (const size of [4, 8, 16]) {
    const w = world('13,11,15', size),
      faces = new Set(),
      naive = new Set()
    let seed = 56222
    const xyz = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ]
    for (let j = 0; j < w.cells.length; j++) {
      seed = (Math.imul(seed, 69069) + 1) | 0
      w.cells[j] = (seed >>> 1) % 3
    }
    w.rebuild()
    for (let y = 0; y < 11; y++)
      for (let z = 0; z < 15; z++)
        for (let x = 0; x < 13; x++) {
          const mat = w.get(x, y, z)
          if (!mat) continue
          xyz.forEach(([a, b, c], d) => {
            if (!w.get(x + a, y + b, z + c)) naive.add([x, y, z, d, mat].join())
          })
        }
    for (const chunk of w.dirtyChunks()) {
      const [x, y, z] = w.origin(chunk),
        pairs = w.mesh(chunk)
      for (let i = 0; i < pairs.length; i += 2) {
        const f = decodeFace(pairs[i], pairs[i + 1]),
          axis = f.dir >> 1
        for (let v = 0; v < f.height; v++)
          for (let u = 0; u < f.width; u++) {
            const cell = [x + f.x, y + f.y, z + f.z]
            if (f.dir % 2 === 0) cell[axis]--
            cell[axis === 0 ? 2 : 0] += u
            cell[axis === 1 ? 2 : 1] += v
            const key = [...cell, f.dir, f.id].join()
            assert.ok(!faces.has(key))
            faces.add(key)
          }
      }
    }
    assert.deepEqual(faces, naive)
  }
})

test('interrupted mesh work stays pending and an interrupted restore rolls back', () => {
  const src = 'world W[16,8,8] chunk 8 {air,rock}'
  const donor = voxelWorld(load(src), 'W')
  donor.fill(0, 0, 0, 16, 8, 8, 1)
  const snapshot = donor.save()
  const vm = load(src, { fuel: 100000 }),
    w = voxelWorld(vm, 'W')
  w.set(1, 1, 1, 1)
  const old = w.save()
  vm.exports.$fuel.value = 2
  assert.throws(() => w.mesh(0), WebAssembly.RuntimeError)
  assert.deepEqual(w.dirtyChunks(), [0])
  for (const budget of [2, 20, 800]) {
    vm.exports.$fuel.value = budget
    assert.throws(() => w.restore(snapshot), WebAssembly.RuntimeError)
    assert.equal(vm.exports.$fuel.value, 0)
    assert.deepEqual(w.save(), old)
    assert.deepEqual([...vm.arrays.W_filled], [1, 0])
    assert.deepEqual(w.dirtyChunks(), [0])
    assert.equal(vm.exports.W_solid.value, 1)
  }
  vm.exports.$fuel.value = 1000000
  assert.equal(w.mesh(0).length, 12)
  w.restore(snapshot)
  assert.equal(vm.exports.W_solid.value, 1024)
  assert.deepEqual(w.dirtyChunks(), [0, 1])
  assert.equal(w.mesh(0).length, 10)
  assert.equal(w.mesh(1).length, 10)
})
