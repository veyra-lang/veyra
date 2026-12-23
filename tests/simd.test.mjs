import test from 'node:test'
import assert from 'node:assert/strict'
import { load, supportsSIMD } from '../src/index.mjs'
const modes = [false, ...(supportsSIMD() ? [true] : [])]
test('randomized masks, lane boundaries, tail padding, in-place update and sparse loops', () => {
  let seed = 8218
  const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) | 0)
  for (const n of [
    1, 2, 7, 31, 32, 33, 63, 64, 65, 127, 128, 129, 160, 511, 512, 513, 701, 2049, 10_007,
  ]) {
    const src = `const N=${n}
      mask a[N] mask b[N] mask c[N] mask d[N] mask e[N]
      pub fn combine() -> int {
        e = a & (b | c) & !d
        e ^= b & !a
        return count(e)
      }
      pub fn sum() -> int { var x=0 for i in e { x+=i } return x }
      pub fn first() -> int {
        var out=-1
        for i in e { if i%2==0 { continue } out=i break }
        return out
      }
      pub fn flip() -> int { e = !e return count(e) }
      pub fn bit(i:int) -> bool = e[i]`
    const inputs = Array.from({ length: 4 }, () =>
      Uint32Array.from({ length: Math.ceil(n / 32) }, next),
    )
    const expected = []
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = inputs.map(m => (m[i >>> 5] >>> (i & 31)) & 1)
      if (!!(a && (b || c) && !d) !== !!(b && !a)) expected.push(i)
    }
    for (const simd of modes) {
      const vm = load(src, { simd })
      ;[...'abcd'].forEach((key, i) => vm.arrays[key].set(inputs[i]))
      assert.equal(vm.call('combine'), expected.length)
      assert.equal(
        vm.call('sum'),
        expected.reduce((a, b) => a + b, 0),
      )
      assert.equal(vm.call('first'), expected.find(i => i % 2 === 1) ?? -1)
      assert.deepEqual(
        Array.from({ length: n }, (_, i) => i).filter(i => vm.exports.bit(i)),
        expected,
      )
      if (n % 32) assert.equal(vm.arrays.e.at(-1) >>> (n % 32), 0)
      assert.equal(vm.call('flip'), n - expected.length)
    }
  }
})
test('SIMD and scalar execute the same sequence of f32 operations including tails and local variables', () => {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 11, 101, 8195]) {
    const src = `field p[${n}] { x:real, y:real, z:real }
      state drag = 0.13
      pub fn step(dt:real) {
        each v in p {
          let k = v.y * dt
          let force = sqrt(abs(v.x)) * -k
          v.z = mix(v.z, force, drag)
          v.y += clamp(force,-0.75,0.75)
          v.x = smooth(v.x + k) + sqr(v.z) / 5.0
        }
      }`
    const runs = modes.map(simd => {
      const vm = load(src, { simd })
      const opt = vm.manifest.optimizations[0]
      assert.equal(opt.kind, simd && n >= 4 ? 'f32x4' : 'scalar')
      for (let i = 0; i < n; i++) {
        vm.arrays['p.x'][i] = Math.cos(i + 1)
        vm.arrays['p.y'][i] = Math.sin(i + 3)
      }
      for (let j = 0; j < 20; j++) vm.exports.step(0.05)
      return new Uint32Array(vm.exports.memory.buffer)
    })
    for (const r of runs) assert.deepEqual(r, runs[0])
  }
})
test('never widen a loop with cross-row or inter-iteration dependencies', () => {
  const vm = load(`field t[64] { x:real }
    pub fn main() -> real {
      var n=0.0
      each a in t { a.x=n n+=1.0 }
      each a in t { a.x += t[0].x }
      each a in t { if a.x>0.0 { n+=a.x } }
      return n
    }`)
  assert.equal(vm.call('main'), 2080)
  assert.deepEqual(
    vm.manifest.optimizations.map(x => x.kind),
    ['scalar', 'scalar', 'scalar'],
  )
})
