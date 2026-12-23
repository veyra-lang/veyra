import { readFileSync as read, writeFileSync as write, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { compile, version } from '../../src/index.mjs'
import { compileC } from '../../src/native.mjs'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const tmp = resolve('../../.tmp/atlas')
mkdirSync(tmp, { recursive: true })
const rust =
  process.env.RUSTC ||
  (existsSync(homedir() + '/.cargo/bin/rustc') ? homedir() + '/.cargo/bin/rustc' : 'rustc')
const zig = process.env.ZIG || 'zig',
  go = process.env.GO || 'go',
  cc = process.env.CC || 'cc',
  cxx = process.env.CXX || 'c++'
const python = process.env.PYTHON || 'python3'
const goenv = {
  GOCACHE: resolve('../../.tmp/go-cache'),
  GOPATH: resolve('../../.tmp/gopath'),
  GOTOOLCHAIN: 'local',
  CGO_ENABLED: '0',
}
const shell = (exe, args, env = {}) =>
  execFileSync(exe, args, {
    encoding: 'utf8',
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
const suffix = process.platform === 'darwin' ? '.dylib' : '.so'
const common = [
  '-O3',
  '-ffp-contract=off',
  '-fno-math-errno',
  '-fPIC',
  process.arch === 'arm64' ? '-mcpu=native' : '-march=native',
]
const ld = [process.platform === 'darwin' ? '-dynamiclib' : '-shared']
const rustflags = [
  '--edition=2021',
  '-Copt-level=3',
  '-Ccodegen-units=1',
  '-Clto=fat',
  '-Cpanic=abort',
  '-Cstrip=symbols',
  '--crate-type=cdylib',
]
console.log(shell(python, ['-B', 'generate.py']))
const info = JSON.parse(read('generated/tasks.json'))
const fixtures = JSON.parse(read('generated/fixtures.json'))
const controls = Buffer.concat(
  fixtures.flatMap(f => [
    Buffer.from(f.a),
    Buffer.from(f.b),
    Buffer.from(new Float64Array(f.results).buffer),
  ]),
)
write(tmp + '/data.bin', controls)
const src = read('generated/suite.vey', 'utf8')
function buildVeyra() {
  const wasm = compile(src)
  const native = compileC(src, { library: true })
  const glue = `
static vy_state* state;
void* ptr(int index) {
  if(!state)state=vy_new();
  char key[2]={"abrtxyzw"[index],0};
  return vy_buffer(state,key,NULL);
}
${info.map((v, i) => `${v.kind === 'double' ? 'double' : 'int32_t'} task${i}(void){${v.kind === 'double' ? 'double' : 'int32_t'} x;if(vy_call_task${i}(state,&x))abort();return x;}`).join('\n')}
`
  write(tmp + '/veyra.wasm', wasm.bytes)
  write(tmp + '/native.c', native.code + glue)
  shell(cc, [...common, ...ld, '-std=c11', tmp + '/native.c', '-o', tmp + '/veyra' + suffix, '-lm'])
}
buildVeyra()
if (!process.argv.includes('--veyra-only')) {
  console.log('Building Rust')
  shell(rust, [
    ...rustflags,
    '--target',
    'wasm32-unknown-unknown',
    '-Ctarget-feature=+simd128',
    'generated/suite.rs',
    '-o',
    tmp + '/rust.wasm',
  ])
  shell(rust, [
    ...rustflags,
    '-Ctarget-cpu=native',
    'generated/suite.rs',
    '-o',
    tmp + '/rust' + suffix,
  ])
  console.log('Building C++')
  shell(
    zig,
    [
      'c++',
      '-target',
      'wasm32-freestanding',
      '-std=c++17',
      '-msimd128',
      '-O3',
      '-flto',
      '-ffp-contract=off',
      '-fno-exceptions',
      '-fno-rtti',
      '-nostdlib',
      '-Wl,--no-entry',
      '-Wl,--export-memory',
      '-Wl,--strip-all',
      '-Wl,--export=ptr',
      ...info.map((v, i) => '-Wl,--export=task' + i),
      'generated/suite.cpp',
      '-o',
      tmp + '/cpp.wasm',
    ],
    {
      ZIG_GLOBAL_CACHE_DIR: resolve('../../.tmp/zig-cache'),
      ZIG_LOCAL_CACHE_DIR: resolve('../../.tmp/zig-local'),
    },
  )
  shell(cxx, [...common, ...ld, '-std=c++17', 'generated/suite.cpp', '-o', tmp + '/cpp' + suffix])
  console.log('Building Go')
  shell(
    go,
    [
      'build',
      '-buildmode=c-shared',
      '-trimpath',
      '-ldflags=-s -w',
      '-o',
      tmp + '/go.wasm',
      'generated/suite.go',
    ],
    { ...goenv, GOOS: 'wasip1', GOARCH: 'wasm' },
  )
  const lib = read('generated/suite.go', 'utf8')
    .replace('func main(){}', '')
    .replaceAll(/\/\/go:wasmexport[^\n]+/g, '')
  const runnerGo = read('native-go.txt', 'utf8')
    .replace('__SUITE__', lib.slice(lib.indexOf('func absI')))
    .replace('__TYPES__', info.map(v => v.kind === 'double').join(','))
    .replace(
      '__CALLS__',
      info.map((v, i) => `func()float64{return float64(task${i}())}`).join(',\n'),
    )
  write(tmp + '/native.go', runnerGo)
  shell(
    go,
    ['build', '-trimpath', '-ldflags=-s -w', '-o', tmp + '/gobench', tmp + '/native.go'],
    goenv,
  )
}
const runner = read('native-run.c', 'utf8').replace(
  '__TYPES__',
  info.map(v => +(v.kind === 'double')).join(','),
)
write(tmp + '/runner.c', runner)
shell(cc, ['-O3', '-std=c11', tmp + '/runner.c', '-o', tmp + '/nativebench', '-lm', '-ldl'])
const tools = {
  veyra: version,
  rust: shell(rust, ['--version']).trim(),
  zig: shell(zig, ['version']).trim(),
  cc: shell(cc, ['--version']).split('\n')[0],
  go: shell(go, ['version'], goenv).trim(),
  python: shell(python, ['--version']).trim(),
  node: process.version,
  v8: process.versions.v8,
}
write(tmp + '/tools.json', JSON.stringify({ tools, common, rustflags }, null, 2))
console.log(tools)
