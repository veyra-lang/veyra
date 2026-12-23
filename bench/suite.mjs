// Shared by the command-line benchmark and by the offline game's Worker.
import { instantiate } from '../src/index.mjs'
export const N = 1 << 20,
  B = 1 << 18,
  W = 512
export const params = [0.375, -0.75, Math.fround(1 / 120), Math.fround(0.047)]
const f = Math.fround
export function fixtures(seed = 20261223) {
  function random() {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return seed >>> 0
  }
  const flags = new Uint8Array(N * 4)
  const bits = new Uint32Array((4 * N) / 32)
  for (let i = 0; i < bits.length; i++) {
    const n = (bits[i] = random())
    for (let b = 0; b < 32; b++) flags[i * 32 + b] = (n >>> b) & 1
  }
  const body = Float32Array.from({ length: 4 * B }, () => f(random() / 2 ** 31 - 1))
  const cost = Int32Array.from({ length: W * W }, () => (random() % 100) + 1)
  return { flags, bits, body, cost }
}

export function oracle(data) {
  const { flags, cost } = data
  const visible = new Uint8Array(N),
    packed = new Uint32Array(N / 32)
  let count = 0
  for (let i = 0; i < N; i++) {
    const keep = flags[i] && (flags[N + i] || flags[2 * N + i]) && !flags[3 * N + i]
    if (keep) {
      visible[i] = 1
      packed[i >>> 5] |= 1 << (i & 31)
      count++
    }
  }
  const paths = new Int32Array(W * W)
  for (let i = 0; i < paths.length; i++) {
    const left = i % W === 0 ? Infinity : paths[i - 1]
    const up = i < W ? Infinity : paths[i - W]
    paths[i] = cost[i] + (i === 0 ? 0 : Math.min(left, up))
  }
  const body = data.body.slice(),
    [cx, cy, dt, k] = params
  function move() {
    for (let axis = 0; axis < 2; axis++) {
      const t = axis === 0 ? cx : cy
      for (let j = axis * B; j < (axis + 1) * B; j++) {
        const v = (body[j + 2 * B] = f(body[j + 2 * B] + f(f(t - body[j]) * k)))
        body[j] = f(body[j] + f(v * dt))
      }
    }
  }
  move()
  const one = body.slice()
  for (let n = 1; n < 17; n++) move()
  return { visible, packed, count, row: paths.slice(-W), one, many: body }
}
export function wasmCandidate(key, e) {
  const ptr = Array.from({ length: 5 }, (_, i) => e.ptr(i))
  const buf = e.memory.buffer
  return {
    key,
    flags: new Uint8Array(buf, ptr[0], N * 5),
    bits: new Uint32Array(buf, ptr[1], (5 * N) / 32),
    body: new Float32Array(buf, ptr[2], 4 * B),
    cost: new Int32Array(buf, ptr[3], W * W),
    row: new Int32Array(buf, ptr[4], W),
    scan: e.scan,
    packed: e.packed,
    manual: e.manual,
    move_bodies: e.move_bodies,
    route: e.route,
  }
}
export function veyraCandidate(artifact, key = 'Veyra') {
  const vm = instantiate(artifact),
    a = vm.arrays
  const buf = vm.exports.memory.buffer
  return {
    key,
    bits: new Uint32Array(buf, a.alive.byteOffset, (5 * N) / 32),
    body: new Float32Array(buf, a['body.x'].byteOffset, 4 * B),
    cost: a.cost,
    row: a.row,
    packed: vm.exports.scan,
    move_bodies: vm.exports.move,
    route: vm.exports.route,
  }
}
function same(key, a, b) {
  if (a.byteLength !== b.byteLength) throw Error(key + ' • разная длина')
  const x = new Uint8Array(a.buffer, a.byteOffset, a.byteLength),
    y = new Uint8Array(b.buffer, b.byteOffset, b.byteLength)
  for (let i = 0; i < x.length; i++)
    if (x[i] !== y[i])
      throw Error(key + ' • расхождение в байте ' + i + ': ' + x[i] + ' вместо ' + y[i])
}
export function prepare(candidates, data, expected) {
  const cases = []
  for (const c of candidates) {
    const add = (task, layout, fn, reset = () => {}) =>
      cases.push({ key: c.key, task, layout, fn, reset })
    c.cost.set(data.cost)
    c.bits.set(data.bits)
    if (c.scan) {
      c.flags.set(data.flags)
      c.scan()
      same(c.key + ' / flags', c.flags.subarray(N * 4), expected.visible)
      add('scan', 'byte', c.scan)
    }
    for (const mode of ['packed', 'manual'])
      if (c[mode]) {
        c.bits.fill(0, (N * 4) / 32)
        c[mode]()
        same(c.key + ' / ' + mode, c.bits.subarray((N * 4) / 32), expected.packed)
        add('scan', mode, c[mode])
      }
    const reset = () => c.body.set(data.body)
    const [x, y, t, k] = params
    const move = () => c.move_bodies(x, y, t, k)
    reset()
    move()
    same(c.key + ' / move 1', c.body, expected.one)
    for (let n = 1; n < 17; n++) move()
    same(c.key + ' / move 17', c.body, expected.many)
    add('move', 'f32', move, reset)
    cases.at(-1).verify = () => same(c.key + ' / move batch', c.body, expected.many)
    if (c.route() !== expected.row.at(-1)) throw Error(c.key + ' • ошибка в стоимости маршрута')
    same(c.key + ' / route', c.row, expected.row)
    add('route', 'i32', c.route)
  }
  return cases
}
const quantile = (sorted, p) => sorted[Math.round((sorted.length - 1) * p)]
export function summarize(samples) {
  const sorted = [...samples].sort((a, b) => a - b)
  return {
    median: quantile(sorted, 0.5),
    p05: quantile(sorted, 0.05),
    p95: quantile(sorted, 0.95),
    samples,
  }
}
let sink = 0
function measure(c, n) {
  c.reset()
  const t = performance.now()
  let out = 0
  for (let i = 0; i < n; i++) out ^= c.fn() | 0
  const elapsed = performance.now() - t
  sink ^= out
  return elapsed
}
export function runCases(cases, { ms = 30, rounds = 21, progress = () => {} } = {}) {
  const all = cases.map(c => {
    if (c.task === 'move') {
      for (let j = 0; j < 3; j++) measure(c, 17)
      c.verify()
      return { ...c, iters: 17, samples: [] }
    }
    let n = 1
    while (n < 524288 && measure(c, n) < ms / 3) n *= 2
    const per = measure(c, n) / n
    const iters = Math.min(524288, Math.max(1, Math.round(ms / Math.max(per, 0.000001))))
    measure(c, iters)
    return { ...c, iters, samples: [] }
  })
  let seed = 119
  for (let r = 0; r < rounds; r++) {
    // Randomise order independently each round; no candidate owns the warm-up slot.
    const order = all.slice()
    for (let i = order.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const j = seed % (i + 1)
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    for (const c of order) {
      c.samples.push((measure(c, c.iters) * 1000) / c.iters)
      c.verify?.()
    }
    progress(r + 1, rounds)
  }
  return all.map(({ key, task, layout, iters, samples }) => ({
    key,
    task,
    layout,
    iters,
    ...summarize(samples),
  }))
}
