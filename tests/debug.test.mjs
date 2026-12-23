import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { compile, load, RuntimeFault } from '../src/index.mjs'
import { guide } from '../src/guide.mjs'
const cli = (input, ...args) => {
  const p = spawnSync(process.execPath, ['src/cli.mjs', ...args, '--json'], {
    encoding: 'utf8',
    input,
  })
  return JSON.parse(p.stdout || p.stderr)
}

test('debug sites carry nested scope names, actual values and the original source location', () => {
  const text = `state calls=0
fn next()->int {calls+=1 return calls}
test "one evaluation" {
    let a=next()
    if a==1 {
        let local=next()
        assert next()+local == 9
    }
}`
  const vm = load(text, { tests: true, debug: true, file: 'story.vey' })
  vm.inspector.watch({ trace: 2 })
  assert.throws(
    () => vm.call('$test0'),
    e => {
      assert.ok(e instanceof RuntimeFault)
      assert.equal(e.code, 'V3003')
      assert.equal(e.line, 7)
      assert.equal(e.file, 'story.vey')
      assert.deepEqual(e.locals, { a: 1, local: 2 })
      assert.equal(e.actual, 5)
      assert.equal(e.expected, 9)
      return true
    },
  )
  assert.equal(vm.exports.calls.value, 3)
  assert.equal(vm.inspector.history().length, 2)
  const { records } = cli(text, 'test', '-')
  assert.equal(records[0].line, 7)
  assert.equal(records[0].actual, 5)
  assert.equal(cli('test "oops" { assert 3 }', 'check', '-').ok, false)
})
test('unreachable, signed overflow, tensor bounds and loop budgets are distinct in debug builds', () => {
  const vm = load(
    `tensor t[2,3]
pub fn index(n:int)->real = t[0,n]
pub fn div(a:int,b:int)->int = a/b
pub fn loop(){ while true {} }`,
    { debug: true, fuel: 30 },
  )
  assert.throws(
    () => vm.call('index', -1),
    e => e.code === 'V3001' && e.index === -1 && e.length === 3 && e.buffer === 't axis 1',
  )
  for (const [a, b] of [
    [12, 0],
    [-2147483648, -1],
  ]) {
    assert.throws(
      () => vm.call('div', a, b),
      e => e.code === 'V3002' && e.left === a && e.right === b,
    )
  }
  assert.throws(
    () => vm.call('loop'),
    e => e.code === 'V3004',
  )
  assert.deepEqual(
    WebAssembly.Module.imports(new WebAssembly.Module(compile('pub fn zero()->int=0').bytes)),
    [],
  )
})
test('breakpoints can be replayed and skipped, without exposing locals outside the current scope', () => {
  const source = 'pub fn main(){\\n for i in 0..10 {\\n let x = i\\n }\\n let y=2\\n}'.replaceAll(
    '\\n',
    '\n',
  )
  const vm = load(source, { debug: true })
  vm.inspector.watch({ line: 3, skip: 4 })
  assert.throws(
    () => vm.call('main'),
    e => e.code === 'V0000' && e.step === 5 && e.locals.i === 3,
  )
  vm.inspector.watch({ step: 12 })
  assert.throws(
    () => vm.call('main'),
    e => e.line === 5 && !('x' in e.locals) && !('i' in e.locals),
  )
  const p = cli('pub fn main(x:int)->int = x+2', 'debug', '-', 'main', '5', '--step', '1')
  assert.equal(p.locals.x, 5)
  assert.ok(p.paused && p.ok)
})
test('offline guide examples compile, tests run, unknown names come with a suggestion', () => {
  for (const code of Object.values(guide().examples)) {
    const vm = load(code, { tests: true, debug: true })
    for (const t of vm.manifest.tests) vm.call(t.name)
  }
  const msg = cli('pub fn main(price:int)->int = prce', 'check', '-')
  assert.equal(msg.code, 'V2102')
  assert.match(msg.hint, /price/)
  assert.equal(cli('test "smoke" {assert true}', 'test', '-', '--both').records[0].mode, 'both')
})

test('sampled tests replay signed boundaries and seeded values, and disappear in releases', () => {
  const text = `buffer observed:int[64] state visits=0
    test "values" for a, b in samples(32, seed: 51) {
      observed[visits]=a
      observed[visits+1]=b
      visits+=2
    }`
  function draws(src, debug) {
    const vm = load(src, { tests: true, debug, fuel: debug ? 20000 : false })
    vm.call('$test0')
    return vm.arrays.observed
  }
  const ref = draws(text, false)
  assert.deepEqual(draws(text, true), ref)
  assert.deepEqual([...ref.slice(0, 8)], [0, 1, 1, -1, -1, 2147483647, 2147483647, -2147483648])
  assert.notDeepEqual(draws(text.replace('51', '52'), false), ref)
  assert.ok(!load(text).exports.$test0)
  for (const n of [0, 65537, -1, '1.2', '2s']) {
    assert.throws(
      () => compile(text.replace('samples(32', 'samples(' + n), { tests: true }),
      SyntaxError,
    )
  }
  const invalid = cli('test "limit" for a in samples(200) { assert a < 2147483647 }', 'test', '-')
  assert.equal(invalid.records[0].locals.a, 2147483647)
  assert.equal(invalid.records[0].locals.$sample, 3)
})
test('coverage reports only user statements and aggregates counts from fresh instances', () => {
  const program = `fn sign(n:int)->int{
    if n==0 {return 0}
    return n<0?-1:1
  }
  test "plus" {assert sign(7)==1}
  test "minus" {assert sign(-7)==-1}`
  const report = cli(program, 'test', '-', '--coverage', '--both')
  assert.equal(report.ok, true)
  assert.equal(report.coverage.total, 3)
  assert.equal(report.coverage.covered, 2)
  assert.deepEqual(
    report.coverage.sites.map(s => s.hits),
    [2, 0, 2],
  )
  const v = load('pub fn main()->int=123', { debug: true })
  v.inspector.watch({ coverage: true })
  v.call('main')
  assert.equal(v.inspector.coverage()[0].hits, 1)
  v.inspector.watch()
  assert.deepEqual(v.inspector.coverage(), [])
})

test('sampled tests cannot silently skip later trials', () => {
  const header = 'test "a boundary" for a in samples(16) {'
  for (const early of ['return', 'break', 'repeat 2 { if a==0 {return} }']) {
    assert.throws(
      () => compile(header + ' if a==0 {' + early + '} assert a!=1}', { tests: true }),
      /continue/,
    )
  }
  const failure = cli(
    header + ' if a==0 {continue} repeat 3 {break} assert a!=1}',
    'test',
    '-',
    '--both',
  )
  assert.equal(failure.ok, false)
  assert.equal(failure.records[0].locals.$sample, 1)
  assert.equal(failure.records[0].locals.a, 1)
})
