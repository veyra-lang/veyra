import { load, saveWeights, loadWeights } from '../src/index.mjs'

export function coach(sources, opts = {}) {
  const v = load(
    ['flight', 'bot', 'policy', 'demonstrations'].map(k => ({
      name: k + '.vey',
      source: sources[k],
    })),
    opts,
  )
  const e = v.exports
  function evaluate(which, first = 101, count = 8) {
    const hits = e.evaluate(which, first, count)
    return {
      hits,
      total: 24 * count,
      clean: e.testClean.value,
      wins: e.testWins.value,
      courses: count,
      mse: e.testError.value,
    }
  }
  function save() {
    return { f32: saveWeights(v, 'Pilot'), int8: saveWeights(v, 'Pilot', 'int8') }
  }
  return { v, e, evaluate, save }
}
export const rates = [
  0.043, 0.034, 0.028, 0.024, 0.021, 0.018, 0.014, 0.011, 0.009, 0.007, 0.005, 0.003,
]
export function train(sources, notify = () => {}, opts = {}) {
  const start = performance.now()
  const run = coach(sources, opts),
    { e } = run
  const samples = e.collect(812)
  const teacher = run.evaluate(0),
    before = run.evaluate(1)
  const collectMs = performance.now() - start
  const history = [],
    at = performance.now()
  for (const [epoch, rate] of rates.entries()) {
    const loss = e.learn(4096, rate)
    history.push(loss)
    notify({ epoch: epoch + 1, loss, samples })
  }
  const trainMs = performance.now() - at
  const weights = run.save()
  const full = run.evaluate(1),
    compact = run.evaluate(2)
  return {
    samples,
    history,
    teacher,
    before,
    full,
    compact,
    weights,
    trainMs,
    collectMs,
    updates: rates.length * 4096,
    parameters: run.v.manifest.networks[0].parameters,
  }
}
export function brain(code, bytes, opts = {}) {
  const v = load(code, { file: 'policy.vey', ...opts })
  const mode = loadWeights(v, 'Pilot', bytes)
  return {
    v,
    mode,
    steer(state, arrays) {
      const j = state.gate.value
      v.exports.steer(
        arrays['ring.x'][j] - state.x.value,
        arrays['ring.y'][j] - state.y.value,
        state.vx.value,
        state.vy.value,
        state.nextDistance(),
        state.speed.value,
        mode === 'int8',
      )
      return [v.exports.commandX.value, v.exports.commandY.value]
    },
  }
}
