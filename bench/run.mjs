import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { cpus, platform, arch, release } from 'node:os'
import { fileURLToPath } from 'node:url'
import { compile, version } from '../src/index.mjs'
import {
  fixtures,
  oracle,
  wasmCandidate,
  veyraCandidate,
  prepare,
  runCases,
  summarize,
} from './suite.mjs'
import { kernels } from './kernels.ts'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const has = arg => process.argv.includes('--' + arg)
const quick = has('quick'),
  rounds = quick ? 7 : 25,
  ms = quick ? 9 : 35
const source = readFileSync('bench/kernels.vey', 'utf8')
const data = fixtures(),
  expected = oracle(data)
const versions = { veyra: version, node: process.version, v8: process.versions.v8 }
const candidates = [
  veyraCandidate(compile(source)),
  veyraCandidate(compile(source, { simd: false }), 'Veyra scalar'),
]
for (const [id, key] of [
  ['rust', 'Rust'],
  ['cpp', 'C++'],
  ['go', 'Go'],
]) {
  const file = 'bench/prebuilt/' + id
  if (!existsSync(file + '.wasm') && has('partial')) {
    console.warn('Пропущен ' + key)
    continue
  }
  versions[id] = JSON.parse(readFileSync(file + '.json', 'utf8')).tool
  const module = new WebAssembly.Module(readFileSync(file + '.wasm'))
  let instance
  if (id === 'go') {
    const { WASI } = await import('node:wasi')
    const wasi = new WASI({ version: 'preview1', args: [], env: {}, preopens: {} })
    instance = new WebAssembly.Instance(module, wasi.getImportObject())
    wasi.initialize(instance)
  } else instance = new WebAssembly.Instance(module)
  candidates.push(wasmCandidate(key, instance.exports))
}
candidates.push({ key: 'TypeScript', ...kernels() })
const cases = prepare(candidates, data, expected)
console.log(
  'Совпали все байты. Видно объектов',
  expected.count,
  'Стоимость пути',
  expected.row.at(-1),
)
const results = runCases(cases, { rounds, ms })
// Re-run the oracle after warm-up and all timed rounds.
prepare(candidates, data, expected)
if (!has('no-python')) {
  mkdirSync('.tmp', { recursive: true })
  const dir = mkdtempSync('.tmp/data-')
  try {
    for (const [key, value] of Object.entries({ ...data, ...expected }))
      if (ArrayBuffer.isView(value)) writeFileSync(dir + '/' + key, value)
    const py = JSON.parse(
      execFileSync(
        process.env.PYTHON || 'python3',
        ['bench/kernels.py', dir, String(rounds), String(ms)],
        { encoding: 'utf8' },
      ),
    )
    Object.assign(versions, py.versions)
    results.push(...py.rows.map(row => ({ ...row, ...summarize(row.samples) })))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
const report = {
  created: new Date().toISOString(),
  cpu: cpus()[0]?.model,
  os: platform() + ' ' + arch() + ' ' + release(),
  versions,
  rounds,
  targetMs: ms,
  unit: 'µs',
  seed: 20261223,
  oracle: { visible: expected.count, route: expected.row.at(-1) },
  results,
}
console.table(
  results.map(r => {
    const baseline = results.find(
      v =>
        v.key === 'Veyra' &&
        v.task === r.task &&
        (v.layout === r.layout || (v.layout === 'packed' && r.layout === 'manual')),
    )
    return {
      language: r.key,
      task: r.task,
      layout: r.layout,
      median: +r.median.toFixed(3),
      p05: +r.p05.toFixed(3),
      p95: +r.p95.toFixed(3),
      ratio: baseline ? +(r.median / baseline.median).toFixed(3) : null,
    }
  }),
)
mkdirSync('results', { recursive: true })
const name = quick ? 'quick' : has('partial') || has('no-python') ? 'partial' : 'measurements'
writeFileSync('results/' + name + '.json', JSON.stringify(report, null, 2) + '\n')
