import variants from './gen/sheet.mjs'
import { engine, integer, finite } from './runtime.mjs'
const ops = ['', '+', '-', '*', '/', 'min', 'max']
/** A cell is a number or [operator, leftIndex, rightIndex]. Forward edges are valid. */
export function createSheet(cells) {
  const n = integer(cells.length, 1, 1048576)
  const { a, e, bytes } = engine(variants, n)
  const values = a['cell.value'],
    op = a['cell.op'],
    listeners = new Set()
  const check = i => integer(i, 0, n - 1, 'Cell')
  for (let i = 0; i < n; i++) {
    const x = cells[i]
    if (typeof x === 'number') {
      values[i] = finite(x)
      continue
    }
    if (!Array.isArray(x) || x.length !== 3 || ops.indexOf(x[0]) < 1)
      throw TypeError('Invalid formula at cell ' + i)
    op[i] = ops.indexOf(x[0])
    a['cell.a'][i] = check(x[1])
    a['cell.b'][i] = check(x[2])
  }
  if (!e.build(n)) throw RangeError('Cyclic formula dependency affecting cell ' + e.cycle.value)
  let notifying = false,
    version = 0
  function notify() {
    version++
    notifying = true
    const dirty = a.changed.subarray(0, e.writes.value)
    try {
      for (const listener of [...listeners]) listener(dirty)
    } finally {
      notifying = false
    }
    return dirty.length
  }
  function writable(index) {
    if (notifying) throw Error('Do not edit the sheet inside a subscriber.')
    if (op[check(index)]) throw TypeError('Cell ' + index + ' is a formula')
  }
  function set(index, value) {
    writable(index)
    if (Object.is(finite(value), values[index])) return 0
    values[index] = value
    a.queue[0] = index
    e.update(1)
    return notify()
  }
  function batch(edits) {
    const map = new Map()
    for (const [index, value] of edits) {
      writable(index)
      map.set(index, finite(value))
    }
    let size = 0
    for (const [index, value] of map) {
      if (Object.is(values[index], value)) continue
      a.queue[size++] = index
      values[index] = value
    }
    if (!size) return 0
    e.update(size)
    return notify()
  }
  return {
    bytes,
    length: n,
    get version() {
      return version
    },
    get: i => values[check(i)],
    snapshot: () => values.slice(0, n),
    set,
    batch,
    subscribe(fn) {
      if (typeof fn !== 'function') throw TypeError('Expected a listener')
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
}
