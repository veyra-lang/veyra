// Process counters include the driver, VM, compiled code and allocator caches.
// Linear-memory bounds are checked separately from garbage-collected storage.
import { load, compile, instantiate, Timeline, LiveModule } from '../src/index.mjs'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { cpus, platform, arch } from 'node:os'
import { setImmediate as yieldLoop } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { createSheet } from '../packages/tools/index.mjs'
import { rowLayout } from '../packages/react/layout.mjs'

if (!global.gc) throw Error('Use node --expose-gc tools/stress.mjs')
const report = {
  when: new Date().toISOString(),
  os: platform() + ' ' + arch(),
  cpu: cpus()[0].model,
  node: process.version,
  tests: [],
}
const readSource = f => read(f, 'utf8')
const tick = async () => {
  for (let i = 0; i < 3; i++) {
    global.gc()
    await yieldLoop()
  }
  const { rss, heapUsed, external, arrayBuffers } = process.memoryUsage()
  return { rss, heapUsed, external, arrayBuffers }
}
const events = []
async function stress(name, ops, batches, fn, final) {
  for (let j = 0; j < 2; j++) fn(ops)
  const before = await tick(),
    measurements = []
  let total = 0
  for (let i = 0; i < batches; i++) {
    const t = performance.now()
    fn(ops)
    total += performance.now() - t
    measurements.push(await tick())
  }
  const after = measurements.at(-1),
    delta = Object.fromEntries(Object.keys(before).map(k => [k, after[k] - before[k]]))
  const extra = final?.() || {}
  report.tests.push({
    name,
    operations: ops * batches,
    ms: total,
    before,
    after,
    delta,
    measurements,
    ...extra,
  })
  console.log(name, ops * batches, delta)
}
async function fixed(path, name, ops, prepare, action) {
  const vm = load(readSource(path))
  const e = vm.exports,
    mem = e.memory,
    buffer = mem?.buffer
  if (mem) assert.throws(() => mem.grow(1), RangeError)
  prepare?.(e)
  await stress(
    name,
    ops,
    12,
    n => {
      action(e, n)
      assert.equal(mem?.buffer, buffer)
      for (const a of Object.values(vm.arrays))
        if (a instanceof Float32Array || a instanceof Float64Array)
          assert.ok(a.every(Number.isFinite), path + ' produced a non-finite value')
    },
    () => ({ memory: vm.manifest.memory, ...vm.manifest.footprint, bufferReplaced: false }),
  )
}
const small = load('pub fn add(a:int,b:int)->int=a+b')
assert.equal(small.exports.memory, undefined)
await stress(
  'No-buffer arithmetic',
  1000000,
  12,
  n => {
    let out = 0
    for (let i = 0; i < n; i++) out = small.exports.add(out, i)
    assert.equal(out, ((n * (n - 1)) / 2) | 0)
  },
  () => ({ memory: small.manifest.memory, ...small.manifest.footprint }),
)
await fixed(
  'bench/kernels.vey',
  '1,048,576 packed predicates',
  2500,
  e => {},
  (e, n) => {
    for (let i = 0; i < n; i++) e.scan()
  },
)
await fixed(
  'gallery/rows/sim.vey',
  'Million-row filter and reductions',
  36,
  e => e.sample(),
  (e, n) => {
    for (let i = 0; i < n; i++) {
      e.filterX(i, 61)
      e.filterY(12, 54)
      e.aggregate()
    }
  },
)
await fixed(
  'gallery/islands/sim.vey',
  'Voxel meshing and invalidation',
  500,
  e => e.init(902, false),
  (e, n) => {
    for (let i = 0; i < n; i++) {
      e.Land_set(32, 64, 32, i & 1)
      e.Land_mesh(i % 500)
    }
  },
)
await fixed(
  'gallery/draw/sim.vey',
  'Local classifier inference',
  8000,
  e => e.train(2800),
  (e, n) => {
    for (let i = 0; i < n; i++) {
      e.sample(i & 3, 0.18)
      assert.equal(e.classify(72), i & 3)
    }
  },
)
await fixed(
  'gallery/wind/sim.vey',
  'Fluid steps',
  350,
  e => e.init(0),
  (e, n) => {
    e.advance(n)
    assert.equal(e.repairs.value, 0)
  },
)
{
  const vm = load(readSource('gallery/silk/sim.vey')),
    e = vm.exports
  const timeline = new Timeline(vm, { steps: 480, maxBytes: 1 << 20 })
  const bytes = timeline.data.byteLength + timeline.values.byteLength
  await stress(
    'Bounded rewind',
    10000,
    12,
    n => {
      for (let i = 0; i < n; i++) {
        if (!(i % 80)) {
          e.reset(0)
          e.grab()
        }
        timeline.save()
        e.step()
        if (i % 10 === 9) timeline.rewind(4)
      }
      assert.ok(timeline.length <= timeline.capacity)
      assert.equal(timeline.data.byteLength + timeline.values.byteLength, bytes)
    },
    () => ({ capacity: timeline.capacity, historyBytes: bytes }),
  )
}
{
  const source = 'state value=0 buffer t:int[128] pub fn step(){value+=1 t[0]=value}'
  const live = new LiveModule(source)
  let steps = 0
  await stress('Edit, execute, undo', 60, 10, n => {
    for (let i = 0; i < n; i++) {
      live.replace(source + '\n// revision ' + i)
      live.call('step')
      steps++
      assert.ok(live.undo())
      assert.equal(live.vm.arrays.t[0], steps)
    }
  })
}
{
  const compiled = compile('buffer a:real[262144] pub fn put(i:int){a[i]=1.0}')
  const module = new WebAssembly.Module(compiled.bytes)
  await stress('Create and release 1 MiB instances', 60, 12, n => {
    for (let i = 0; i < n; i++) {
      const vm = instantiate(module)
      vm.call('put', i)
      assert.equal(vm.arrays.a[i], 1)
    }
  })
}
{
  const sheet = createSheet([3, 5, ['*', 0, 1], ['+', 2, 2]])
  const layout = rowLayout(1000000, 24)
  await stress(
    'Subscribe, update, unsubscribe and locate a row',
    25000,
    12,
    n => {
      let changes = 0
      for (let i = 0; i < n; i++) {
        const off = sheet.subscribe(() => changes++)
        sheet.set(0, i)
        off()
        const index = (i * 9901) % layout.length
        assert.equal(layout.index(layout.offset(index)), index)
      }
      assert.equal(changes, n)
    },
    () => ({ memory: sheet.bytes + layout.bytes }),
  )
}
report.processMaxRssKiB = process.resourceUsage().maxRSS
write('results/memory.json', JSON.stringify(report, null, 2) + '\n')
