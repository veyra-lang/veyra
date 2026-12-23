import test from 'node:test'
import assert from 'node:assert/strict'
import { load, compile } from '../src/index.mjs'
import { readFileSync as read } from 'node:fs'

test('all 120 scalar references, optimized and unoptimized builds, four data sets', () => {
  const text = read('bench/atlas/generated/suite.vey', 'utf8')
  const fixtures = JSON.parse(read('bench/atlas/generated/fixtures.json'))
  for (const opts of [{ simd: true }, { simd: false }, { optimize: false, simd: false }]) {
    const vm = load(text, opts)
    for (const f of fixtures) {
      const { x, y, a, b } = vm.arrays
      a.set(f.a)
      b.set(f.b)
      for (let j = 0; j < a.length; j++) {
        x[j] = a[j] / 256
        y[j] = b[j] / 256
      }
      for (let i = 0; i < 120; i++) {
        const expected = f.results[i],
          value = vm.call('task' + i)
        assert.ok(
          Math.abs(value - expected) <= 1e-8 * Math.max(1, Math.abs(expected)),
          i + ' got ' + value + ' expected ' + expected,
        )
      }
    }
  }
})
test('unrolling, i32 reductions and scalar replacement keep the last local and tail values', () => {
  for (const n of [12, 15, 16, 19, 64, 127, 128, 513]) {
    const src = `buffer a:int[${n}+2] buffer b:int[6] state observed=0
    pub fn step(seed:int)->int{
      var x=14 var count=seed var best=-2147483648
      for i in 1..${n + 1}{
        x=a[i-1]^a[i+1]
        x^=x>>>3
        count+=abs(x)
        best=max(best,x)
      }
      observed=x
      for j in 0..5 { b[j]=x+j }
      return count^best^b[3]
    }`
    const a = load(src),
      b = load(src, { simd: false, optimize: false })
    assert.ok(a.manifest.optimizations.some(o => o.kind === 'i32x4-reduction'))
    let x = 378
    for (let i = 0; i < n + 2; i++) a.arrays.a[i] = x = (Math.imul(x, 69069) + 1) | 0
    b.arrays.a.set(a.arrays.a)
    for (const s of [-1, 0, 42, 2147483647]) {
      assert.equal(a.call('step', s), b.call('step', s))
      assert.equal(a.exports.observed.value, b.exports.observed.value)
      assert.deepEqual(a.arrays.b, b.arrays.b)
    }
  }
})
test('loop carried state, negative index and signed overflow never bypass bounds checks', () => {
  for (const body of [
    'var k=0 for j in 0..20 { a[k]=3 k+=1 }',
    'var i=0 while i<28 { a[i]=3 i+=1 }',
    'var j=1 for i in 0..20 { if i==12 {j=20} a[j]=55 }',
    'var p=0 repeat 55 { a[p]=3 p+=2147483647 }',
    'for i in 0..16 { a[i-1]=1 }',
  ]) {
    const v = load('buffer a:int[16] buffer b:int[16] pub fn main(){' + body + '}')
    assert.throws(() => v.call('main'), WebAssembly.RuntimeError)
    assert.equal(v.arrays.b[0], 0)
  }
})
test('source and memory limits remain visible before allocation', () => {
  const m = compile('buffer a:byte[1] mask b[9] state h=0').manifest
  assert.deepEqual(m.footprint, { payload: 3, alignment: 29, pages: 1, unused: 65504, globals: 4 })
})

test('unit stride maps keep reverse-lane reads, tail indices and wrapping arithmetic exact', () => {
  const text = `buffer d:int[97]
    buffer a:int[97]
    pub fn down(k:int)->int{
      let lag=1+(k&31)
      var i=96
      while i>=lag {
        d[i]=max(d[i],d[i-lag]+a[i])
        i-=1
      }
      return i
    }
    pub fn up()->int{
      var i=0
      while i<96 {
        d[i]=(d[i+1]^0xefac0000)+a[i]*9374
        i+=1
      }
      return i
    }
    pub fn find(x:int)->int{
      var j=0
      while j<97 && d[j]!=x {j+=1}
      return j
    }
    pub fn dependent(){
      var i=1
      while i<97 {d[i]=d[i-1]+1 i+=1}
    }`
  const vm = load(text),
    ref = load(text, { optimize: false, simd: false })
  const plans = vm.manifest.optimizations.filter(
    p => p.kind === 'i32x4-map' || p.kind === 'i32x4-search',
  )
  assert.deepEqual(
    plans.map(o => o.fn),
    ['down', 'up', 'find'],
  )
  for (let i = 0; i < 97; i++)
    for (const p of [vm, ref]) {
      p.arrays.d[i] = Math.imul(i, 0x793f4105)
      p.arrays.a[i] = Math.imul(i + 1, 0x6d074635)
    }
  for (let j = 0; j < 90; j++) {
    assert.equal(vm.call('down', j), ref.call('down', j))
    assert.deepEqual(vm.arrays.d, ref.arrays.d)
    assert.equal(vm.call('up'), ref.call('up'))
    assert.deepEqual(vm.arrays.d, ref.arrays.d)
    for (const x of [vm.arrays.d[j], -1, vm.arrays.d[96]])
      assert.equal(vm.call('find', x), ref.call('find', x))
  }
  vm.call('dependent')
  ref.call('dependent')
  assert.deepEqual(vm.arrays.d, ref.arrays.d)
})
test('conditional bounds do not escape short circuits, updates or aliasing', () => {
  const src = `buffer d:int[5]
    pub fn find()->int{var i=0 while i<5 && d[i]==0 {i+=1} return i}
    pub fn jump(){var i=0 while i<5 {i+=6 d[i]=14 i+=1}}
    pub fn negative(){var i=4 while i>=0 {d[i-1]=6 i-=1}}
    pub fn changed(){var i=4 var end=2 while i>=end {end= -2 d[i-end]=23 i-=1}}`
  for (const opts of [{}, { optimize: false }, { fuel: 30 }]) {
    const vm = load(src, opts)
    assert.equal(vm.call('find'), 5)
    for (const name of ['jump', 'negative', 'changed'])
      assert.throws(() => vm.call(name), WebAssembly.RuntimeError)
  }
})

