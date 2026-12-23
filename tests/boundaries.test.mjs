import test from 'node:test'
import assert from 'node:assert/strict'
import { compile, load, LiveModule } from '../src/index.mjs'
import { compileC } from '../src/native.mjs'
import { FrameReader } from '../packages/net/index.mjs'
import { safeOutput } from '../packages/typescript/index.mjs'
import { mkdtempSync, writeFileSync, linkSync, symlinkSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
test('source and storage contracts are validated before allocation', () => {
  for (const maxBytes of [NaN, Infinity, -10, 2 ** 32, 1.3])
    assert.throws(() => compile('', { maxBytes }), RangeError)
  for (const budget of [NaN, -1, Infinity, 2 ** 31]) {
    assert.throws(() => compile('', { fuel: budget }), RangeError)
    assert.throws(() => compileC('', { budget }), RangeError)
  }
  assert.throws(() => compile([{}]), TypeError)
  assert.throws(() => compile('pub fn step(){ if true {for x,z in Lost {} } }'), /world name/)
  assert.equal(
    load('world Ridge[4,4,4] chunk 4 {air, V_clay} pub fn main()->int=Ridge.V_clay').call('main'),
    1,
  )
  assert.throws(() => new FrameReader({ spec: { nbytes: 0 } }, () => {}), RangeError)
})
test('hot edits preserve byte layout, shape, packet IDs and material identities', () => {
  const edits = [
    ['buffer sample:int[4]', 'buffer sample:byte[4]'],
    ['tensor left[4]', 'tensor left[2,2]'],
    ['packet Move[3] {v:int}', 'packet Move[4] {v:int}'],
    ['world West[8,8,8] chunk 4 {air,red,blue}', 'world West[8,8,8] chunk 4 {air,blue,red}'],
  ]
  for (const [src, change] of edits) {
    const live = new LiveModule(src)
    assert.throws(() => live.replace(change), /Incompatible/)
    assert.equal(live.source, src)
  }
})
test('output commands leave linked source files intact', () => {
  const dir = mkdtempSync(join(tmpdir(), 'veyra-output-'))
  try {
    const src = join(dir, 'a.vey'),
      text = 'pub fn main()->int=5'
    writeFileSync(src, text)
    for (const [i, link] of [linkSync, symlinkSync].entries()) {
      const dst = join(dir, 'a' + i + '.wasm')
      link(src, dst)
      assert.throws(() => safeOutput(dst, src))
      const r = spawnSync(process.execPath, [resolve('src/cli.mjs'), 'build', src, '-o', dst])
      assert.notEqual(r.status, 0)
      assert.equal(readFileSync(src, 'utf8'), text)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('CLI array layout budgets apply to checks, release and C output', () => {
  const text = 'buffer payload:byte[1025] pub fn main()->int=payload.len'
  function cli(args) {
    return spawnSync(process.execPath, ['src/cli.mjs', ...args, '--json'], {
      encoding: 'utf8',
      input: text,
    })
  }
  for (const size of ['0', '1KiB', '1024', '1.2MiB', '-2', '0.001GB']) {
    assert.equal(cli(['check', '-', '--max-bytes', size]).status, 1)
  }
  for (const size of ['1025', '1MiB']) {
    const outcome = cli(['run', '-', '--max-bytes', size])
    assert.equal(outcome.status, 0, outcome.stderr)
    assert.equal(JSON.parse(outcome.stdout).result, 1025)
  }
  const tmp = mkdtempSync(join(tmpdir(), 'compile-guard-'))
  try {
    for (const flags of [
      ['-o', join(tmp, 'out.wasm')],
      ['--c', '-o', join(tmp, 'out.c')],
    ]) {
      const outcome = cli(['build', '-', '--max-bytes', '1KiB', ...flags])
      assert.equal(outcome.status, 1)
      assert.match(JSON.parse(outcome.stderr).error, /Storage exceeds/)
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('user names never change the meaning of generated helpers or bypass local checks', () => {
  const text = `world Land[8,8,8] chunk 8 {air,rock}
    packet Move[3] {a:int}
    net Model[2] {2 softmax}
    tensor c[2]
    pub fn main()->int {
      Land[0,0,0]=Land.rock
      Model.predict()
      c[1]=Model.output[1]
      return Land.mesh(0)
    }`
  for (const debug of [false, true]) {
    const vm = load(text, { debug })
    if (debug) vm.inspector.watch({ coverage: true })
    assert.equal(vm.call('main'), 6)
    assert.equal(vm.arrays.c[1], 0.5)
    if (debug) assert.deepEqual([...new Set(vm.inspector.coverage().map(x => x.fn))], ['main'])
  }
  assert.throws(() => compile('tensor x[2] fn f(x:int){}', { file: '<net F>' }), /shadows/)
})
