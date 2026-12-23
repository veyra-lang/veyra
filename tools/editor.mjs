import { build } from 'esbuild'
import { mkdirSync, copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
const stage = '.tmp/editor'
mkdirSync(stage, { recursive: true })
mkdirSync('docs/downloads', { recursive: true })
for (const file of ['package.json', 'README.md', 'syntax.json', 'language.json'])
  copyFileSync('editor/' + file, stage + '/' + file)
copyFileSync('LICENSE', stage + '/LICENSE')
await build({
  entryPoints: ['editor/extension.mjs'],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  external: ['vscode'],
  target: 'node20',
  outfile: stage + '/extension.cjs',
})
execFileSync(
  process.env.VSCE || 'vsce',
  ['package', '--no-dependencies', '--out', resolve('docs/downloads/veyra.vsix')],
  { cwd: stage, stdio: 'inherit' },
)
