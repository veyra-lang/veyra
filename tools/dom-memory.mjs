// A reachability test for the renderer's private large-list workspace and
// state held by a stale dispatcher. Node GC plus a tiny host, no layout costs.
import { setImmediate as tick } from 'node:timers/promises'
import { writeFileSync as write } from 'node:fs'
import assert from 'node:assert/strict'
import { createRoot, createElement as h, useState, createRows } from '../packages/react/dom.mjs'

if (!global.gc) throw Error('Use node --expose-gc tools/dom-memory.mjs')
const count = 65536
const instance = WebAssembly.Instance,
  allocated = []
WebAssembly.Instance = class extends instance {
  constructor(...args) {
    super(...args)
    const memory = Object.values(this.exports).find(v => v instanceof WebAssembly.Memory)
    if (memory)
      allocated.push({ buffer: new WeakRef(memory.buffer), bytes: memory.buffer.byteLength })
  }
}
const doc = { createElement: () => new Host() }
class Host {
  ownerDocument = doc
  namespaceURI = 'http://www.w3.org/1999/xhtml'
  getRootNode() {
    return this
  }
  appendChild() {}
  insertBefore() {}
  moveBefore() {}
  replaceChildren() {}
}
async function collect() {
  for (let i = 0; i < 5; i++) {
    await tick()
    global.gc()
  }
}
const retained = []
const summary = []
async function run(kind) {
  const closed = kind === 'columns' ? createRows(new Host()) : createRoot(new Host())
  retained.push(closed)
  const start = allocated.length
  if (kind === 'columns') {
    const a = Int32Array.from({ length: count }, (_, i) => i)
    closed.columns(a, a)
    closed.columns(a.reverse(), a)
  } else {
    const items = Array.from({ length: count }, (_, i) =>
      h('i', { key: kind === 'string' ? String(i) : i }, i),
    )
    closed.render(items)
    closed.render(items.reverse())
  }
  closed.unmount()
  await collect()
  const owned = allocated.slice(start)
  const bytes = owned.reduce((total, x) => total + x.bytes, 0)
  assert.ok(bytes > 0)
  const alive = owned.reduce((total, x) => total + (x.buffer.deref() ? x.bytes : 0), 0)
  summary.push({ kind, allocatedWasmBytes: bytes, retainedWasmBytes: alive })
  assert.equal(alive, 0, kind)
}
try {
  for (const kind of ['integer', 'string', 'columns']) await run(kind)
} finally {
  WebAssembly.Instance = instance
}
let stale, state
function Counter() {
  const [v, set] = useState(() => new Uint8Array(4 << 20))
  state = new WeakRef(v)
  stale = set
  return h('span', null, v.length)
}
function release() {
  const root = createRoot(new Host())
  root.render(h(Counter))
  root.unmount()
}
release()
await collect()
const remainingStateBytes = state.deref()?.byteLength ?? 0
assert.equal(remainingStateBytes, 0)
stale(1)
assert.ok(retained.every(root => typeof root.unmount === 'function'))
const result = {
  when: new Date().toISOString(),
  node: process.version,
  rows: count,
  summary,
  stateBytes: 4 << 20,
  remainingStateBytes,
  scope:
    'Node with forced collection and a minimal DOM host. Holds all three unmounted roots and the stale state setter. Measures reachability of large private Wasm buffers and one state value, excluding the shared small-list caches and process memory.',
}
write('results/dom-memory.json', JSON.stringify(result, null, 2) + '\n')
console.log(summary, remainingStateBytes, 'retained bytes in the state value')
