// Integrity first. Every implementation must return the expected value on four fixtures
// and again at the end of each batch. Time is reported in nanoseconds per invocation.
export function candidate(name, vm) {
  const arrays = vm.arrays || vm
  return { name, code: vm.exports || vm, arrays }
}
export function wasmCandidate(name, ex) {
  const arrays = {}
  for (const [j, key] of Array.from('abrtxyzw').entries()) {
    const Type = j < 4 ? Int32Array : Float64Array
    arrays[key] = new Type(ex.memory.buffer, ex.ptr(j), 4096)
  }
  return { name, code: ex, arrays }
}
export function prime(c, data) {
  const { a, b, x, y } = c.arrays
  a.set(data.a)
  b.set(data.b)
  for (let i = 0; i < 4096; i++) {
    x[i] = a[i] / 256
    y[i] = b[i] / 256
  }
}
export function verify(meta, idx, c, input, v) {
  const wanted = input.results[idx]
  const tolerance = meta.kind === 'double' ? 1e-8 * Math.max(1, Math.abs(wanted)) : 0
  if (!Number.isFinite(v) || Math.abs(v - wanted) > tolerance)
    throw Error(`${c.name} • ${meta.title} • ${input.seed}: ${v} expected ${wanted}`)
}
let sink = 0
export function webSuite(tasks, fixtures, impl, rounds, ms, onRound = () => {}) {
  const n = tasks.length,
    timed = fixtures.at(-1)
  for (const data of fixtures) {
    for (const c of impl) {
      prime(c, data)
      for (let j = 0; j < n; j++) verify(tasks[j], j, c, data, c.code['task' + j]())
    }
  }
  const slots = tasks.map((m, i) =>
    impl.map(c => {
      const f = c.code['task' + i]
      function measure(reps) {
        let last = 0
        const t = performance.now()
        for (let k = 0; k < reps; k++) last = f()
        const elapsed = performance.now() - t
        sink += last
        verify(m, i, c, timed, last)
        return elapsed
      }
      let iters = 1
      while (measure(iters) < ms * 0.3 && iters < 131072) iters *= 2
      const batch = Math.min(
        500000,
        Math.max(1, Math.round((ms * iters) / Math.max(0.00001, measure(iters)))),
      )
      measure(batch)
      return { i, key: c.name, batch, samples: [], measure }
    }),
  )
  const starts = tasks.map(() => new Uint16Array(impl.length))
  for (let r = 0; r < rounds; r++) {
    for (let j = 0; j < n; j++) {
      const index = (47 * j + 17 * r) % n,
        group = slots[index]
      const first = (index + r) % impl.length
      starts[index][first]++
      for (let k = 0; k < impl.length; k++) {
        const s = group[(first + k) % impl.length]
        s.samples.push((s.measure(s.batch) * 1e6) / s.batch)
      }
    }
    onRound(r + 1)
  }
  if (
    starts.some(a => Math.max(...a) - Math.min(...a) > 1 || a.reduce((p, x) => p + x, 0) !== rounds)
  )
    throw Error('Unbalanced execution order')
  return slots.flat().map(({ measure, ...r }) => r)
}