test('column tiles keep f32 products in source order for tails and small extents', () => {
  let seed = 217
  const next = () => (seed = (Math.imul(seed, 69069) + 1) | 0) / 2147483648
  for (const n of [1, 2, 3, 4, 5, 7, 8, 9, 15, 16, 17, 31, 32, 47, 83]) {
    const src = `tensor a[5,13] tensor b[13,${n}] tensor c[5,${n}]
      pub fn apply(){matmul(a,b,c)}`
    const vm = load(src),
      reference = load(src, { simd: false, optimize: false })
    assert.equal(
      vm.manifest.optimizations.some(o => o.kind === 'f32x4-columns'),
      n >= 4,
    )
    for (const key of ['a', 'b']) {
      const target = vm.arrays[key]
      for (let i = 0; i < target.length; i++) target[i] = next() * 2 ** ((i % 29) - 14)
      reference.arrays[key].set(target)
    }
    vm.call('apply')
    reference.call('apply')
    assert.deepEqual(vm.arrays.c, reference.arrays.c)
  }
})
test('flat f64 products keep the exposed local, reject aliasing and retain checks', () => {
  for (const width of [2, 3, 4, 6, 8, 9, 32]) {
    const src = `buffer a:double[256] buffer b:double[256] buffer c:double[256]
    pub fn main()->double{
      var accum=0.0f64
      for j in 0..${width}{
        accum=0.0625f64
        for k in 0..8{accum+=a[k]*b[k*${width}+j]}
        c[j]=accum
      }
      return accum
    }`
    for (const [text, expected] of [
      [src, true],
      [src.replace('c[j]', 'a[j]'), false],
      [src.replace('b[k*', 'c[k*'), false],
      [src.replace('a[k]', 'a[k+j]'), false],
    ]) {
      const x = load(text),
        y = load(text, { simd: false, optimize: false })
      assert.equal(
        x.manifest.optimizations.some(o => o.kind === 'f64x2-columns'),
        expected,
      )
      for (const key of ['a', 'b', 'c'])
        for (let i = 0; i < 256; i++) x.arrays[key][i] = y.arrays[key][i] = Math.sin(i * 0.27)
      assert.equal(x.call('main'), y.call('main'))
      for (const key of ['a', 'b', 'c']) assert.deepEqual(x.arrays[key], y.arrays[key])
    }
    const unsafe = load(src.replace('a[k]', 'a[k-1]'))
    assert.throws(() => unsafe.call('main'), WebAssembly.RuntimeError)
  }
})
test('guarded assignments and signed division by powers of two retain every tail', () => {
  for (const n of [13, 14, 15, 20, 127])
    for (const divisor of [1, 2, 16, 1024, 1 << 30]) {
      const code = `buffer a:int[${n}] pub fn score()->int{
      var total=3
      for i in 0..${n}{
        var k=a[i]
        if k>=97 && k<=122 {k-=32}
        total+=k/${divisor}
      }
      return total
    }`
      const fast = load(code),
        safe = load(code, { simd: false, optimize: false })
      assert.ok(fast.manifest.optimizations.some(o => o.kind === 'i32x4-reduction'))
      const samples = [-2147483648, 2147483647, -5, 0, 97, 102, 122, 123, -1025, -127, -1]
      for (let i = 0; i < n; i++) fast.arrays.a[i] = safe.arrays.a[i] = samples[i % samples.length]
      assert.equal(fast.call('score'), safe.call('score'))
    }
  const v = load('buffer a:int[16] pub fn guarded(i:int)->int{var n=4 if i>=0 {n=a[i]} return n}')
  assert.equal(v.call('guarded', -1), 4)
  assert.throws(() => v.call('guarded', 16), WebAssembly.RuntimeError)
})

test('packed byte loads stop at the edge of a page and widen without a sign bit', () => {
  for (const n of [33, 127, 65535, 65536]) {
    const vm = load(`buffer a:byte[${n}]
    pub fn sum()->int{
      var n=0
      for i in 0..${n}{n+=a[i]}
      return n
    }`)
    for (let i = 0; i < n; i++) vm.arrays.a[i] = i + 128
    assert.ok(vm.manifest.optimizations.some(o => o.kind === 'i32x4-reduction'))
    assert.equal(
      vm.call('sum'),
      vm.arrays.a.reduce((p, k) => p + k, 0),
    )
  }
})

test('conditional assignments keep the original predicate and dependent checks lazy', () => {
  const text = `buffer a:int[16]
    pub fn version(p:int,h:int)->int{
      var x=p var y=h
      if x>=0 {x-=1 y=x+y} else {y=x-y}
      unless y<0 {y-=1 x=y+5} else {x=y-5}
      if x>0 {x=3 y=a[x]} else {x=0 y=7}
      return x+y
    }
    pub fn guarded(i:int)->int{
      var x=i var y=0
      if i>=0 {x=2 y=a[x]}
      return y
    }`
  const vm = load(text),
    ref = load(text, { optimize: false, simd: false })
  vm.arrays.a[2] = ref.arrays.a[2] = 34
  for (let i = -20; i < 16; i++) {
    assert.equal(vm.call('guarded', i), ref.call('guarded', i))
    for (let k = -34; k < 53; k++) assert.equal(vm.call('version', i, k), ref.call('version', i, k))
  }
})
