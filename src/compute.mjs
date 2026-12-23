// An explicit async boundary keeps GPU command submission out of ordinary calls.
// All successful runs leave the written columns in the original Wasm memory.
export async function prepareCompute(vm, name, { backend = 'auto', device } = {}) {
  if (!['auto', 'wasm', 'webgpu'].includes(backend)) throw TypeError('Unknown compute backend')
  const k = vm.manifest?.compute?.find(k => k.name === name)
  if (!k) throw TypeError('Missing kernel ' + name)
  const fn = vm.manifest.functions.find(f => f.name === name)
  const argsFor = args => {
    if (args.length > fn.params.length) throw TypeError('Too many arguments')
    return fn.params.map((p, i) => {
      const x = Math.fround(args[i] ?? p.default)
      if (!Number.isFinite(x)) throw TypeError('Expected finite real argument ' + p.name)
      return x
    })
  }
  const owned = !device
  const resources = []
  let busy = false,
    closed = false,
    reason = '',
    gpu = null
  function free() {
    for (const buffer of resources.splice(0)) buffer.destroy()
    if (owned && device) {
      device.destroy()
      device = null
    }
    gpu = null
  }
  async function setup() {
    if (vm.exports.$fuel) throw Error('Metered modules must run on WebAssembly')
    if (!device) {
      const adapter = await globalThis.navigator?.gpu?.requestAdapter()
      if (!adapter) throw Error('No WebGPU adapter available')
      device = await adapter.requestDevice()
    }
    const size = vm.exports.memory.buffer.byteLength
    if (size > Math.min(device.limits.maxStorageBufferBindingSize, device.limits.maxBufferSize))
      throw RangeError('Storage buffer exceeds the WebGPU device limit')
    const use = globalThis.GPUBufferUsage
    const make = (size, usage) => {
      const buffer = device.createBuffer({ size, usage })
      resources.push(buffer)
      return buffer
    }
    const module = device.createShaderModule({ code: k.wgsl, label: 'Veyra ' + name })
    const pipeline = await device.createComputePipelineAsync({
      layout: 'auto',
      compute: { module, entryPoint: 'main' },
    })
    const memory = make(size, use.STORAGE | use.COPY_DST | use.COPY_SRC)
    const table = names => names.map(key => vm.arrays[key])
    const reads = table(k.reads),
      writes = table(k.writes)
    const stage = make(
      writes.reduce((n, a) => n + a.byteLength, 0),
      use.MAP_READ | use.COPY_DST,
    )
    const entries = [{ binding: 0, resource: { buffer: memory } }]
    let params, uniform
    if (k.params.length) {
      params = new Float32Array(Math.ceil(k.params.length / 4) * 4)
      uniform = make(params.byteLength, use.UNIFORM | use.COPY_DST)
      entries.push({ binding: 1, resource: { buffer: uniform } })
    }
    const group = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries })
    return async (times, args) => {
      if (params) {
        k.params.forEach((v, i) => {
          params[i] = v.global
            ? vm.exports[v.global].value
            : args[fn.params.findIndex(p => p.name === v.arg)]
        })
        device.queue.writeBuffer(uniform, 0, params)
      }
      for (const src of reads) device.queue.writeBuffer(memory, src.byteOffset, src)
      const encoder = device.createCommandEncoder()
      const pass = encoder.beginComputePass()
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, group)
      for (let i = 0; i < times; i++) pass.dispatchWorkgroups(...k.groups)
      pass.end()
      let p = 0
      for (const dst of writes) {
        encoder.copyBufferToBuffer(memory, dst.byteOffset, stage, p, dst.byteLength)
        p += dst.byteLength
      }
      device.queue.submit([encoder.finish()])
      await stage.mapAsync(GPUMapMode.READ)
      try {
        const bytes = stage.getMappedRange()
        let offset = 0
        for (const dst of writes) {
          dst.set(new Float32Array(bytes, offset, dst.length))
          offset += dst.byteLength
        }
      } finally {
        stage.unmap()
      }
    }
  }
  if (backend !== 'wasm') {
    try {
      gpu = await setup()
    } catch (error) {
      free()
      if (backend === 'webgpu') throw error
      reason = String(error)
    }
  }
  async function repeat(times, ...args) {
    if (busy || closed)
      throw Error(closed ? 'Kernel has been disposed' : 'Await the previous dispatch first')
    if (!Number.isInteger(times) || times < 1 || times > 8192)
      throw RangeError('Use 1 to 8192 dispatches')
    const params = argsFor(args)
    busy = true
    try {
      if (gpu) await gpu(times, params)
      else for (let j = 0; j < times; j++) vm.exports[name](...params)
    } finally {
      busy = false
    }
  }
  return {
    backend: gpu ? 'webgpu' : 'wasm',
    reason,
    repeat,
    run: (...args) => repeat(1, ...args),
    dispose() {
      if (busy) throw Error('Dispatch still in flight')
      if (!closed) free()
      closed = true
    },
  }
}
