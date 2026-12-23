import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { spawnSync, execFileSync } from 'node:child_process'
import { load, compile, instantiate, collection, LiveModule, format } from '../src/index.mjs'
import { buildNative } from '../src/native-build.mjs'
const source = read('examples/collections.vey', 'utf8')
const variants = [{ debug: true }, { simd: false, optimize: false }, { simd: true }]
test('lists and cyclic history use a known footprint and host snapshots follow logical order', () => {
  for (const options of variants) {
    const program = compile(source, options)
    const v = instantiate(program.bytes),
      top = collection(v, 'leaders'),
      history = collection(v, 'recent')
    assert.equal(v.manifest.footprint.payload, 72)
    assert.equal(top.length, 0)
    assert.equal(top.capacity, 3)
    assert.equal(v.call('main'), 189)
    assert.equal(history.at(0), 88)
    assert.equal(history.at(-1), 22)
    const result = new Int32Array(3)
    assert.equal(history.copyTo(result), 3)
    assert.deepEqual([...result], [88, 79, 22])
    assert.equal(collection(v, 'caption').string(), 'Top scores · 88, 79')
    assert.throws(() => history.copyTo(new Uint8Array(12)))
    assert.throws(() => history.copyTo(new Int32Array(1)))
    assert.throws(() => history.copyTo(v.arrays._seq_recent_data))
    assert.throws(() => collection(v, 'notHere'))
    assert.throws(() => history.string())
    assert.equal(v.call('main'), 189)
    assert.deepEqual(
      v.manifest.collections.map(c => c.kind),
      ['ring', 'list', 'text'],
    )
  }
  assert.throws(() => compile(source, { maxBytes: 47 }), /limit/)
  assert.equal(format(format(source)), format(source))
})
test('overflows point at the right operation and leave storage intact in debug and release builds', () => {
  const text = `list a: int[1]
    pub fn first() { a.push(5) }
    pub fn second() { a.push(7) }
    pub fn tryIt()->bool = a.tryPush(11)
    pub fn pop()->int = a.pop()
    pub fn read(i:int)->int = a[i]`
  for (const options of variants) {
    const v = instantiate(compile(text, { ...options, file: 'example.vey' }).bytes)
    const fail = (f, line, op) =>
      assert.throws(
        f,
        e =>
          e.code === 'V3005' && e.operation === op && e.line === line && e.file === 'example.vey',
      )
    v.call('first')
    fail(() => v.call('second'), 3, 'push')
    fail(() => v.call('first'), 2, 'push')
    assert.equal(v.call('tryIt'), false)
    assert.equal(v.call('read', 0), 5)
    fail(() => v.call('read', 1), 6, 'index')
    assert.equal(v.call('pop'), 5)
    fail(() => v.call('pop'), 5, 'pop')
    fail(() => v.call('read', 0), 6, 'index')
    assert.equal(collection(v, 'a').length, 0)
  }
})
test('text tracks UTF-8 bytes separately from code points and cannot commit half a multi-byte write', () => {
  const text = `text a[16] text b[12]
    pub fn first(){a.set("Ж🙂") b.set("λ") a.append(b)}
    pub fn check()->bool=a.startsWith("Ж") && a.endsWith(b) && a.codepoints()==3 && a.len==8
    pub fn pair()->bool=a.tryAppend(a)
    pub fn more(){a.append("!")}
    pub fn read()->int=a[0]
    pub fn bytes()->int{var n=0 for x in a {n+=x} return n}
    pub fn tryTooLong()->bool=a.trySet("12345678901234567")
    pub fn integer(n:int){a.clear() a.appendInt(n)}
    pub fn overflow()->bool=a.tryAppendInt(-2147483648)`
  for (const options of variants) {
    const v = load(text, options),
      a = collection(v, 'a')
    v.call('first')
    assert.equal(a.string(), 'Ж🙂λ')
    assert.ok(v.call('check'))
    assert.equal(v.call('read'), 208)
    assert.equal(
      v.call('bytes'),
      [...new TextEncoder().encode(a.string())].reduce((a, b) => a + b, 0),
    )
    assert.equal(v.call('pair'), true)
    assert.equal(a.length, 16)
    assert.equal(v.call('pair'), false)
    assert.equal(v.call('tryTooLong'), false)
    assert.throws(
      () => v.call('more'),
      e => e.code === 'V3005',
    )
    assert.equal(a.string(), 'Ж🙂λЖ🙂λ')
    assert.throws(() => a.replace('01234567890123456'))
    assert.equal(a.string(), 'Ж🙂λЖ🙂λ')
    a.replace('🎈')
    assert.equal(a.length, 4)
    assert.equal(a.string(), '🎈')
    a.replace('\uFEFFabc')
    assert.equal(a.string(), '\uFEFFabc')
    for (const n of [0, -9, 4, -21, 203, 2147483647, -2147483648]) {
      v.call('integer', n)
      assert.equal(a.string(), String(n))
    }
    assert.equal(v.call('overflow'), false)
    assert.equal(a.string(), '-2147483648')
  }
})
test('a ring agrees with a reference queue across mixed actions and wrapping indices', () => {
  const schema = `ring r: int[7]
    pub fn push(v:int){r.push(v)}
    pub fn insert(v:int)->bool=r.tryPush(v)
    pub fn inc(i:int){r[i]+=1}
    pub fn pop()->int=r.pop()
    pub fn shift()->int=r.shift()
    pub fn get(i:int)->int=r.get(i,-1)
    pub fn full()->bool=r.full
    pub fn clear(){r.clear()}`
  const vm = load(schema),
    ring = collection(vm, 'r'),
    out = new Int32Array(7)
  const expected = []
  let seed = 5011
  const rand = () => ((seed = Math.imul(seed, 69069) + 1) >>> 0) >>> 9
  for (let i = 0; i < 8192; i++) {
    const step = rand() % 15
    if (step < 8) {
      if (expected.length === 7) expected.shift()
      expected.push(i)
      vm.call('push', i)
    } else if (step === 8) {
      assert.equal(vm.call('insert', i), expected.length < 7)
      if (expected.length < 7) expected.push(i)
    } else if (step === 9 && expected.length) {
      const index = rand() % expected.length
      vm.call('inc', index)
      expected[index]++
    } else if (step === 10 && expected.length) assert.equal(vm.call('pop'), expected.pop())
    else if (step === 11 && expected.length) assert.equal(vm.call('shift'), expected.shift())
    else if (step === 12) {
      expected.length = 0
      vm.call('clear')
    }
    const n = ring.copyTo(out)
    assert.deepEqual([...out.slice(0, n)], expected)
    assert.equal(vm.call('get', 0), expected[0] ?? -1)
    assert.equal(vm.call('full'), expected.length === 7)
  }
})
test('collection operations enforce type, mutability, source names and reload contracts', () => {
  const prefix = 'list a: real[3] text b[8] '
  for (const bad of [
    'a.len=9',
    'b[0]=255',
    'b.append(1)',
    '_seq_a_length=4',
    'a.push(false)',
    'a.shift()',
    'a[0,1]=0',
    'a.push(1,2)',
  ])
    assert.throws(
      () => compile(prefix + 'pub fn fail(){' + bad + '}'),
      err => err.name === 'VeyraError',
      bad,
    )
  assert.throws(() => compile('ring h: int[0]'), /capacity/)
  const vm = load(
    'list a: bool[2] ring b: double[2] pub fn main()->double{a.push(true) b.push(5.5) b[0]*=2 return a[0]?b.first():-1}',
  )
  assert.equal(vm.call('main'), 11)
  assert.equal(collection(vm, 'a').at(0), true)
  const live = new LiveModule('ring q: int[4] pub fn add(){q.push(5)}')
  live.call('add')
  assert.throws(() => live.replace('ring q: int[5] pub fn add(){q.push(5)}'), /Incompatible/)
  assert.throws(() => live.replace('list q: int[4] pub fn add(){q.push(5)}'), /Incompatible/)
  assert.equal(collection(live.vm, 'q').at(0), 5)
})
const hasCC = !spawnSync(process.env.CC || 'cc', ['--version']).error
test('native collection example, UTF-8 round trip and capacity status', { skip: !hasCC }, () => {
  const dir = mkdtempSync(tmpdir() + '/veyra-collections-')
  try {
    const good = dir + '/ok',
      bad = dir + '/full'
    buildNative(source, good)
    assert.equal(execFileSync(good, [], { encoding: 'utf8' }).trim(), '189')
    buildNative('text x[7]\npub fn main()->int{x.append("🌡") return x.equals("🌡")?1:0}', good)
    assert.equal(execFileSync(good, [], { encoding: 'utf8' }).trim(), '1')
    buildNative('text x[1]\npub fn main(){\n x.append("ab")\n}', bad)
    const out = spawnSync(bad, [], { encoding: 'utf8' })
    assert.equal(out.status, 1)
    assert.match(out.stderr, /V3005 at line 3/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('interruption never exposes an incomplete UTF-8 transfer', () => {
  for (const debug of [false, true])
    for (const op of ['a.set(b)', 'a.set("ABCD")', 'a.trySet(b)', 'a.append(b)']) {
      const v = load('text a[8] text b[8] pub fn change(){' + op + '}', { fuel: 3, debug })
      const dest = collection(v, 'a')
      dest.replace('🙂')
      collection(v, 'b').replace('ABCD')
      assert.throws(
        () => v.call('change'),
        e => (debug ? e.code === 'V3004' : e instanceof WebAssembly.RuntimeError),
      )
      assert.equal(dest.string(), '🙂')
      v.exports.$fuel.value = 100
      v.call('change')
      assert.equal(dest.string(), op.includes('append') ? '🙂ABCD' : 'ABCD')
    }
})
test('new collections and guarded to fallible pushes are compatible hot changes', () => {
  const live = new LiveModule('pub fn add(){}')
  live.replace('list q:int[2] pub fn add(){q.push(5)}')
  live.call('add')
  live.replace('list q:int[2] pub fn add(){q.tryPush(2)}')
  live.call('add')
  assert.equal(collection(live.vm, 'q').at(1), 2)
})
test('capacity expressions resolve prior declarations, casts and conditionals', () => {
  const vm = load(
    'const N=if true { int(3.75) } else { 1 } list a: int[N] list b: double[a.capacity] tensor q[b.capacity] pub fn main()->int=q.len',
  )
  assert.equal(vm.call('main'), 3)
})
