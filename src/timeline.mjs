// A bounded history for small game-state modules. Decorative particle buffers
// can live in another instance and need not be copied 120 times a second.
export class Timeline {
  constructor(vm, { steps = 960, maxBytes = 16 * 1024 * 1024 } = {}) {
    if (!vm.manifest) throw Error('Timeline needs the veyra metadata section')
    if (
      !Number.isSafeInteger(steps) ||
      steps < 1 ||
      !Number.isSafeInteger(maxBytes) ||
      maxBytes < 1
    )
      throw RangeError('Bad history size')
    this.vm = vm
    const n = vm.manifest.arrays.reduce((last, a) => Math.max(last, a.offset + a.bytes), 0)
    this.memory = n ? new Uint8Array(vm.exports.memory.buffer, 0, n) : null
    this.globals = vm.manifest.globals.filter(g => g.name !== '$fuel').map(g => vm.exports[g.name])
    this.width = n + 8 * this.globals.length
    if (!this.width || this.width > maxBytes) throw RangeError('History cannot fit even one state')
    this.capacity = Math.min(steps, Math.floor(maxBytes / this.width))
    this.data = new Uint8Array(n * this.capacity)
    this.values = new Float64Array(this.globals.length * this.capacity)
    this.clear()
  }
  clear() {
    this.cursor = 0
    this.length = 0
  }
  save() {
    const k = this.globals.length
    for (let i = 0; i < k; i++) this.values[this.cursor * k + i] = this.globals[i].value
    if (this.memory) this.data.set(this.memory, this.cursor * this.memory.length)
    this.cursor = (this.cursor + 1) % this.capacity
    this.length = Math.min(this.length + 1, this.capacity)
  }
  rewind(steps = 1) {
    if (!Number.isSafeInteger(steps) || steps < 1)
      throw RangeError('Expected positive integer step count')
    if (!this.length) return 0
    const n = Math.min(this.length, steps),
      k = this.globals.length
    this.cursor = (this.cursor + this.capacity - n) % this.capacity
    this.length -= n
    for (let i = 0; i < k; i++) this.globals[i].value = this.values[this.cursor * k + i]
    if (this.memory) {
      const offset = this.cursor * this.memory.length
      this.memory.set(this.data.subarray(offset, offset + this.memory.length))
    }
    return n
  }
}
