import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { load, compile, prepareCompute } from '../src/index.mjs'

test('dual target, generated WGSL and explicit CPU path with tail', async () => {
  for (const simd of [false, true]) {
    const v = load(read('examples/compute.vey', 'utf8'), { simd })
    const meta = v.manifest.compute[0]
    assert.equal(meta.kind, 'each')
    assert.deepEqual(meta.groups, [513, 1, 1])
    assert.match(meta.wgsl, /workgroup_size\(128\)/)
    const runner = await prepareCompute(v, 'advance', { backend: 'wasm' })
    assert.equal(runner.backend, 'wasm')
    await runner.repeat(100)
    assert.equal(v.arrays['star.y'][0], v.arrays['star.y'].at(-1))
    assert.ok(v.arrays['star.y'][0] > 0.7)
    await assert.rejects(runner.repeat(0))
    await assert.rejects(runner.run(NaN))
    runner.dispose()
    await assert.rejects(runner.run(1))
  }
})
test('matrix kernel layout, auto fallback and dependency checks', async () => {
  const v = load('tensor a[13,3] tensor b[3,17] tensor c[13,17] kernel fn mul(){matmul(a,b,c)}')
  v.arrays.a.fill(2)
  v.arrays.b.fill(0.25)
  const k = await prepareCompute(v, 'mul', { backend: 'auto' })
  await k.run()
  assert.deepEqual(v.manifest.compute[0].groups, [3, 2, 1])
  assert.ok(v.arrays.c.every(x => x === 1.5))
  k.dispose()
  const rejected = [
    'state x=0 kernel fn f(){x+=1}',
    'field a[16]{z:real} kernel fn f(){each p in a {p.z=a[0].z+1}}',
    'field a[16]{z:real} buffer b:real[14] kernel fn f(){each p in a {p.z=b[p.index]}}',
  ]
  for (const prog of rejected) assert.throws(() => compile(prog), SyntaxError)
  const v2 = load(rejected.at(-1).replace('kernel ', 'pub '))
  assert.throws(() => v2.call('f'), WebAssembly.RuntimeError)
})
