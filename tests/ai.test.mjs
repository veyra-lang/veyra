import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { compile, load, saveWeights, loadWeights } from '../src/index.mjs'

const close = (a, b, eps = 1e-5) =>
  assert.ok(Math.abs(a - b) < eps, `${a} differs from ${b} by more than ${eps}`)
const sample = name => read('examples/' + name + '.vey', 'utf8')

test('matrix extent and bounds checks are per axis; a column cannot alias the next row', () => {
  const v = load(
    'const D=2 tensor a[D,3] pub fn put(i:int,j:int){ a[i,j]=4.0 } pub fn size()->int=a.rows*a.cols',
  )
  assert.equal(v.call('size'), 6)
  v.call('put', 1, 1)
  assert.equal(v.arrays.a[4], 4)
  for (const [i, j] of [
    [0, 3],
    [1, -1],
    [2, 0],
    [-1, 0],
    [0, 2147483647],
  ])
    assert.throws(() => v.call('put', i, j), WebAssembly.RuntimeError)
  for (const code of [
    'tensor x[2,3] tensor y[4,2] tensor dst[2,2] fn f() {matmul(x,y,dst)}',
    'tensor x[3] tensor y[2] fn f()->real=dot(x,y)',
    'tensor x[2,2] fn f(){matmul(x,x,x)}',
    'tensor x[2,2] fn f(){x[1,2]=3.0}',
    'tensor q[3,8] tensor k[4,8] tensor v[4,4] tensor o[3,4] fn f(){causal(q,k,v,o)}',
    'net P[4] { 3 softmax 2 linear }',
    'net P[4] { 0 tanh }',
    'net P[4] { 8 invalid }',
  ])
    assert.throws(() => compile(code), SyntaxError)
})
test('dot SIMD, offsets, unaligned rows and remainders agree bit for bit', () => {
  for (const n of [1, 2, 3, 4, 5, 7, 8, 13, 16, 63, 512]) {
    const src = `buffer x:real[${n + 3}] buffer y:real[${n + 7}] pub fn product(i:int)->real=dot(x,i,y,5,${n})`
    const a = load(src),
      b = load(src, { simd: false })
    for (const vm of [a, b]) {
      for (let i = 0; i < vm.arrays.x.length; i++) vm.arrays.x[i] = Math.sin(i)
      for (let i = 0; i < vm.arrays.y.length; i++) vm.arrays.y[i] = Math.cos(i)
      assert.throws(() => vm.call('product', -1), WebAssembly.RuntimeError)
      assert.throws(() => vm.call('product', 4), WebAssembly.RuntimeError)
    }
    for (const i of [0, 1, 2, 3]) {
      const expected = Array.from(
        { length: n },
        (_, k) => a.arrays.x[i + k] * a.arrays.y[5 + k],
      ).reduce((a, b) => a + b)
      assert.equal(a.call('product', i), b.call('product', i))
      close(a.call('product', i), expected, 2e-4)
    }
  }
})
test('matmul, affine, classification, cosine, stable softmax and zero normalization', () => {
  assert.equal(load(sample('classifier')).call('main'), 1)
  const v = load(`tensor a[2,3] tensor b[3,2] tensor c[2,2] tensor x[4] tensor y[4]
    pub fn main()->real{ matmul(a,b,c) normalize(x) return cosine(x,y) }
    pub fn probs(){softmax(c)}`)
  v.arrays.a.set([1, 2, 3, 4, 5, 6])
  v.arrays.b.set([1, 2, 3, 4, 5, 6])
  assert.equal(v.call('main'), 0)
  assert.deepEqual([...v.arrays.c], [22, 28, 49, 64])
  v.arrays.x.set([3, 4])
  v.arrays.y.set([4, 3])
  close(v.call('main'), 0.96)
  v.arrays.c.set([1000, 1001, -2000, -1999])
  v.call('probs')
  for (const [i, n] of v.arrays.c.entries())
    close(n, i % 2 ? Math.E / (1 + Math.E) : 1 / (1 + Math.E))
})
test('online attention vs materialized double-precision reference, including future information isolation', () => {
  for (const causal of [false, true]) {
    const op = causal ? 'causal' : 'attention',
      q = 9,
      k = causal ? 9 : 13,
      d = 7,
      h = 5
    const vm = load(`tensor q[${q},${d}] tensor k[${k},${d}] tensor v[${k},${h}] tensor o[${q},${h}]
      pub fn go(){${op}(q,k,v,o)}`)
    const a = vm.arrays
    for (const [j, key] of ['q', 'k', 'v'].entries())
      for (let i = 0; i < a[key].length; i++) a[key][i] = Math.sin(i * 3.17 + j * 0.8) * 4
    vm.call('go')
    for (let i = 0; i < q; i++) {
      const terms = Array.from({ length: causal ? i + 1 : k }, (_, j) => {
        let dot = 0
        for (let l = 0; l < d; l++) dot += a.q[i * d + l] * a.k[j * d + l]
        return Math.exp(dot / Math.sqrt(d))
      })
      const sum = terms.reduce((x, y) => x + y)
      for (let l = 0; l < h; l++) {
        const ref = terms.reduce((s, t, j) => s + t * a.v[j * h + l], 0) / sum
        close(a.o[i * h + l], ref, 2e-5)
      }
    }
    if (causal) {
      const old = a.o.slice(0, -h)
      a.v.fill(9999, -h)
      vm.call('go')
      assert.deepEqual(a.o.slice(0, -h), old)
    }
  }
})
test('network gradients via central differences, including softmax cross-entropy', () => {
  for (const [activation, last] of [
    ['tanh', 'linear'],
    ['sigmoid', 'tanh'],
    ['relu', 'softmax'],
  ]) {
    const vm = load(`net Net[3] { 4 ${activation} 2 ${last} }`)
    const a = vm.arrays
    vm.call('Net_seed', 16)
    a.Net_input.set([0.17, -0.41, 0.63])
    a.Net_target.set([1, 0])
    vm.call('Net_predict')
    vm.call('Net_backward')
    for (const [params, grad] of [
      [a.Net_weights, a.Net_grad],
      [a.Net_bias, a.Net_gradBias],
    ])
      for (let i = 0; i < params.length; i++) {
        const x = params[i],
          eps = 0.002
        const loss = d => {
          params[i] = x + d
          vm.call('Net_predict')
          return vm.call('Net_loss')
        }
        const fd = (loss(eps) - loss(-eps)) / (2 * eps)
        params[i] = x
        close(grad[i], fd, 0.00016)
      }
  }
})
test('XOR learns and 8-bit prediction stays within tolerance', () => {
  const vm = load(sample('xor'))
  const error = vm.call('main')
  assert.ok(error < 0.08)
  assert.equal(error, load(sample('xor'), { simd: false }).call('main'))
})
test('portable weights, packed signs and padding, malformed files cannot partially mutate a network', () => {
  const src = 'net A[11] { 13 tanh 5 sigmoid }'
  const a = load(src),
    b = load(src)
  a.call('A_seed', 525)
  const input = Array.from({ length: 11 }, (_, i) => Math.sin(i))
  for (const v of [a, b]) v.arrays.A_input.set(input)
  const full = saveWeights(a, 'A'),
    small = saveWeights(a, 'A', 'int8')
  assert.ok(small.length < full.length * 0.5)
  a.call('A_predict')
  assert.equal(loadWeights(b, 'A', full), 'f32')
  b.call('A_predict')
  assert.deepEqual(a.arrays.A_output, b.arrays.A_output)
  assert.equal(loadWeights(b, 'A', small), 'int8')
  b.call('A_predict8')
  for (const [i, p] of b.arrays.A_output.entries()) close(p, a.arrays.A_output[i], 0.01)
  const corrupt = full.slice()
  new DataView(corrupt.buffer).setFloat32(corrupt.length - 4, NaN, true)
  const before = saveWeights(b, 'A')
  for (const bad of [full.slice(1), new Uint8Array(0), corrupt])
    assert.throws(() => loadWeights(b, 'A', bad))
  assert.deepEqual(saveWeights(b, 'A'), before)
  assert.throws(() => loadWeights(load(src.replace('sigmoid', 'linear')), 'A', full))
})

