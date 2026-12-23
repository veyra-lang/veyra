import { instantiate, voxelWorld } from '../../src/index.mjs'

const keys = [
  'worldSeed',
  'creative',
  'canFly',
  'pickLevel',
  'glider',
  'daylight',
  'elapsed',
  'wind',
  'fallCount',
  'travel',
  'built',
  'harvested',
  'recipes',
  'grown',
  'salt',
  'px',
  'py',
  'pz',
  'yaw',
  'pitch',
  'edits',
]
const edits = ['x', 'y', 'z', 'old', 'id'].map(k => 'patch.' + k)
function encode(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 32768)
    s += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return btoa(s)
}
export function archive(vm, world) {
  const values = Object.fromEntries(keys.map(k => [k, vm.exports[k].value]))
  const garden = []
  for (let i = 0; i < 128; i++)
    if (vm.arrays['garden.seconds'][i] > 0)
      garden.push(['x', 'y', 'z', 'seconds'].map(k => vm.arrays['garden.' + k][i]))
  return JSON.stringify({
    format: 'skyloam.1',
    values,
    bag: [...vm.arrays.bag],
    garden,
    cells: encode(world.save()),
  })
}
export function restore(vm, json) {
  if (json.length > 3800000) throw Error('Oversize save')
  const s = JSON.parse(json)
  if (
    s?.format !== 'skyloam.1' ||
    !Array.isArray(s.bag) ||
    s.bag.length !== 26 ||
    !Array.isArray(s.garden) ||
    s.garden.length > 128
  )
    throw Error('Invalid save')
  const next = instantiate(vm.module),
    e = next.exports,
    a = next.arrays
  const w = voxelWorld(next, 'Land')
  const within = (v, l, h) => Number.isFinite(v) && v >= l && v <= h
  for (const name of keys) {
    const v = s.values[name]
    if (!within(v, -2147483648, 2147483647)) throw Error('Invalid ' + name)
    e[name].value = v
    if (e[name].value !== v) throw Error('Invalid precision')
  }
  for (const [k, min, max] of [
    ['px', 0.3, 159.7],
    ['py', 0, 99],
    ['pz', 0.3, 159.7],
    ['pitch', -1.6, 1.6],
    ['pickLevel', 1, 3],
    ['creative', 0, 1],
    ['canFly', 0, 1],
    ['glider', 0, 1],
    ['daylight', 0, 1],
    ['elapsed', 0, 1e8],
    ['wind', 0, 1],
  ]) {
    if (!within(e[k].value, min, max)) throw Error('Bad ' + k)
  }
  if (e.canFly.value && !e.creative.value) throw Error('Invalid flight mode')
  if (s.bag.some(v => !Number.isInteger(v) || v < 0 || v > 20000000)) throw Error('Bad inventory')
  a.bag.set(s.bag)
  for (const [i, row] of s.garden.entries()) {
    if (
      !Array.isArray(row) ||
      row.length !== 4 ||
      !row.every(Number.isFinite) ||
      !e.Land_inside(...row.slice(0, 3)) ||
      row[3] <= 0 ||
      row[3] > 18
    )
      throw Error('Bad plant')
    ;['x', 'y', 'z', 'seconds'].forEach((k, j) => (a['garden.' + k][i] = row[j]))
  }
  e.activeBeds.value = s.garden.length
  w.restore(Uint8Array.from(atob(s.cells), c => c.charCodeAt(0)))
  if (w.count(13) !== 3 || w.count(11) + w.count(12) + w.count(13) + w.count(14) > 8192)
    throw Error('Invalid device table')
  e.reindex()
  e.notice.value = 0
  if (
    e.Land_overlaps(
      e.px.value - 0.3,
      e.py.value + 0.01,
      e.pz.value - 0.3,
      e.px.value + 0.3,
      e.py.value + 1.77,
      e.pz.value + 0.3,
    )
  )
    e.home()
  const generation = vm.exports.revision.value + 1
  new Uint8Array(vm.exports.memory.buffer).set(new Uint8Array(e.memory.buffer))
  for (const g of vm.manifest.globals) vm.exports[g.name].value = e[g.name].value
  vm.exports.revision.value = generation
}
export class BrushLog {
  constructor(vm) {
    this.vm = vm
    this.clear()
  }
  clear() {
    this.undo = []
    this.redo = []
  }
  save(n) {
    if (n <= 0) return false
    this.undo.push(edits.map(k => this.vm.arrays[k].slice(0, n)))
    if (this.undo.length > 100) this.undo.shift()
    this.redo = []
    return true
  }
  apply(back = true) {
    const origin = back ? this.undo : this.redo,
      other = back ? this.redo : this.undo
    const action = origin.at(-1)
    if (!action) return false
    edits.forEach((k, i) => this.vm.arrays[k].set(action[i]))
    if (!this.vm.exports.replayStamp(action[0].length, back)) return false
    other.push(origin.pop())
    return true
  }
}
