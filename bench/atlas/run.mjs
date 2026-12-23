import { execFileSync } from 'node:child_process'
import { readFileSync as read, writeFileSync as write, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { cpus, platform, arch, release } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { instantiate } from '../../src/index.mjs'
import { candidate, wasmCandidate, webSuite } from './wasm-run.mjs'
import { WASI } from 'node:wasi'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const folder = resolve('../../.tmp/atlas')
const file = key => folder + '/' + key
const quick = process.argv.includes('--quick')
const ms = quick ? 0.64 : 7,
  rounds = quick ? 5 : 21
const tasks = JSON.parse(read('generated/tasks.json'))
const fixtures = JSON.parse(read('generated/fixtures.json'))
const tools = JSON.parse(read(file('tools.json')))
const suffix = process.platform === 'darwin' ? '.dylib' : '.so'
function median(a) {
  const values = [...a].sort((a, b) => a - b),
    mid = values.length >> 1
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2
}
const languages = ['veyra', 'rust', 'cpp', 'go']
const modules = languages.map(key => read(file(key + '.wasm')))
const wasi = new WASI({ version: 'preview1', args: [], env: {}, preopens: {} })
const candidates = [candidate('Veyra', instantiate(modules[0]))]
for (const [i, name] of ['Rust', 'C++', 'Go'].entries()) {
  const m = new WebAssembly.Module(modules[i + 1]),
    go = name === 'Go'
  const instance = new WebAssembly.Instance(m, go ? wasi.getImportObject() : {})
  if (go) wasi.initialize(instance)
  candidates.push(wasmCandidate(name, instance.exports))
}
candidates.push(
  candidate('TypeScript', await import(pathToFileURL(resolve('generated/suite.ts')).href)),
)
function run(exe, args, input) {
  const output = execFileSync(exe, args.map(String), {
    input,
    encoding: 'utf8',
    maxBuffer: 8 << 20,
  })
  return output
    .trim()
    .split('\n')
    .map(l => {
      const [i, key, batch, ...samples] = l.split('\t')
      return { i: Number(i), key, batch: Number(batch), samples: samples.map(Number) }
    })
}
console.log('WebAssembly and TypeScript', rounds, 'rounds ×', ms, 'ms')
const web = webSuite(tasks, fixtures, candidates, rounds, ms, i => {
  if (i % 5 === 0) console.log('Round', i)
})
const raw = read(file('data.bin'))
console.log('Native')
const native = run(
  file('nativebench'),
  [rounds, ms, ...languages.slice(0, 3).map(k => file(k + suffix))],
  raw,
)
native.push(...run(file('gobench'), [rounds, ms], raw))
console.log('CPython')
const python = run(process.env.PYTHON || 'python3', ['-B', 'python_time.py', rounds, ms])
function summarize(entries) {
  let state = 421,
    seed = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  const map = {}
  for (const r of entries) {
    assert.equal(r.samples.length, rounds)
    assert.ok(r.samples.every(x => Number.isFinite(x) && x > 0))
    assert.ok(!map[r.key])
    const raw = r.samples.map(n => +n.toFixed(3)),
      sort = [...raw].sort((a, b) => a - b)
    map[r.key] = {
      median: median(raw),
      lo: sort[Math.floor(0.05 * rounds)],
      hi: sort[Math.floor(0.95 * rounds)],
      batch: r.batch,
      raw,
    }
  }
  const { Rust: rust, Veyra: v } = map
  const boots = []
  for (let j = 0; j < 800; j++) {
    const indices = Array.from({ length: rounds }, () => Math.floor(seed() * rounds))
    boots.push(median(indices.map(i => rust.raw[i])) / median(indices.map(i => v.raw[i])))
  }
  boots.sort((a, b) => a - b)
  return { results: map, ratio: rust.median / v.median, ci: [boots[20], boots[779]] }
}
const results = tasks.map(({ code, ...m }, i) => {
  const w = summarize([...web.filter(r => r.i === i), python[i]]),
    n = summarize(native.filter(r => r.i === i))
  assert.equal(Object.keys(w.results).length, 6)
  assert.equal(Object.keys(n.results).length, 4)
  return { ...m, web: w, native: n }
})
const info = {
  when: new Date().toISOString(),
  cpu: cpus()[0]?.model,
  os: [platform(), arch(), release()].join(' '),
  rounds,
  ms,
  unit: 'ns',
  order: {
    task: '(47*position + 17*round) % 120',
    first: '(task + round) % group.length',
    groups: [
      ['Veyra', 'Rust', 'C++', 'Go', 'TypeScript'],
      ['Veyra', 'Rust', 'C++'],
    ],
    separate: ['CPython', 'native Go'],
  },
  seeds: fixtures.map(f => f.seed),
  timedSeed: fixtures.at(-1).seed,
  ...tools,
  wasmBytes: Object.fromEntries(languages.map((key, i) => [key, modules[i].length])),
  rows: results,
}
write(quick ? file('quick.json') : '../../results/atlas.json', JSON.stringify(info, null, 2) + '\n')
for (const mode of ['web', 'native']) {
  const rows = results.map(r => [r.id, r[mode].ratio, r[mode].ci]).sort((a, b) => a[1] - b[1])
  console.log(
    mode,
    rows.length,
    'Median ratio',
    median(rows.map(r => r[1])).toFixed(3),
    'Faster by median',
    rows.filter(r => r[1] > 1).length,
    'Clear wins',
    rows.filter(r => r[2][0] > 1).length,
    'Clear losses',
    rows.filter(r => r[2][1] < 1).length,
  )
  console.log(
    rows
      .slice(0, 10)
      .map(([k, x]) => k + ' ' + x.toFixed(2))
      .join(', '),
  )
  console.log(
    rows
      .slice(-5)
      .map(([k, x]) => k + ' ' + x.toFixed(2))
      .join(', '),
  )
}
