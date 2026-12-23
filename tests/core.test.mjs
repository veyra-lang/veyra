import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { load, compile, instantiate, Diagnostic, supportsSIMD } from '../src/index.mjs'
import { signed, u } from '../src/binary.mjs'
const run = (code, ...args) => load(code).call('main', ...args)
const bad = (code, re) =>
  assert.throws(
    () => compile(code),
    e => e instanceof Diagnostic && re.test(e.message),
  )
const trap = WebAssembly.RuntimeError

test('binary encoding: ULEB128 and SLEB128', () => {
  assert.deepEqual(u(624485), [0xe5, 0x8e, 0x26])
  assert.deepEqual(signed(-624485), [0x9b, 0xf1, 0x59])
  assert.deepEqual(signed(-64), [64])
  assert.deepEqual(signed(64), [192, 0])
  for (const n of [-2147483648, -129, -128, -65, -64, -1, 0, 63, 64, 127, 128, 255, 2147483647])
    assert.equal(run(`pub fn main() -> int = ${n}`), n)
})
test('real wasm bytes work without JS glue, optional custom sections round trip', () => {
  const text = 'pub fn main(n: int = 6) -> int = n * 7'
  const { bytes } = compile(text)
  assert.ok(WebAssembly.validate(bytes))
  const mod = new WebAssembly.Module(bytes)
  assert.deepEqual(WebAssembly.Module.imports(mod), [])
  assert.equal(new WebAssembly.Instance(mod).exports.main(6), 42)
  assert.equal(instantiate(bytes).call('main'), 42)
  assert.equal(instantiate(compile(text, { metadata: false }).bytes).manifest, null)
})
test('expressions, constants, precedence, comments, Unicode, units', () => {
  assert.equal(
    run(
      '/* Вложенный /* да */ */ const база = 0b10_00; pub fn main() -> int = 12 - 2*база + (0xff & 3) # финиш',
    ),
    -1,
  )
  assert.equal(run('pub fn main() -> real = 500ms + .5s + 1e-3 * 1_000'), 2)
  assert.equal(run('pub fn main() -> real = sin(90deg)'), 1)
  assert.equal(run('pub fn main() -> real = 1 / 4'), 0.25)
  assert.equal(run('pub fn main() -> double = 5.25e-2f64'), 0.0525)
  assert.equal(run('pub fn main() -> int = 0xffff_ffff'), -1)
})
test('operators and numeric conversions match WebAssembly', () => {
  const vm = load(`
    pub fn r(a: real,b: real) -> real = abs(a) + sqrt(b) - ceil(a) + floor(a) + trunc(a) + round(b) + fract(a)
    pub fn d(a: double,b: double) -> double = abs(a) + sqrt(b) - ceil(a) + floor(a) + trunc(a) + round(b) + fract(a)
    pub fn i(a: int,b: int) -> int = abs(a) + max(a,b) + min(a,b) + clamp(a,0,2) + sqr(b) + ~b
    pub fn bits(n: int) -> int = popcnt(n) + clz(n) + ctz(n)
    pub fn cast(a: double) -> int = int(real(a))
    pub fn flag(a: bool) -> int = int(a)
    pub fn flag2(a: real) -> bool = bool(a)
    pub fn wrap(a: int) -> int = a + 1
    pub fn shift(a: int) -> int = (a >>> 2) ^ (a >> 3) ^ (a << 1)
    pub fn zero(a: int) -> int = 3/a
  `).exports
  for (const name of ['r', 'd']) assert.equal(vm[name](-2.25, 4), 2.25 + 2 + 2 - 3 - 2 + 4 + 0.75)
  assert.equal(vm.i(-4, 7), 4 + 7 - 4 + 0 + 49 - 8)
  assert.equal(vm.bits(8), 32)
  assert.equal(vm.cast(1e40), 2147483647)
  assert.equal(vm.cast(-1e40), -2147483648)
  assert.equal(vm.cast(NaN), 0)
  assert.equal(vm.flag(42), 1)
  assert.equal(vm.flag2(-0), 0)
  assert.equal(vm.wrap(2147483647), -2147483648)
  assert.equal(vm.shift(-73), (-73 >>> 2) ^ (-73 >> 3) ^ (-73 << 1))
  assert.throws(() => vm.zero(0), trap)
})
test('conditional expressions, match, guard, unless, pipelines, lazy logic', () => {
  const vm = load(`
    fn times(n: int, by: int = 2) -> int = n*by
    pub fn main(n: int) -> int {
      guard n >= 0 else { return -1 }
      unless n != 0 { return 100 }
      let pos = if n == 1 { 2 } else { n }
      let k = match pos { 2 => 10, 3 => 20, _ => 40 }
      return k |> times |> times(by: 3) |> clamp(0, 130)
    }
    pub fn lazy(n: int) -> bool = n == 0 || (n > 0 && 2 / n > 0)
    pub fn ternary(n: int) -> int = n == 0 ? 99 : 2 / n
  `)
  assert.deepEqual(
    [-1, 0, 1, 2, 3, 4].map(n => vm.call('main', n)),
    [-1, 100, 60, 60, 120, 130],
  )
  assert.equal(vm.call('lazy', 0), true)
  assert.equal(vm.call('lazy', -1), false)
  assert.equal(vm.call('ternary', 0), 99)
})
test('evaluation order: named arguments, compound index, mask neighbour, match key, swap', () => {
  const vm = load(`
    state n=0
    buffer a: int[8]
    mask m[12]
    fn next() -> int { n+=1 return n }
    fn pair(a:int,b:int) -> int = a*10+b
    fn other() -> bool { m[0]=true return true }
    pub fn main() -> int {
      let x=pair(b:next(),a:next())
      a[next()] += next()
      let y=match next() { 1 => 0, 5 => 8, _ => 3 }
      m[1]=other()
      var c=9 var d=4
      c,d=d,c
      return x*10000 + a[3]*1000 + y*100 + c*10 + d
    }
  `)
  assert.equal(vm.call('main'), 214849)
  assert.equal(vm.exports.n.value, 5)
  assert.equal(vm.arrays.m[0], 3)
})
test('range bounds evaluated once, i32 limit, early exit and continue', () => {
  assert.equal(
    run(`
    pub fn main() -> int {
      var n=8 var k=0
      for i in 1..n {
        n=100
        if i%2==0 { continue }
        k+=i
      }
      for i in 2147483645..=2147483647 { k+=1 }
      for i in 2..1 { k=0 }
      repeat 2 { k*=2 }
      while true {
        k+=1
        if k<80 { continue } else { break }
      }
      return k
    }
  `),
    80,
  )
})
test('functions, recursion and modules', () => {
  const vm = load([
    { name: 'lib.vey', source: 'fn odd(n:int) -> bool = n != 0 && even(n-1)' },
    { name: 'main.vey', source: 'pub fn even(n:int) -> bool = n == 0 || odd(n-1)' },
  ])
  assert.equal(vm.call('even', 42), true)
  assert.equal(vm.call('even', 41), false)
  assert.equal(vm.exports.odd, undefined)
})
test('fuel guard limits loops and recursion', () => {
  const vm = load('pub fn forever() { while true {} } pub fn rec() { rec() }', { fuel: true })
  for (const f of ['forever', 'rec']) {
    vm.exports.$fuel.value = 100
    assert.throws(() => vm.call(f), trap)
    assert.equal(vm.exports.$fuel.value, 0)
  }
})
test('array guards include negative and adjacent-buffer reads and writes', () => {
  const vm = load(`
    buffer a: int[8] buffer b: double[8] mask m[8]
    pub fn put(i: int) { a[i]=77 }
    pub fn take(i: int) -> double = b[i]
    pub fn bit(i: int) { m[i]=true }
  `)
  for (const n of [-2147483648, -1, 8, 2147483647])
    for (const f of ['put', 'take', 'bit']) assert.throws(() => vm.call(f, n), trap)
  assert.equal(vm.arrays.b[0], 0)
  assert.throws(() => vm.exports.memory.grow(1), RangeError)
  vm.call('put', 7)
  assert.equal(vm.arrays.a[7], 77)
  bad('buffer x: int[4] fn f() -> int = x[-1]', /out of bounds/)
  assert.throws(() => compile('buffer a: int[100]', { maxBytes: 200 }), /limit/)
})
test('diagnostics refer to the original source location', () => {
  try {
    compile('pub fn main() -> int {\r\n  return missing + 4\r\n}', { file: 'bad.vey' })
    assert.fail()
  } catch (e) {
    assert.equal(e.file, 'bad.vey')
    assert.equal(e.line, 2)
    assert.equal(e.column, 10)
    assert.match(String(e), /missing.*\n.*\^/)
  }
  for (const [code, re] of [
    ['fn x() -> int {}', /every path/],
    ['fn x() { let n=1 n+=2 }', /Cannot change/],
    ['fn x() { if 1 {} }', /bool/],
    ['fn x() -> int = 2.0', /int/],
    ['fn x() { break }', /loop/],
    ['fn x(a:int,a:int) {}', /already in use/],
    ['fn x() { guard true else {} }', /guard/],
    ['fn f() { var x=1.0 x=1+false }', /bool/],
    ['fn f() -> int = match 1 { 2 => 1 }', /match/],
    ['mask x[4] mask y[2] fn f(){x=y}', /mask/],
    ['const x = 2147483648', /int/],
    ['/*', /comment/],
    ['const x=1__2', /number/],
    ['fn f(x:int){} fn g(){ f(y:1) }', /parameter/],
    ['fn x(){ let a:bool=0 }', /bool/],
    ['fn x(){ let a=2.3; a() }', /function/],
    ['fn x(){ var n = true + false }', /bool/],
    ['fn x() { var x = 2', /Unclosed/],
  ])
    bad(code, re)
})
test('first examples produce identical results with and without SIMD', () => {
  for (const [file, value] of [
    ['hello', 385],
    ['stars', 10038.591796875],
    ['masks', 199729],
  ]) {
    const src = readFileSync('examples/' + file + '.vey', 'utf8')
    for (const simd of [false, supportsSIMD()])
      assert.equal(load(src, { simd }).call('main'), value)
  }
})
test('folded booleans and metered each agree with runtime semantics', () => {
  const text = 'pub fn folded()->bool=bool(0.0/0.0) pub fn runtime(x:real)->bool=bool(x/x)'
  const vm = load(text)
  assert.equal(vm.call('folded'), vm.call('runtime', 0))
  assert.equal(vm.call('folded'), true)
  for (const simd of [true, false]) {
    const v = load('field p[8]{x:real} pub fn step(){each a in p {a.x=1.0}}', { fuel: true, simd })
    v.exports.$fuel.value = 3
    assert.throws(() => v.call('step'), WebAssembly.RuntimeError)
    assert.deepEqual([...v.arrays['p.x']], [1, 1, 0, 0, 0, 0, 0, 0])
  }
})