test('cosine and normalization use finite double intermediates over the f32 domain', () => {
  const text = `tensor a[2] tensor b[2]
    pub fn similar()->real=cosine(a,b)
    pub fn unit(){normalize(a)}`
  for (const opts of [{}, { debug: true }, { simd: false }]) {
    const vm = load(text, opts)
    for (const scale of [2 ** -149, 1e-25, 1, 1e20, 1e37]) {
      vm.arrays.a.set([3 * scale, 4 * scale])
      vm.arrays.b.set([-3 * scale, -4 * scale])
      close(vm.call('similar'), -1)
      vm.call('unit')
      close(vm.arrays.a[0], 0.6)
      close(vm.arrays.a[1], 0.8)
      close(vm.call('similar'), -1)
    }
  }
})

test('cross-entropy uses logits and checks the target before touching gradients', () => {
  const vm = load('net N[1] { 2 softmax }'),
    a = vm.arrays
  for (const magnitude of [100, 1000, 1e20]) {
    a.N_bias.set([magnitude, -magnitude])
    a.N_target.set([0, 1])
    vm.call('N_predict')
    assert.equal(vm.call('N_loss'), Math.fround(2 * magnitude))
    vm.call('N_backward')
    assert.deepEqual([...a.N_gradBias], [1, -1])
    a.N_target.set([0.75, 0.25])
    assert.equal(vm.call('N_loss'), Math.fround(0.5 * magnitude))
    vm.call('N_backward')
    assert.deepEqual([...a.N_gradBias], [0.25, -0.25])
    for (const bad of [
      [0, 0],
      [1, 1],
      [-1, 2],
      [NaN, 1],
      [Infinity, 0],
    ]) {
      a.N_target.set(bad)
      for (const op of ['N_loss', 'N_backward', 'N_train'])
        assert.throws(
          () => vm.call(op, ...(op === 'N_train' ? [0.1] : [])),
          WebAssembly.RuntimeError,
        )
      assert.deepEqual([...a.N_gradBias], [0.25, -0.25])
    }
    a.N_bias.set([magnitude, magnitude])
    a.N_target.set([1, 0])
    vm.call('N_predict')
    close(vm.call('N_loss'), Math.log(2))
  }
})
