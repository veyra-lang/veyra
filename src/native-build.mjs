import { compileC } from './native.mjs'
import { execFileSync } from 'node:child_process'
import { resolve, dirname, join, basename } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtempSync, writeFileSync, rmSync, renameSync, statSync, copyFileSync } from 'node:fs'

export function buildNative(input, path, settings = {}) {
  const {
    library = false,
    emitC = false,
    simd = true,
    cc = process.env.CC || 'cc',
    archiver = process.env.AR || 'ar',
  } = settings
  const artifact = compileC(input, settings)
  const out = resolve(path),
    base = library && out.endsWith('.a') ? out.slice(0, -2) : out
  if (emitC) {
    writeFileSync(out, artifact.code)
    if (library) writeFileSync(out.replace(/\.c$/, '') + '.h', artifact.header)
    return { path: out, bytes: Buffer.byteLength(artifact.code) }
  }
  const dir = mkdtempSync(join(tmpdir(), 'veyra-'))
  try {
    const src = join(dir, 'unit.c'),
      obj = join(dir, 'unit.o'),
      staged = join(dir, 'program')
    writeFileSync(src, artifact.code)
    const flags = ['-O3', '-std=c11', '-ffp-contract=off', '-fno-math-errno']
    if (!simd) {
      const clang = execFileSync(cc, ['--version'], { encoding: 'utf8' })
        .toLowerCase()
        .includes('clang')
      flags.push(...(clang ? ['-fno-vectorize', '-fno-slp-vectorize'] : ['-fno-tree-vectorize']))
    }
    const args = library ? [...flags, '-c', src, '-o', obj] : [...flags, src, '-o', staged, '-lm']
    execFileSync(cc, args, { stdio: ['ignore', 'ignore', 'pipe'] })
    if (library) {
      execFileSync(archiver, ['rcs', staged, obj])
      writeFileSync(base + '.h', artifact.header)
    }
    try {
      renameSync(staged, out)
    } catch (e) {
      if (e.code !== 'EXDEV') throw e
      copyFileSync(staged, out)
    }
    return { path: out, bytes: statSync(out).size }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
