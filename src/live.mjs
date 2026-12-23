import { compile, instantiate, supportsSIMD } from './index.mjs'

// The ABI is structural. In particular, column offsets may change between builds.
// Reject removed or retyped fields, but allow extra storage and larger buffers.
function compatible(old, next) {
  function check(list, kind, accept) {
    const byName = new Map((next[list] ?? []).map(x => [x.name, x]))
    for (const a of old[list] ?? []) {
      if (list === 'globals' && a.name === '$collectionFault') continue
      const b = byName.get(a.name)
      if (!b || !accept(a, b)) throw TypeError('Incompatible ' + kind + ' ' + a.name)
    }
  }
  check(
    'functions',
    'function',
    (a, b) =>
      a.result === b.result &&
      a.params.length === b.params.length &&
      a.params.every((v, i) => v.type === b.params[i].type),
  )
  check('globals', 'state', (a, b) => a.ty === b.ty)
  check(
    'arrays',
    'buffer',
    (a, b) =>
      a.ty === b.ty &&
      a.kind === b.kind &&
      a.size <= b.size &&
      a.storage === b.storage &&
      JSON.stringify(a.shape) === JSON.stringify(b.shape),
  )
  for (const [list, kind] of [
    ['packets', 'packet'],
    ['worlds', 'world'],
    ['networks', 'network'],
    ['collections', 'collection'],
  ]) {
    check(list, kind, (a, b) => JSON.stringify(a) === JSON.stringify(b))
  }
}
function transfer(from, to) {
  for (const { name } of from.manifest.globals)
    if (name !== '$fuel' && name !== '$collectionFault' && to.exports[name]) {
      to.exports[name].value = from.exports[name].value
    }
  for (const a of from.manifest.arrays) {
    const dst = to.arrays[a.name]
    if (!dst) continue
    const src = from.arrays[a.name]
    dst.set(src.subarray(0, dst.length))
    if (a.kind === 'mask') {
      const n = Math.min(a.size, to.manifest.arrays.find(d => d.name === a.name).size)
      if (n % 32) dst[n >>> 5] &= -1 >>> (32 - (n % 32))
    }
  }
}
function checkpoint(vm) {
  const globals = vm.manifest.globals.map(g => vm.exports[g.name])
  const values = new Float64Array(globals.length)
  const n = vm.manifest.arrays.reduce((last, a) => Math.max(last, a.offset + a.bytes), 0)
  const memory = n ? new Uint8Array(vm.exports.memory.buffer, 0, n) : null
  const backup = new Uint8Array(n)
  return {
    save() {
      if (memory) backup.set(memory)
      for (let i = 0; i < globals.length; i++) values[i] = globals[i].value
    },
    restore() {
      if (memory) memory.set(backup)
      for (let i = 0; i < globals.length; i++) globals[i].value = values[i]
    },
  }
}

export class LiveModule {
  #options
  #previous = null
  #active
  #busy = false
  constructor(
    source,
    { budget = 50000, maxBytes = 1 << 20, simd = supportsSIMD(), probe, validate } = {},
  ) {
    if (!Number.isInteger(budget) || budget < 1 || budget > 2147483647)
      throw RangeError('Invalid execution budget')
    this.#options = { budget, maxBytes, simd, probe, validate }
    this.#active = this.#stage(source)
  }
  get vm() {
    return this.#active.vm
  }
  get source() {
    return this.#active.source
  }
  get bytes() {
    return this.#active.artifact.bytes
  }
  get canUndo() {
    return !!this.#previous
  }
  #stage(source) {
    const { budget, maxBytes, simd, probe } = this.#options
    const artifact = compile(source, { maxBytes, simd, fuel: true })
    if (this.#active) compatible(this.vm.manifest, artifact.manifest)
    const vm = instantiate(artifact)
    if (this.#active) transfer(this.vm, vm)
    if (probe) {
      // Probing is isolated; test writes never reach the live generation.
      const copy = instantiate(vm.module)
      transfer(vm, copy)
      copy.exports.$fuel.value = budget
      probe(copy)
    }
    return { vm, artifact, source, snapshot: checkpoint(vm) }
  }
  replace(source) {
    if (this.#busy) throw Error('Cannot replace during an active call')
    this.#busy = true
    try {
      const candidate = this.#stage(source)
      this.#previous = this.#active
      this.#active = candidate
      return candidate.vm
    } finally {
      this.#busy = false
    }
  }
  #revert() {
    if (!this.#previous) return false
    transfer(this.vm, this.#previous.vm)
    this.#active = this.#previous
    this.#previous = null
    return true
  }
  undo() {
    if (this.#busy) throw Error('Cannot undo during an active call')
    return this.#revert()
  }
  call(name, ...args) {
    if (this.#busy) throw Error('Reentrant call')
    if (typeof this.vm.exports[name] !== 'function') throw TypeError('Unknown export ' + name)
    const { vm, snapshot } = this.#active
    this.#busy = true
    try {
      snapshot.save()
      vm.exports.$fuel.value = this.#options.budget
      try {
        const value = vm.call(name, ...args)
        if (typeof value === 'number' && !Number.isFinite(value))
          throw RangeError('Non-finite return from ' + name)
        this.#options.validate?.(vm, name, value)
        return value
      } catch (error) {
        snapshot.restore()
        const reverted = this.#revert()
        const failure = new Error((reverted ? 'Rolled back. ' : 'Call aborted. ') + error.message, {
          cause: error,
        })
        failure.reverted = reverted
        throw failure
      }
    } finally {
      this.#busy = false
    }
  }
}
