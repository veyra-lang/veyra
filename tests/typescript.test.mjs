import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { transformKernels, checkSource } from '../packages/typescript/index.mjs'

async function execute(contents) {
  const output = await build({
    stdin: { contents, loader: 'ts', resolveDir: process.cwd() },
    bundle: true,
    format: 'esm',
    write: false,
    platform: 'node',
    target: 'es2022',
  })
  return import(
    'data:text/javascript;base64,' + Buffer.from(output.outputFiles[0].contents).toString('base64')
  )
}
function annotated(lines, n = 4) {
  return `// @veyra size=${n}
    export function drift(x:Float32Array,y:Float32Array): void {
      for(let i=0;i<x.length;++i){ ${lines} }
    }`
}

test('multiple TypeScript array writes copy back even with automatic semicolon insertion', async () => {
  for (const gap of [';', '\n', '\r\n', ' /* new\nline */ ', ' // next buffer\n', '\n // еж\n ']) {
    const src = annotated('x[i] += y[i]' + gap + 'y[i] += x[i]')
    const lowered = transformKernels(src)
    assert.equal(lowered.kernels.length, 1)
    assert.match(lowered.code, /y\.set\(/)
    const actual = await execute(lowered.code),
      original = await execute(src)
    // The wrong length and shared-memory cases must take the original TS path.
    for (const n of [4, 1, 7]) {
      const x = new Float32Array(n).fill(1),
        y = new Float32Array(n).fill(2)
      const u = x.slice(),
        v = y.slice()
      original.drift(u, v)
      actual.drift(x, y)
      assert.deepEqual(x, u)
      assert.deepEqual(y, v)
      assert.equal(y[0], 5)
    }
    const a = Float32Array.of(1, 2, 3, 4, 5),
      b = a.slice()
    original.drift(a.subarray(0, 4), a.subarray(1))
    actual.drift(b.subarray(0, 4), b.subarray(1))
    assert.deepEqual(b, a)
  }
})
test('multiline arithmetic still binds correctly and embedded writes are rejected', async () => {
  const text = annotated('x[i] = Math.max(\n x[i],\n y[i]) +\n y[i]\n y[i] = x[i] + 1')
  const { drift } = await execute(transformKernels(text).code)
  const x = new Float32Array(4).fill(1),
    y = new Float32Array(4).fill(2)
  drift(x, y)
  assert.equal(x[0], 4)
  assert.equal(y[0], 5)
  for (const rhs of ['y[i] = 4', '(y[i] = 1)', '1, y[i] = 2', 'x[i] y[i] += 1'])
    assert.throws(
      () => transformKernels(annotated('x[i] = ' + rhs), { strict: true }),
      /array|assignment/,
    )
})
test('function bodies share parameter scope and nested blocks can shadow parameters', async () => {
  for (const declaration of ['let', 'const']) {
    const bad = checkSource('export function f(x:number){' + declaration + ' x=3; return x}')
    assert.equal(bad.ok, false)
    assert.equal(bad.diagnostic.code, 2451)
  }
  const ok = checkSource('export function f(x:number):number { {let x=3; x+=5} return x }')
  assert.equal(ok.ok, true)
  const { f } = await execute(ok.code)
  assert.equal(f(7), 7)
})

test('unproven kernels keep the original TS, a reason and the behaviour of all writes', async () => {
  const unsupported = annotated('x[i] = Math.sin(y[i])\ny[i] += x[i]')
  const r = transformKernels(unsupported)
  assert.equal(r.code, unsupported)
  assert.equal(r.kernels.length, 0)
  assert.equal(r.skipped.length, 1)
  assert.equal(r.skipped[0].line, 2)
  assert.match(r.skipped[0].reason, /math/)
  const a = await execute(r.code)
  const x = new Float32Array(4),
    y = new Float32Array(4).fill(0.25)
  a.drift(x, y)
  assert.equal(y[0], Math.fround(0.25 + Math.fround(Math.sin(0.25))))
  const plain = unsupported.replace('// @veyra size=4', '')
  assert.deepEqual(transformKernels(plain), { code: plain, kernels: [], skipped: [] })
  const mixed = unsupported + '\n' + annotated('x[i] += y[i]').replace('drift', 'sum')
  const result = transformKernels(mixed)
  assert.equal(result.kernels.length, 1)
  assert.equal(result.skipped.length, 1)
  const both = await execute(result.code)
  assert.equal(typeof both.drift, 'function')
  assert.equal(typeof both.sum, 'function')
})
test('unmarked JS arithmetic retains double intermediates and never receives a Wasm import', async () => {
  const program = annotated('x[i] = (x[i] + 1) - x[i]').replace('// @veyra size=4', '')
  const prior = transformKernels(program)
  assert.equal(prior.code, program)
  const x = new Float32Array(4).fill(33554432)
  const { drift } = await execute(prior.code)
  drift(x, new Float32Array(4))
  assert.equal(x[0], 1)
})
