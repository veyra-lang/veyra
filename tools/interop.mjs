import { load, loadWeights, saveSafeTensors, loadSafeTensors } from '../src/index.mjs'
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const root = '.tmp/interop/'
mkdirSync(root, { recursive: true })
const v = load(read('game/policy.vey', 'utf8'))
loadWeights(v, 'Pilot', read('results/pilot-f32.vyn'))
write(root + 'pilot.safetensors', saveSafeTensors(v, 'Pilot'))
execFileSync(process.env.PYTHON || 'python3', ['examples/interop.py'], { stdio: 'inherit' })
const expected = JSON.parse(read(root + 'predictions.json', 'utf8'))
let largest = 0
for (const [mode, file] of [
  ['original', null],
  ['changed', 'python'],
  ['half', 'half'],
]) {
  if (file) loadSafeTensors(v, 'Pilot', read(root + file + '.safetensors'))
  for (const [i, row] of [
    [0.15, 0.41, 0.5, 0.82],
    [-0.8, 0.13, 0.57, 0.6],
    [0, 0, 0.1, 1],
  ].entries()) {
    v.arrays.Pilot_input.set(row)
    v.call('Pilot_predict')
    largest = Math.max(largest, Math.abs(v.arrays.Pilot_output[0] - expected[mode][i]))
  }
}
assert.ok(largest < 1e-5)
console.log('SafeTensors: 9 predictions verified. Maximum absolute error', largest)
