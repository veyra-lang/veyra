import { samples } from '../web/site/examples.mjs'
import { compile, instantiate } from '../src/index.mjs'
import { mkdirSync, writeFileSync as write } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import assert from 'node:assert/strict'
const dir = resolve('.tmp/examples')
mkdirSync(dir, { recursive: true })
const run = (exe, args, opts = {}) =>
  execFileSync(exe, args, { cwd: dir, encoding: 'utf8', ...opts }).trim()
for (const ex of samples) {
  for (const [key, file] of [
    ['Veyra', 'main.vey'],
    ['Rust', 'main.rs'],
    ['C++', 'main.cpp'],
    ['Go', 'main.go'],
    ['TypeScript', 'main.ts'],
    ['Python', 'main.py'],
  ])
    write(dir + '/' + file, ex[key])
  const wasm = instantiate(compile(ex.Veyra)).call('main')
  run(process.env.RUSTC || homedir() + '/.cargo/bin/rustc', [
    '--edition=2021',
    '-O',
    'main.rs',
    '-o',
    'runrs',
  ])
  run('c++', ['-std=c++17', '-O3', 'main.cpp', '-o', 'runcpp'])
  const results = [
    wasm,
    run('./runrs', []),
    run('./runcpp', []),
    run(process.env.GO || 'go', ['run', 'main.go'], {
      env: {
        ...process.env,
        GOCACHE: resolve('.tmp/go-cache'),
        GOPATH: resolve('.tmp/gopath'),
        GOTOOLCHAIN: 'local',
      },
    }),
    run(process.execPath, ['main.ts']),
    run('python3', ['main.py']),
  ]
  console.log(ex.id, results)
  for (const n of results) assert.equal(Number(n), ex.result)
}
