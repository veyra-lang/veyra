#!/usr/bin/env node
import { readFileSync, writeFileSync, lstatSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { compile, instantiate, version, supportsSIMD, format } from './index.mjs'
import { jsonNumber } from './binary.mjs'
import { parseArguments } from './arguments.mjs'
import { guide } from './guide.mjs'
import { buildNative } from './native-build.mjs'

const help = `Veyra ${version}

  veyra guide [topic]                     Read the language reference offline
  veyra test <file.vey> [--both] [--coverage]          Isolated tests, optionally repeat on optimized code
  veyra debug <file.vey> [entry] [args]   Run with locations, values and a bounded trace
      --break LINE  Pause before a line    --step N    Replay up to statement N
      --trace N     Keep N recent events   --skip N    Ignore breakpoints for N events
  veyra fmt <file.vey> [--check|-o file] Print formatted code, check style or write a separate file\n  veyra check <file.vey>                  Parse, type check and validate
  veyra build <file.vey> -o out.wasm      Build a WebAssembly module
  veyra build <file.vey> --native -o app  Build a standalone executable
  veyra build <file.vey> --lib -o app.a   Build a static library and C header
  veyra build <file.vey> --c -o app.c     Emit C11 source
  veyra inspect <file.vey|wasm>           Print layout and optimizations
  veyra run <file.vey|wasm> [entry] [arguments...]   Call an export (default main)

  Use - as a source file to read UTF-8 from standard input.\n  --entry NAME  Native entry point        --with FILE  Add an earlier source file
  --scalar      Disable vectorization     --strip      Remove Wasm metadata
  --budget N    Meter calls and loops     --json       Machine-readable output
  --max-bytes N Limit declared storage (bytes, KiB or MiB)`
const args = process.argv.slice(2)
function take(key, hasValue = false) {
  const i = args.indexOf(key)
  if (i < 0) return null
  if (hasValue && !args[i + 1]) throw Error('Missing value for ' + key)
  const [flag, value] = args.splice(i, hasValue ? 2 : 1)
  return hasValue ? value : flag
}
const json = !!take('--json')
function print(value, text) {
  console.log(json ? JSON.stringify(value, jsonNumber) : text)
}
function outputPath(path, inputs) {
  const dst = lstatSync(path, { throwIfNoEntry: false })
  if (dst && !dst.isFile()) throw Error('Output must be a regular file')
  for (const item of inputs) {
    if (item.name === '-') continue
    const src = statSync(item.name)
    if (resolve(item.name) === resolve(path) || (dst && src.ino === dst.ino && src.dev === dst.dev))
      throw Error('Output would replace an input')
  }
}
function main() {
  if (!args.length || take('--help') || take('-h')) return console.log(help)
  if (take('--version')) return print({ version }, version)
  if (args[0] === 'guide') return print(guide(args[1]), guide(args[1]).text)
  if (args[0] === 'fmt') {
    const check = !!take('--check'),
      out = take('-o', true)
    if (args.length !== 2 || (check && out) || args[1].startsWith('--'))
      throw Error('Use veyra fmt <file.vey|-> [--check|-o file]')
    const name = args[1],
      source = readFileSync(name === '-' ? 0 : name, 'utf8')
    const formatted = format(source, { file: name }),
      changed = formatted !== source
    if (check) {
      print(
        { ok: !changed, changed, file: name },
        name + (changed ? ' needs formatting' : ' matches the formatter'),
      )
      if (changed) process.exitCode = 1
    } else if (out) {
      outputPath(out, [{ name }])
      writeFileSync(out, formatted)
      print({ ok: true, changed, path: out }, out)
    } else if (json) print({ ok: true, changed, source: formatted })
    else process.stdout.write(formatted)
    return
  }
  const coverage = !!take('--coverage')
  const both = !!take('--both'),
    step = take('--step', true),
    line = take('--break', true),
    skip = take('--skip', true),
    trace = take('--trace', true)
  const scalar = take('--scalar'),
    strip = take('--strip'),
    out = take('-o', true),
    budget = take('--budget', true)
  const library = !!take('--lib'),
    emitC = !!take('--c'),
    entry = take('--entry', true),
    native = !!take('--native') || library || emitC
  const cap = take('--max-bytes', true)
  const limits = {}
  if (cap !== null) {
    const value = /^(\d+)(KiB|MiB)?$/.exec(cap)
    if (!value) throw Error('Use an integer in bytes or a limit such as 512KiB or 16MiB.')
    limits.maxBytes = Number(value[1]) * ({ KiB: 1024, MiB: 1048576 }[value[2]] ?? 1)
  }
  const files = []
  while (args.includes('--with')) files.push(take('--with', true))
  const [command, file, name = 'main', ...numbers] = args
  if (!file || !['check', 'build', 'run', 'debug', 'inspect', 'test'].includes(command))
    throw Error(help)
  if ((step || line || skip || trace) && command !== 'debug')
    throw Error('Use debug with tracing flags.')
  if (coverage && command !== 'test') throw Error('Use --coverage with test.')
  if (both && command !== 'test') throw Error('Use --both with test.')
  if (!['run', 'debug'].includes(command) && args.length !== 2)
    throw Error('Unexpected argument ' + args[2])
  if (budget && !(Number.isInteger(+budget) && +budget >= 1 && +budget <= 2147483647))
    throw Error('Expected a positive signed 32-bit budget')
  const binary = file.endsWith('.wasm')
  if (binary && !['inspect', 'run'].includes(command)) throw Error('Expected a .vey file')
  if (binary && (files.length || budget || scalar || strip || cap !== null))
    throw Error('These flags only apply to source files')
  if ((native || out || entry) && command !== 'build') throw Error('Target flags require build')
  if (emitC && library) throw Error('Choose either --c or --lib')
  if (entry && (!native || library)) throw Error('--entry needs a native executable')
  if (strip && native) throw Error('--strip only applies to Wasm')
  const inputs = binary
    ? []
    : [...files, file].map(name => ({
        name,
        source: readFileSync(name === '-' ? 0 : name, 'utf8'),
      }))
  const suffix = emitC ? '.c' : library ? '.a' : native ? '' : '.wasm'
  const path = out || (file.endsWith('.vey') ? file.slice(0, -4) : file + '.out') + suffix
  if (command === 'build') {
    if (file === '-' && !out) throw Error('Use -o with standard input.')
    outputPath(path, inputs)
    if (library) outputPath(path.slice(0, -2) + '.h', inputs)
    if (suffix && !path.endsWith(suffix)) throw Error('Expected output suffix ' + suffix)
    if (native) {
      const info = buildNative(inputs, path, {
        ...limits,
        library,
        emitC,
        entry: entry || 'main',
        budget: Number(budget || 0),
        simd: !scalar,
      })
      return print(info, `${path} • ${info.bytes} bytes`)
    }
  }
  const artifact = binary
    ? readFileSync(file)
    : compile(inputs, {
        ...limits,
        simd: !scalar && (command === 'build' || supportsSIMD()),
        metadata: !strip,
        tests: ['test', 'check'].includes(command),
        debug: ['debug', 'test'].includes(command),
        fuel: budget ? Number(budget) : ['test', 'debug'].includes(command) ? 10000000 : false,
      })
  if (command === 'test') {
    const tests = artifact.manifest.tests
    if (!tests.length) throw Error('No tests found')
    const module = new WebAssembly.Module(artifact.bytes)
    const optimized = both
      ? new WebAssembly.Module(
          compile(inputs, { ...limits, tests: true, simd: !scalar && supportsSIMD() }).bytes,
        )
      : null
    const counters = new Map()
    const records = tests.map(t => {
      let mode = 'debug'
      try {
        const vm = instantiate(module)
        if (coverage) vm.inspector.watch({ coverage: true })
        try {
          vm.call(t.name)
        } finally {
          if (coverage)
            for (const item of vm.inspector.coverage()) {
              const prev = counters.get(item.id)
              if (prev) prev.hits += item.hits
              else counters.set(item.id, item)
            }
        }
        // The second pass is an explicit opt-in for trusted local programs.
        if (optimized) {
          mode = 'optimized'
          instantiate(optimized).call(t.name)
        }
        return { ...t, ok: true, mode: both ? 'both' : mode }
      } catch (e) {
        return { ...t, ok: false, mode, ...e, reason: String(e) }
      }
    })
    const ok = records.every(t => t.ok)
    const rows = records.map(
      t =>
        (t.ok ? 'ok   ' : 'FAIL ') +
        t.title +
        (t.samples ? ' (' + t.samples.count + ' samples, seed ' + t.samples.seed + ')' : '') +
        (t.ok
          ? ''
          : ' (' +
            t.file +
            ':' +
            t.line +
            ') ' +
            t.reason +
            (t.locals ? '\n  ' + JSON.stringify(t.locals) : '')),
    )
    const report = { ok, records }
    if (coverage) {
      const sites = [...counters.values()],
        uncovered = sites.filter(v => !v.hits)
      const covered = sites.length - uncovered.length
      report.coverage = { covered, total: sites.length, sites }
      rows.push(covered + ' / ' + sites.length + ' statements reached')
      for (const s of uncovered)
        rows.push('  missed ' + s.fn + ' at ' + s.file + ':' + s.line + ':' + s.column)
    }
    print(report, rows.join('\n'))
    if (!ok) process.exitCode = 1
    return
  }
  if (command === 'check')
    return print(
      { ok: true, bytes: artifact.bytes.length, manifest: artifact.manifest },
      `Checked • ${artifact.bytes.length} bytes • ${artifact.manifest.functions.length} exports`,
    )
  if (command === 'build') {
    if (file === '-' && !out) throw Error('Use -o with standard input.')
    writeFileSync(path, artifact.bytes)
    return print({ path, bytes: artifact.bytes.length }, `${path} • ${artifact.bytes.length} bytes`)
  }
  const vm = instantiate(artifact)
  if (command === 'inspect')
    return console.log(
      JSON.stringify(
        vm.manifest ?? WebAssembly.Module.exports(vm.module),
        jsonNumber,
        json ? 0 : 2,
      ),
    )
  if (budget) vm.exports.$fuel.value = +budget
  if (vm.inspector)
    vm.inspector.watch({
      trace: Number(trace ?? 12),
      step: step ? +step : undefined,
      line: line ? +line : undefined,
      file,
      skip: Number(skip ?? 0),
    })
  let result, reason
  try {
    result = vm.call(name, ...parseArguments(vm.manifest, name, numbers))
  } catch (e) {
    if (!vm.inspector) throw e
    reason = e
  }
  if (vm.inspector) {
    const paused = reason?.code === 'V0000'
    const globals = Object.fromEntries(
      vm.manifest.globals.map(({ name }) => [name, vm.exports[name].value]),
    )
    const value = {
      ok: !reason || paused,
      paused,
      steps: vm.inspector.steps,
      history: vm.inspector.history(),
      globals,
      ...reason,
      ...(reason ? { message: reason.message } : { result: result ?? null }),
    }
    const history = value.history
      .map(r => r.step + '  ' + r.fn + '  ' + r.file + ':' + r.line + '  ' + r.excerpt.trim())
      .join('\n')
    print(
      value,
      [
        history,
        reason ? String(reason) : 'Returned ' + String(result),
        reason?.locals ? 'Locals ' + JSON.stringify(reason.locals) : '',
        Object.keys(globals).length ? 'State ' + JSON.stringify(globals) : '',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    if (!value.ok) process.exitCode = 1
    return
  }
  if (result !== undefined || json) print({ ok: true, result: result ?? null }, result)
}
try {
  main()
} catch (err) {
  if (json)
    console.error(
      JSON.stringify({
        ok: false,
        error: err.message,
        code: err.code ?? 'V0001',
        hint: err.hint,
        file: err.file,
        line: err.line,
        column: err.column,
        length: err.length,
        excerpt: err.excerpt,
      }),
    )
  else console.error(String(err))
  process.exitCode = 1
}
