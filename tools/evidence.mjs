import { readFileSync as read, writeFileSync as write, existsSync } from 'node:fs'
import { cpus, platform, arch } from 'node:os'
import assert from 'node:assert/strict'
import { compile, instantiate, version } from '../src/index.mjs'
import { catalog } from '../gallery/catalog.mjs'
import { workload, cases } from './lib/demo-work.mjs'
import { studies } from '../gallery/studies.mjs'
const text = p => read(p, 'utf8')
function build(meta) {
  const paths =
    meta.id === 'play'
      ? ['profile', 'flight', 'bridge', 'bot'].map(k => 'game/' + k + '.vey')
      : ['gallery/' + meta.id + '/sim.vey']
  const inputs = paths.map(name => ({ name: name.split('/').at(-1), source: text(name) }))
  if (meta.id !== 'play') inputs[0].name = meta.id + '.vey'
  function program(options) {
    const artifact = compile(inputs, options),
      vm = instantiate(artifact),
      run = workload(meta.id, vm)
    const memory = vm.exports.memory ? new Uint8Array(vm.exports.memory.buffer) : new Uint8Array()
    const initial = memory.slice()
    const globals = artifact.manifest.globals.map(s => vm.exports[s.name])
    const values = globals.map(k => k.value)
    function reset() {
      memory.set(initial)
      globals.forEach((v, j) => (v.value = values[j]))
    }
    return { artifact, vm, run, memory, reset, globals, times: [] }
  }
  const main = program({}),
    baseline = program({ simd: false, optimize: false })
  function check() {
    const a = main.run(),
      b = baseline.run()
    assert.ok(Object.is(a, b) && Number.isFinite(a), meta.id + ' result ' + a + ' / ' + b)
    assert.ok(
      Buffer.from(main.memory.buffer).equals(Buffer.from(baseline.memory.buffer)),
      meta.id + ' memory',
    )
    assert.deepEqual(
      main.globals.map(v => v.value),
      baseline.globals.map(v => v.value),
    )
    return a
  }
  const value = check()
  function measure(program, n) {
    program.reset()
    let last
    const start = performance.now()
    for (let i = 0; i < n; i++) last = program.run()
    const time = ((performance.now() - start) * 1000) / n
    assert.ok(Number.isFinite(last))
    return time
  }
  for (let i = 0; i < 5; i++) {
    measure(main, 1)
    measure(baseline, 1)
  }
  let n = 1
  while (measure(main, n) * n < 1300 && n < 8192) n *= 2
  for (let i = 0; i < 3; i++) {
    measure(main, n)
    measure(baseline, n)
  }
  for (let j = 0; j < 15; j++) {
    for (const candidate of j % 2 ? [main, baseline] : [baseline, main])
      candidate.times.push(+measure(candidate, n).toFixed(4))
  }
  // Check the state left behind by the final timed batch, before any reset.
  assert.ok(
    Buffer.from(main.memory.buffer).equals(Buffer.from(baseline.memory.buffer)),
    meta.id + ' batch memory',
  )
  assert.deepEqual(
    main.globals.map(v => v.value),
    baseline.globals.map(v => v.value),
  )
  check()
  const median = values => values.slice().sort((a, b) => a - b)[7]
  const optimized = median(main.times),
    scalar = median(baseline.times)
  const { manifest, bytes } = main.artifact
  const lines = inputs.reduce(
    (sum, f) =>
      sum + f.source.split('\n').filter(l => l.trim() && !l.trim().startsWith('//')).length,
    0,
  )
  const [work, unit] = cases[meta.id]
  const [entry, design, alternative, experiment, limit] = studies[meta.id]
  const panel = [
    [entry, design],
    [
      'On this machine',
      work +
        '. Median ' +
        optimized.toLocaleString('en-US') +
        ' µs on ' +
        cpus()[0].model +
        ' in Node. The same source without the optimiser or SIMD took ' +
        scalar.toLocaleString('en-US') +
        ' µs. Rendering and I/O are excluded.',
    ],
    [
      'Storage',
      manifest.footprint.payload.toLocaleString('en-US') +
        ' bytes of declared arrays in ' +
        manifest.footprint.pages +
        ' fixed Wasm pages. The renderer, JavaScript and browser are separate.',
    ],
    ['Alternative', alternative],
    ['Try it', experiment],
    ['Limit', limit],
  ]
  console.log(meta.id, optimized, scalar, 'µs ×', n, value)
  return {
    paths,
    lines,
    bytes: bytes.length,
    memory: manifest.memory,
    footprint: manifest.footprint,
    work,
    value,
    unit,
    batch: n,
    optimized,
    scalar,
    samples: main.times,
    scalarSamples: baseline.times,
    panel,
  }
}
const result = {
  _meta: {
    when: new Date().toISOString(),
    cpu: cpus()[0].model,
    node: process.version,
    platform: platform() + ' ' + arch(),
    version,
    rounds: 15,
    unit: 'µs',
  },
}
for (const meta of catalog) result[meta.id] = build(meta)
write('results/proof.json', JSON.stringify(result, null, 2) + '\n')
