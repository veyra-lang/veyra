import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from '../src/index.mjs'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const base = resolve('bench/prebuilt')
mkdirSync(base, { recursive: true })
mkdirSync('.tmp', { recursive: true })
const rust =
  process.env.RUSTC ||
  (existsSync(homedir() + '/.cargo/bin/rustc') ? homedir() + '/.cargo/bin/rustc' : 'rustc')
const zig = process.env.ZIG || 'zig'
const go = process.env.GO || 'go'
const picks = process.argv.slice(2)
function build(key, cmd, version, args, env = {}) {
  if (picks.length && !picks.includes(key)) return
  const options = { env: { ...process.env, ...env } }
  const tool = execFileSync(cmd, version, options).toString().trim()
  console.log(key, tool)
  execFileSync(cmd, args, { ...options, stdio: 'inherit' })
  const size = readFileSync('bench/prebuilt/' + key + '.wasm').length
  writeFileSync(base + '/' + key + '.json', JSON.stringify({ tool, args, size }, null, 2) + '\n')
}
const v = readFileSync('bench/kernels.vey', 'utf8')
for (const simd of [true, false])
  writeFileSync(base + '/veyra' + (simd ? '' : '-scalar') + '.wasm', compile(v, { simd }).bytes)
build(
  'rust',
  rust,
  ['--version'],
  [
    '--edition=2021',
    '--crate-type=cdylib',
    '--target',
    'wasm32-unknown-unknown',
    '-Copt-level=3',
    '-Clto=fat',
    '-Ccodegen-units=1',
    '-Ctarget-feature=+simd128',
    '-Cpanic=abort',
    '-Cstrip=symbols',
    'bench/kernels.rs',
    '-o',
    'bench/prebuilt/rust.wasm',
  ],
)
build(
  'go',
  go,
  ['version'],
  [
    'build',
    '-trimpath',
    '-buildmode=c-shared',
    '-ldflags=-s -w',
    '-o',
    'bench/prebuilt/go.wasm',
    'bench/kernels.go',
  ],
  {
    GOARCH: 'wasm',
    GOOS: 'wasip1',
    CGO_ENABLED: '0',
    GOCACHE: resolve('.tmp/go-cache'),
    GOPATH: resolve('.tmp/gopath'),
    GOTOOLCHAIN: 'local',
  },
)
build(
  'cpp',
  zig,
  ['version'],
  [
    'c++',
    '-target',
    'wasm32-freestanding',
    '-std=c++17',
    '-msimd128',
    '-O3',
    '-ffp-contract=off',
    '-flto',
    '-fno-exceptions',
    '-fno-rtti',
    '-nostdlib',
    '-Wl,--no-entry',
    '-Wl,--export-memory',
    '-Wl,--strip-all',
    ...['ptr', 'scan', 'packed', 'move_bodies', 'route'].map(n => '-Wl,--export=' + n),
    'bench/kernels.cpp',
    '-o',
    'bench/prebuilt/cpp.wasm',
  ],
  {
    ZIG_GLOBAL_CACHE_DIR: resolve('.tmp/zig-cache'),
    ZIG_LOCAL_CACHE_DIR: resolve('.tmp/zig-local'),
  },
)
