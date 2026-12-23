import { compile, instantiate, supportsSIMD, format, collection } from '../../src/index.mjs'
import { parseArguments } from '../../src/arguments.mjs'
import { createFrontend } from '../../packages/typescript/engine.mjs'
import tsv from '../../packages/typescript/compiler.wasm'

// This worker accepts source text only. It never accepts a Wasm binary or
// evaluates JavaScript text. The parent terminates it after each job.
onmessage = ({ data }) => {
  const { job, source, values, entry, step, language } = data
  try {
    if (typeof source !== 'string' || source.length > 65536)
      throw RangeError('Limit the source to 65,536 characters.')
    if (language === 'ts') {
      const check = createFrontend(tsv).check(source, 'module.ts')
      if (check.ok)
        return postMessage({
          type: 'ts',
          code: check.code,
          tokens: check.tokens,
          erased: check.erased,
        })
      const { line, column, reason, code } = check.diagnostic
      return postMessage({
        error: `module.ts:${line}:${column}   TSV${code}\n${reason}`,
        line,
        column,
      })
    }
    if (job === 'format') {
      const formatted = format(source)
      if (formatted.length > 65536)
        throw RangeError(
          'Formatted source exceeds the editor limit. Download the file and use veyra fmt.',
        )
      return postMessage({ type: 'format', source: formatted })
    }
    const start = performance.now()
    const debug = job === 'step' || job === 'test'
    const artifact = compile(source, {
      file: 'main.vey',
      simd: supportsSIMD(),
      debug,
      tests: job === 'test' || job === 'check',
      maxBytes: 16 * 1024 * 1024,
      fuel: job === 'save' ? false : 28000000,
    })
    const compiled = performance.now()
    const { manifest } = artifact
    if (job === 'save')
      return postMessage({ type: 'save', bytes: artifact.bytes }, [artifact.bytes.buffer])
    let machine = instantiate(artifact)
    let result = null,
      trace = [],
      locals = null,
      fault = null,
      checks = [],
      steps = 0,
      coverage
    const t = performance.now()
    if (job === 'test') {
      if (!manifest.tests.length)
        throw Error('No tests in this file. Add test "sum" { assert main() == 385 }.')
      if (manifest.tests.length > 100)
        throw Error('The playground supports up to 100 tests per file.')
      const reached = new Map()
      for (const test of manifest.tests) {
        const vm = instantiate(machine.module)
        machine = vm
        vm.inspector.watch({ coverage: true, trace: 9 })
        const name =
          test.title +
          (test.samples ? ' · ' + test.samples.count + ' samples, seed ' + test.samples.seed : '')
        try {
          vm.call(test.name)
          checks.push({ name, ok: true })
        } catch (error) {
          checks.push({ name, ok: false, error: String(error) })
          fault = error
          break
        } finally {
          for (const site of vm.inspector.coverage())
            if (!reached.has(site.id) || site.hits) reached.set(site.id, site)
        }
      }
      trace = machine.inspector.history()
      steps = machine.inspector.steps
      const missed = [...reached.values()].filter(s => !s.hits)
      coverage = {
        covered: reached.size - missed.length,
        total: reached.size,
        missed: missed.slice(0, 15),
      }
    } else if (job !== 'check') {
      const args = parseArguments(manifest, entry, values)
      if (machine.inspector) machine.inspector.watch({ trace: 9, step })
      try {
        result = machine.call(entry, ...args)
      } catch (err) {
        fault = err
        if (!debug && err instanceof WebAssembly.RuntimeError) {
          // Reproduce a trap in a fresh instrumented instance for a source diagnostic.
          try {
            const diagnostic = instantiate(
              compile(source, {
                file: 'main.vey',
                debug: true,
                maxBytes: 16 * 1024 * 1024,
                fuel: 28000000,
              }),
            )
            diagnostic.call(entry, ...args)
          } catch (detail) {
            if (detail.line) fault = detail
          }
        }
      }
      if (machine.inspector) {
        trace = machine.inspector.history()
        steps = machine.inspector.steps
      }
    }
    const elapsed = performance.now() - t
    const globals = Object.fromEntries(
      manifest.globals
        .slice(0, 80)
        .filter(v => !v.name.startsWith('$') && !v.name.startsWith('_seq_'))
        .map(v => [v.name, machine.exports[v.name].value]),
    )
    const paused = fault?.code === 'V0000'
    if (fault?.locals) locals = fault.locals
    postMessage({
      type: job,
      paused,
      result,
      checks,
      coverage,
      trace,
      steps,
      locals,
      globals,
      line: fault?.line,
      column: fault?.column,
      error: fault && !paused ? String(fault) : null,
      elapsed,
      compile: compiled - start,
      bytes: artifact.bytes.length,
      footprint: manifest.footprint,
      ops: manifest.optimizations.slice(0, 48),
      functions: manifest.functions.map(f => f.name).slice(0, 100),
      collections: (manifest.collections ?? []).slice(0, 18).map(spec => {
        const data = collection(machine, spec.name)
        return {
          name: spec.name,
          kind: data.kind,
          length: data.length,
          capacity: data.capacity,
          sample:
            data.kind === 'text' && data.length <= 1024
              ? data.string()
              : Array.from({ length: Math.min(data.length, 6) }, (_, i) => data.at(i)),
        }
      }),
      arrays: manifest.arrays
        .filter(a => !a.name.startsWith('_seq_'))
        .slice(0, 18)
        .map(v => ({
          name: v.name,
          values: Array.from(machine.arrays[v.name].subarray(0, 6)),
          size: v.size,
        })),
    })
  } catch (error) {
    postMessage({ error: String(error), line: error.line, column: error.column })
  }
}
