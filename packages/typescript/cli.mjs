#!/usr/bin/env node
import {
  readFileSync as read,
  writeFileSync as write,
  realpathSync,
  mkdtempSync,
  rmSync,
} from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, join, basename } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import {
  safeOutput,
  checkProject,
  checkSource,
  buildTS,
  writeTypes,
  transformKernels,
} from './index.mjs'
const help = `tsv run entry.ts [...args]       Bundle and run a trusted TypeScript entry
tsv build entry.ts -o app.mjs    Bundle TypeScript, .vey imports and marked kernels
tsv check [tsc options]          Project type check with the installed TypeScript compiler
tsv tsc [tsc options]            Pass all arguments to the installed TypeScript compiler
tsv fast input.ts [-o out.mjs]   Check the standalone Veyra subset, optionally emit JS
tsv types [--node] file.vey [...]  Generate bundler or NodeNext declarations
tsv inspect entry.ts             Print the lowering of annotated kernels
Options for build: --browser --sourcemap`

export async function main(argv) {
  const args = [...argv]
  if (!args.length || args[0] === '--help') return console.log(help)
  let cmd = args.shift()
  if (/\.(?:m|c)?tsx?$/.test(cmd)) {
    args.unshift(cmd)
    cmd = 'run'
  }
  if (cmd === 'tsc' || cmd === 'check') {
    if (args.includes('--engine=veyra')) {
      const files = args.filter(x => x !== '--engine=veyra' && x !== '--noEmit')
      if (files.length !== 1) throw Error('The Veyra-only mode expects one .ts entry.')
      if (cmd === 'check' || args.includes('--noEmit')) return main(['fast', files[0]])
      return main(['fast', files[0], '-o', files[0].replace(/\.ts$/, '.mjs')])
    }
    const result = checkProject(cmd === 'check' ? ['--noEmit', ...args] : args)
    process.exitCode = result.status
    return
  }
  if (cmd === 'types') {
    const node = args.includes('--node')
    const files = args.filter(n => n !== '--node')
    if (!files.length) throw Error('Provide at least one .vey module')
    return files.forEach(n => console.log(writeTypes(n, { node })))
  }
  const input = args.shift()
  if (!input) throw Error(help)
  const i = args.indexOf('-o'),
    outfile = i < 0 ? null : args[i + 1]
  if (cmd !== 'run' && outfile && resolve(input) === resolve(outfile))
    throw Error('Output must differ from the input')
  if (cmd !== 'run' && i >= 0 && !outfile) throw Error('Missing output file')
  if (cmd === 'fast') {
    const res = checkSource(read(input, 'utf8'), input)
    if (!res.ok) {
      const { line, column, reason, code } = res.diagnostic
      throw Error(`${input}:${line}:${column} TSV${code} ${reason}`)
    }
    if (outfile) {
      safeOutput(outfile, input)
      write(outfile, res.code)
    }
    console.log(`Veyra • ${res.tokens} tokens • ${res.erased} type bytes removed`)
    return
  }
  if (cmd === 'inspect') {
    const { kernels, skipped } = transformKernels(read(input, 'utf8'))
    return console.log(JSON.stringify({ kernels, skipped }, null, 2))
  }
  if (cmd === 'build') {
    await buildTS(input, {
      outfile: outfile || 'app.mjs',
      platform: args.includes('--browser') ? 'browser' : 'node',
      sourcemap: args.includes('--sourcemap'),
      onKernel: k => console.log(k.name + ' → ' + k.bytes + ' bytes of Wasm'),
    })
    return
  }
  if (cmd !== 'run') throw Error(help)
  const root = mkdtempSync(join(tmpdir(), 'tsv-'))
  try {
    const path = join(root, 'entry.mjs')
    await buildTS(input, { outfile: path })
    const child = spawnSync(process.execPath, [path, ...args], { stdio: 'inherit' })
    if (child.error) throw child.error
    process.exitCode = child.status ?? 1
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).catch(e => {
    console.error(e.message)
    process.exitCode = 1
  })
