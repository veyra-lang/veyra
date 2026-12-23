import { parse, Diagnostic } from './parser.mjs'
import { gpuKernels } from './wgsl.mjs'
export { prepareCompute } from './compute.mjs'
import { lowerPackets } from './packets.mjs'
export { packetCodec } from './packets.mjs'
import { lowerCollections } from './collections.mjs'
export { collection } from './collections.mjs'
import { sourceScopes } from './scope.mjs'
import { lowerText } from './text.mjs'
import { lowerWorlds } from './world.mjs'
import { lower } from './tensors.mjs'
export { saveSafeTensors, loadSafeTensors } from './safetensors.mjs'
export { saveWeights, loadWeights } from './weights.mjs'
import { check } from './check.mjs'
import { optimize } from './optimize.mjs'
import { emit } from './emit.mjs'
import { assemble } from './binary.mjs'
import { wireDebug, debuggerFor, RuntimeFault } from './debug.mjs'
export { RuntimeFault } from './debug.mjs'
export { Diagnostic, parse }
export { voxelWorld, decodeFace } from './voxel.mjs'
export { format } from './format.mjs'
export { Timeline } from './timeline.mjs'
export { LiveModule } from './live.mjs'
export const version = '0.1.3'
const typeView = { int: Int32Array, bool: Int32Array, real: Float32Array, double: Float64Array }
const simdTest = Uint8Array.of(
  0,
  97,
  115,
  109,
  1,
  0,
  0,
  0,
  1,
  4,
  1,
  96,
  0,
  0,
  3,
  2,
  1,
  0,
  10,
  9,
  1,
  7,
  0,
  65,
  0,
  253,
  15,
  26,
  11,
)
export function supportsSIMD() {
  return WebAssembly.validate(simdTest)
}
export function analyze(input, opts = {}) {
  const options = { simd: true, metadata: true, fuel: false, maxBytes: 256 * 1024 * 1024, ...opts }
  if (
    !Number.isSafeInteger(options.maxBytes) ||
    options.maxBytes < 0 ||
    options.maxBytes > 0x7fff0000
  )
    throw RangeError('maxBytes must be an integer from 0 to 2,147,418,112.')
  if (
    options.fuel != null &&
    typeof options.fuel !== 'boolean' &&
    (!Number.isInteger(options.fuel) || options.fuel < 0 || options.fuel > 2147483647)
  )
    throw RangeError('Invalid execution budget.')
  if (options.debug) {
    if (options.metadata === false)
      throw Error('Debug builds require source locations. Remove --strip.')
    options.simd = false
    options.optimize = false
  }
  if (
    typeof input !== 'string' &&
    (!Array.isArray(input) ||
      input.some(f => !f || typeof f.name !== 'string' || typeof f.source !== 'string'))
  )
    throw TypeError('Expected source text or an array of named source files.')
  const defs = Array.isArray(input)
    ? input.flatMap(({ name, source }) => parse(source, name))
    : parse(input, options.file)
  sourceScopes(defs, { tests: options.tests })
  const sequences = lowerCollections(defs, options)
  const text = lowerText(sequences.defs, options)
  const wire = lowerPackets(text.defs)
  const expanded = lowerWorlds(wire.defs)
  const normalized = lower(expanded.defs)
  const mod = check(normalized.defs, options)
  if (sequences.faults?.length && options.metadata && !options.debug) {
    mod.collectionFault = {
      kind: 'state',
      name: '$collectionFault',
      index: mod.states.length,
      ty: 'int',
      value: 0,
    }
    mod.states.push(mod.collectionFault)
  }
  if (options.fuel) {
    mod.fuel = {
      kind: 'state',
      name: '$fuel',
      index: mod.states.length,
      ty: 'int',
      value: typeof options.fuel === 'number' ? options.fuel : 100000,
    }
    mod.states.push(mod.fuel)
  }
  if (options.optimize !== false) optimize(mod)
  else for (const f of mod.funcs) f.canTrap = true
  const payload = mod.arrays.reduce(
    (n, a) => n + (a.kind === 'mask' ? Math.ceil(a.size / 8) : a.bytes),
    0,
  )
  const footprint = {
    payload,
    alignment: mod.bytes - payload,
    pages: Math.ceil(mod.bytes / 65536),
    unused: Math.ceil(mod.bytes / 65536) * 65536 - mod.bytes,
    globals: mod.states.reduce((n, s) => n + (s.ty === 'double' ? 8 : 4), 0),
  }
  const manifest = {
    footprint,
    ...(sequences.collections.length ? { collections: sequences.collections } : {}),
    ...(mod.collectionFault ? { collectionFaults: sequences.faults } : {}),
    packets: wire.packets,
    tests: text.tests,
    version,
    worlds: expanded.worlds,
    compute: gpuKernels(mod, normalized.kernels),
    networks: normalized.networks,
    kernels: normalized.kernels,
    memory: Math.ceil(mod.bytes / 65536) * 65536,
    arrays: mod.arrays,
    globals: mod.states.map(({ name, ty }) => ({ name, ty })),
    functions: mod.funcs
      .filter(f => f.pub)
      .map(f => ({
        name: f.name,
        result: f.ty,
        params: f.params.map(p => ({
          name: p.id.text,
          type: p.ty,
          ...(p.defaultValue ? { default: p.defaultValue.value } : {}),
        })),
      })),
    imports: mod.imports.map(f => f.name),
    optimizations: mod.optimizations,
  }
  return { mod, manifest }
}
export function compile(input, opts = {}) {
  const { mod, manifest } = analyze(input, opts)
  const { options } = mod
  if (options.debug) wireDebug(mod, manifest)
  for (const f of mod.funcs) emit(mod, f)
  const bytes = assemble(mod, manifest)
  if (!WebAssembly.validate(bytes)) {
    if (options.simd && !supportsSIMD())
      throw Error('This engine lacks WebAssembly SIMD support. Use simd: false.')
    new WebAssembly.Module(bytes) // Ask the engine for the precise offset and reason.
    throw Error('WebAssembly validation failed.')
  }
  return { bytes, manifest }
}
export function readManifest(module) {
  const part = WebAssembly.Module.customSections(module, 'veyra')[0]
  if (!part) return null
  const manifest = JSON.parse(new TextDecoder().decode(part))
  for (const fn of manifest?.functions ?? [])
    for (const param of fn.params ?? []) {
      if (
        (param.type === 'real' || param.type === 'double') &&
        ['-0', 'NaN', 'Infinity', '-Infinity'].includes(param.default)
      )
        param.default = Number(param.default)
    }
  return manifest
}
export function instantiate(artifact, imports = { math: Math }) {
  const module =
    artifact instanceof WebAssembly.Module
      ? artifact
      : new WebAssembly.Module(artifact.bytes ?? artifact)
  const manifest = artifact.manifest || readManifest(module)
  const inspector = manifest?.debug ? debuggerFor(manifest.debug) : null
  const instance = new WebAssembly.Instance(
    module,
    inspector ? { ...imports, debug: inspector.hooks } : imports,
  )
  const exports = instance.exports,
    arrays = Object.create(null)
  for (const a of manifest?.arrays ?? []) {
    const mask = a.kind === 'mask'
    const View = mask ? Uint32Array : a.storage === 'byte' ? Uint8Array : typeView[a.ty]
    arrays[a.name] = new View(
      exports.memory.buffer,
      a.offset,
      mask ? Math.ceil(a.size / 32) : a.size,
    )
  }
  const fault = exports.$collectionFault
  function invoke(name, args) {
    if (!fault) return exports[name](...args)
    fault.value = 0
    try {
      return exports[name](...args)
    } catch (error) {
      const site = manifest?.collectionFaults?.[fault.value - 1]
      fault.value = 0
      if (!site || !(error instanceof WebAssembly.RuntimeError)) throw error
      const { file, line, column, operation, capacity, issue } = site
      const label = site.name + '.' + operation
      const message =
        issue === 'index'
          ? 'Index outside the current length of ' + site.name + '.'
          : issue === 'empty'
            ? label + ' cannot read an empty collection.'
            : label + ' exceeds capacity ' + capacity + '.'
      throw new RuntimeFault(
        { file, line, column, fn: name, code: 'V3005', excerpt: '' },
        { step: 0, locals: {}, collection: site.name, operation, capacity },
        message,
      )
    }
  }
  function call(name, ...args) {
    if (typeof exports[name] !== 'function') throw Error(`No exported function named ${name}.`)
    const fn = manifest?.functions.find(f => f.name === name)
    if (fn) {
      if (args.length > fn.params.length) throw Error('Too many arguments.')
      for (const [i, p] of fn.params.entries()) {
        if (args[i] === undefined) {
          if (p.default === undefined) throw Error(`Missing argument ${p.name}.`)
          args[i] = p.default
        }
      }
    }
    const value = invoke(name, args)
    return fn?.result === 'bool' ? !!value : value
  }
  return {
    module,
    instance,
    manifest,
    exports,
    arrays,
    call,
    ...(inspector ? { inspector } : null),
  }
}
export function load(source, opts = {}) {
  return instantiate(compile(source, { simd: supportsSIMD(), ...opts }))
}
