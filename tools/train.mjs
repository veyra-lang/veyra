import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import { train, coach } from '../game/coach.mjs'
import { loadWeights } from '../src/index.mjs'
const sources = Object.fromEntries(
  ['flight', 'bot', 'policy', 'demonstrations'].map(k => [k, read('game/' + k + '.vey', 'utf8')]),
)
const { weights, ...report } = train(sources)
console.log(report, weights.f32.length, weights.int8.length)
const evaluator = coach(sources)
loadWeights(evaluator.v, 'Pilot', weights.int8)
report.extra = evaluator.evaluate(2, 1001, 100)
console.log('Additional 100 courses:', report.extra)
if (process.argv.includes('--save')) {
  mkdirSync('results', { recursive: true })
  const size = {}
  for (const [mode, bytes] of Object.entries(weights)) {
    size[mode] = bytes.length
    write('results/pilot-' + mode + '.vyn', bytes)
  }
  write('results/training.json', JSON.stringify({ ...report, size }, null, 2) + '\n')
}
