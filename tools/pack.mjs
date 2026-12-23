import { execFileSync } from 'node:child_process'
import {
  readFileSync as read,
  writeFileSync as write,
  copyFileSync as copy,
  readdirSync as ls,
  mkdirSync as mkdir,
  lstatSync,
  chmodSync,
  mkdtempSync,
} from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { configs, manifest } from './npm/manifests.mjs'
import { compile } from '../src/index.mjs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const cmd = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const readme = 'README.md',
  base = resolve('dist/npm')
mkdir(base, { recursive: true })
mkdir('.tmp', { recursive: true })
const staging = mkdtempSync(resolve('.tmp/pack-'))
const reports = [],
  archives = []
function allowed(name) {
  return (
    /^[a-zA-Z0-9._/-]+$/.test(name) &&
    !name.split('/').some(k => k.startsWith('.')) &&
    (/\.(?:mjs|mts|vey|wasm)$/.test(name) || [readme, 'LICENSE', 'package.json'].includes(name))
  )
}
const ts = read('packages/typescript/compiler.vey', 'utf8')
assert.ok(
  Buffer.from(
    compile(ts, { file: 'packages/typescript/compiler.vey', fuel: 12000000 }).bytes,
  ).equals(read('packages/typescript/compiler.wasm')),
  'Run npm run build:bindings first',
)
for (const cfg of configs) {
  const dir = join(staging, cfg.id),
    src = resolve(cfg.source ?? 'packages/' + cfg.id),
    pkg = manifest(cfg)
  const expected = new Set(['package.json'])
  mkdir(dir)
  write(join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  function add(name) {
    if (name === 'examples/*.vey')
      return ls('examples')
        .filter(x => x.endsWith('.vey'))
        .forEach(f => add('examples/' + f))
    const path = name === 'LICENSE' ? resolve(name) : join(src, name)
    const generated = cfg.generate?.[name]
    if (!generated) {
      const stat = lstatSync(path)
      if (stat.isDirectory())
        return ls(path)
          .sort()
          .forEach(fn => add(name + '/' + fn))
      if (!stat.isFile()) throw Error('Nonregular input ' + name)
    }
    assert.ok(allowed(name), 'Unexpected path ' + name)
    const out = join(dir, name)
    mkdir(dirname(out), { recursive: true })
    if (generated) write(out, generated)
    else copy(path, out)
    if (Object.values(pkg.bin ?? {}).includes('./' + name)) chmodSync(out, 0o755)
    expected.add(name)
  }
  for (const name of pkg.files) add(name)
  const list = JSON.parse(
    execFileSync(
      cmd,
      ['pack', '--ignore-scripts', '--offline', '--pack-destination', base, '--json'],
      { encoding: 'utf8', cwd: dir },
    ),
  )[0]
  assert.equal(list.name, pkg.name)
  assert.deepEqual(new Set(list.files.map(f => f.path)), expected)
  const tarball = join(base, list.filename)
  reports.push({
    name: pkg.name,
    version: pkg.version,
    archive: list.filename,
    bytes: list.size,
    unpacked: list.unpackedSize,
    integrity: list.integrity,
    files: list.files.map(f => f.path),
  })
  archives.push(tarball)
  console.log(pkg.name, list.files.length, 'files', list.size, 'bytes')
}
write(join(base, 'manifest.json'), JSON.stringify(reports, null, 2) + '\n')
if (process.argv.includes('--verify')) {
  const { verify } = await import('./npm/fixture.mjs')
  const root = mkdtempSync(join(tmpdir(), 'veyra-consumer-'))
  await verify(root, archives, { offline: !process.argv.includes('--online') })
  console.log('Verified', reports.length, 'installed packages in', root)
}
