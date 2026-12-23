import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { buildGame } from './build.mjs'
import { allDemos } from './gallery.mjs'
mkdirSync('.tmp', { recursive: true })
const run = (file, ...args) => execFileSync(process.execPath, [file, ...args], { stdio: 'inherit' })
run('tools/format-examples.mjs')
run('tools/kernels.mjs')
run(
  'src/cli.mjs',
  'build',
  'packages/typescript/compiler.vey',
  '--budget',
  '12000000',
  '-o',
  'packages/typescript/compiler.wasm',
)
run('src/cli.mjs', 'build', 'web/site/terrain.vey', '-o', '.tmp/terrain.wasm')
await buildGame()
await allDemos()
const { site } = await import('./site.mjs')
await site()
