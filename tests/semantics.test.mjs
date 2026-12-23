import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { compile, instantiate, load } from '../src/index.mjs'
import { buildNative } from '../src/native-build.mjs'
import { documentInfo } from '../src/language-service.mjs'

test('all storage extents and wire IDs use the same i32 semantics', () => {
  const sizes = [
    ['0xffff_ffff/1_000_000_000+1', 1],
    ['-(-9 % 6)', 3],
    ['~-3', 2],
    ['0x80000000 >>> 29', 4],
    ['((1<<31) >> 30) + 10', 8],
    ['(0x7fff_ffff*0x7fff_ffff)+1', 2],
    ['(5 & 7) ^ 1', 4],
    ['(0b11 | 4) + 1', 8],
    ['+12 / 5', 2],
    ['(-2147483648 % -1) + 1', 1],
  ]
  for (const [expr, n] of sizes) {
    const src = `const N=${expr}
      buffer a:real[N] tensor b[N]
      world Area[N,1,1] chunk 4 {air,stone}
      net Model[N] { 1 linear }
      packet Item[N] { id:int }
      pub fn main()->int=a.len+b.len+Area.width+Model.input.len`
    const vm = load(src)
    assert.equal(vm.manifest.packets[0].id, n)
    assert.equal(vm.call('main'), n * 4, expr)
  }
  for (const expr of ['1/0', '-2147483648/-1', '0x100000001', '0xffffffff'])
    assert.throws(() => compile('tensor unsafeSize[' + expr + ']'))
})
test('numeric defaults survive binary and precompiled module loading', () => {
  for (const [value, expected] of [
    ['-0.0', -0],
    ['0.0/0.0', NaN],
    ['1.0/0.0', Infinity],
    ['-1.0/0.0', -Infinity],
    ['3.5', 3.5],
  ]) {
    for (const ty of ['real', 'double']) {
      const code = `pub fn main(x:${ty}=${value})->${ty}=x`
      const program = compile(code)
      for (const src of [program, program.bytes, new WebAssembly.Module(program.bytes)]) {
        const vm = instantiate(src)
        assert.ok(Object.is(vm.manifest.functions[0].params[0].default, expected))
        assert.ok(Object.is(vm.call('main'), expected))
      }
    }
  }
})
test('JSON output distinguishes void, signed zero, NaN and infinities', () => {
  for (const [source, expected] of [
    ['pub fn main(){}', null],
    ['pub fn main()->real=-0.0', '-0'],
    ['pub fn main()->real=0.0/0.0', 'NaN'],
    ['pub fn main()->double=1.0/0.0', 'Infinity'],
  ]) {
    const raw = execFileSync(process.execPath, ['src/cli.mjs', 'run', '-', '--json'], {
      input: source,
      encoding: 'utf8',
    })
    assert.equal(JSON.parse(raw).result, expected)
  }
})
test('a folded scalar or conversion cannot become an assignment target', () => {
  for (const stmt of ['int(a)=2', '+a=3', '(true ? a : 5)=3', 'int(a),b=1,2', 'a,+b=1,2']) {
    assert.throws(() => compile('pub fn main(){var a=0 var b=0; ' + stmt + '}'), /assignment needs/)
  }
})
test('helper expansion never changes the source binding being read or written', () => {
  const rejected = [
    'packet P[3]{x:int} const P=5',
    'world Land[1,2,3] chunk 4 {air, soil} pub fn main(){let Land=5 Land[0,0,0]=Land.soil}',
    'packet P[7]{x:int} pub fn main(P:int)->int=P.size',
    'net Model[2]{3 relu} state Model=1',
    'buffer b:byte[8] pub fn main()->int{let b=5 return writeText(b,0,"hello")}',
    'buffer b:byte[8] pub fn main(b:int)->bool{return true && textAt(b,0,"x")}',
  ]
  for (const source of rejected)
    assert.throws(() => compile(source), /shadows|already in use|byte buffer/)
  const vm = load('buffer _cursor:byte[12] pub fn main()->int=writeText(_cursor,1,"café")')
  assert.equal(vm.call('main'), 6)
  assert.equal(new TextDecoder().decode(vm.arrays._cursor.subarray(1, 6)), 'café')
})
test('definition lookup respects shadowing and the declaration boundary', () => {
  const doc = documentInfo(
    'state price = 2\npub fn read(price:int)->int=price\npub fn use()->int { let price=price+1 return price }',
  )
  assert.deepEqual(doc.diagnostics, [])
  const find = (line, character) => doc.lookup({ line, character })
  assert.equal(find(1, 30).detail, 'parameter price: int')
  assert.equal(find(1, 30).range.start.character, 12)
  assert.equal(find(2, 31).range.start.line, 0)
  assert.equal(find(2, 47).range.start.line, 2)
})
const conditions = ['true || dot(a,a)==1.0', 'false && dot(a,a)==1.0']
const make = guard => 'buffer a:real[4] pub fn main()->bool=' + guard
test('a skipped bounded dot spends no execution budget', () => {
  for (const [i, condition] of conditions.entries()) {
    for (const options of [{}, { optimize: false }, { debug: true }]) {
      const vm = load(make(condition), { ...options, fuel: 1 })
      assert.equal(vm.call('main'), i === 0)
    }
  }
})
const hasCC = !spawnSync(process.env.CC || 'cc', ['--version']).error
test('native skipped reductions and numeric defaults match Wasm', { skip: !hasCC }, () => {
  const dir = mkdtempSync(tmpdir() + '/veyra-probe-')
  try {
    const cases = conditions.map(make).concat('pub fn main(x:real=-0.0)->int=floatBits(x)')
    for (const [i, src] of cases.entries()) {
      const path = dir + '/probe' + i
      buildNative(src, path, { budget: 1 })
      const out = execFileSync(path, [], { encoding: 'utf8' }).trim()
      assert.equal(out, String(load(src).call('main')))
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
