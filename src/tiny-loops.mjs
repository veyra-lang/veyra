// Small, static loop expansion and scalar replacement. This runs on typed
// statements, so replacing an induction variable cannot capture a shadowed name.
const num = (t, v) => ({ kind: 'num', ty: 'int', value: v, t })
const ref = (sym, t) => ({ kind: 'read', sym, t, ty: sym.ty })
const assign = (a, x) => ({ kind: 'set', a, x })
const count = body =>
  body.reduce(
    (n, s) => n + 1 + (s.yes ? count(s.yes) + count(s.no) : 0) + (s.body ? count(s.body) : 0),
    0,
  )
const allowed = body =>
  body.every(
    s =>
      s.kind === 'set' ||
      (s.kind === 'branch' && allowed(s.yes) && allowed(s.no)) ||
      (s.kind === 'range' && !s.pointwise && allowed(s.body)),
  )
function clone(o, idx, val, refs = new Map()) {
  if (!o || typeof o !== 'object') return o
  if (o.kind === 'buffer' || o.kind === 'mask') return o
  if (o.kind === 'read' && o.sym === idx) return num(o.t, val)
  if (refs.has(o)) return refs.get(o)
  if (Array.isArray(o)) return o.map(x => clone(x, idx, val, refs))
  const n = {}
  refs.set(o, n)
  for (const key of Object.keys(o)) {
    n[key] = ['t', 'sym', 'arr', 'idx', 'mask', 'dest'].includes(key)
      ? o[key]
      : clone(o[key], idx, val, refs)
  }
  if (n.kind === 'binary' && n.ty === 'int' && n.a.kind === 'num' && n.b.kind === 'num') {
    const a = n.a.value,
      b = n.b.value
    if (n.op === '+') return num(n.t, (a + b) | 0)
    if (n.op === '-') return num(n.t, (a - b) | 0)
    if (n.op === '*') return num(n.t, Math.imul(a, b))
  }
  return n
}
function walk(o, fn, seen = new Set()) {
  if (!o || typeof o !== 'object' || seen.has(o)) return
  seen.add(o)
  if (Array.isArray(o)) {
    for (const s of o) walk(s, fn, seen)
    return
  }
  fn(o)
  for (const key of Object.keys(o))
    if (!['t', 'sym', 'arr', 'idx', 'mask', 'dest', 'cached'].includes(key)) walk(o[key], fn, seen)
}
export function specialize(mod, f) {
  if (mod.fuel || f.kernel) return
  let budget = 180
  function unroll(body) {
    const out = []
    for (const s of body) {
      if (
        s.kind === 'range' &&
        !s.pointwise &&
        s.start.kind === 'num' &&
        s.end.kind === 'num' &&
        allowed(s.body)
      ) {
        const n = s.end.value - s.start.value + (s.inclusive ? 1 : 0),
          amount = n * count(s.body)
        // Unroll small floating-point accumulations in source order. The
        // reduction order is observable and must not be reassociated.
        const smallReduction =
          s.body.length <= 2 &&
          s.body.every(
            a =>
              a.kind === 'set' &&
              a.a.kind === 'read' &&
              a.a.sym.kind === 'local' &&
              (a.a.ty === 'double' || a.a.ty === 'real') &&
              a.x.kind === 'binary' &&
              a.x.a.sym === a.a.sym &&
              a.x.pure,
          )
        if (n > 0 && n <= (smallReduction ? 32 : 8) && amount <= budget) {
          budget -= amount
          for (let i = 0; i < n; i++) out.push(...unroll(clone(s.body, s.idx, s.start.value + i)))
          continue
        }
      }
      if (s.body) s.body = unroll(s.body)
      if (s.yes) {
        s.yes = unroll(s.yes)
        s.no = unroll(s.no)
      }
      out.push(s)
    }
    return out
  }
  f.checked = unroll(f.checked)
  if (budget !== 180) mod.optimizations.push({ kind: 'unroll', fn: f.name, size: 180 - budget })
  if (f.checked.at(-1)?.kind !== 'return') return
  const stores = new Map(),
    skip = new Set()
  let blockers = 0,
    returns = 0
  walk(f.checked, o => {
    if (o.kind === 'return') returns++
    if (
      o.kind === 'call' ||
      o.kind === 'dot' ||
      o.kind === 'bits' ||
      o.kind === 'maskset' ||
      o.kind === 'while' ||
      (o.kind === 'binary' && o.ty === 'int' && ['/', '%'].includes(o.op))
    )
      blockers++
    if (o.kind === 'load' && o.arr.ty === 'int' && o.arr.storage !== 'byte') {
      if (o.index.kind !== 'num') {
        skip.add(o.arr)
        return
      }
      if (!stores.has(o.arr)) stores.set(o.arr, new Map())
      const table = stores.get(o.arr)
      table.set(o.index.value, o)
      if (table.size > 16) skip.add(o.arr)
    }
  })
  if (blockers || returns !== 1 || !stores.size) return
  // Only delay stores when *every* access in the function is proven non-trapping.
  if (f.canTrap) return
  const pre = [],
    post = [],
    replacements = new Map()
  for (const [a, table] of stores) {
    if (skip.has(a)) continue
    for (const [i, t] of table) {
      const sym = { kind: 'local', index: f.locals.length, mutable: true, ty: 'int' }
      f.locals.push(sym)
      replacements.set(a.name + ' ' + i, sym)
      const place = {
        kind: 'load',
        ty: 'int',
        arr: a,
        proved: true,
        pure: true,
        index: num(t.t, i),
        t: t.t,
      }
      pre.push({ kind: 'init', sym, x: place })
      post.push(assign(place, ref(sym, t.t)))
    }
  }
  if (!pre.length) return
  walk(f.checked, o => {
    if (o.kind !== 'load' || o.index.kind !== 'num') return
    const sym = replacements.get(o.arr.name + ' ' + o.index.value)
    if (sym) {
      o.kind = 'read'
      o.sym = sym
      delete o.cached
      delete o.index
      delete o.arr
    }
  })
  const ret = f.checked.pop()
  f.checked = [...pre, ...f.checked, ...post, ret]
  mod.optimizations.push({ kind: 'scalar-slots', fn: f.name, size: pre.length })
}

// If the temporary is private to compare-and-swap statements, use two
// branchless min/max operations. The two original values remain available.
export function compareExchange(f) {
  const reads = new Map(),
    uses = new Map()
  walk(f.checked, o => {
    if (o.kind === 'read') reads.set(o.sym, (reads.get(o.sym) || 0) + 1)
    if (o.kind === 'set' && o.a.kind === 'read') reads.set(o.a.sym, (reads.get(o.a.sym) || 0) - 1)
  })
  const found = []
  function visit(body) {
    for (const s of body) {
      if (s.body) visit(s.body)
      if (s.kind !== 'branch') continue
      visit(s.yes)
      visit(s.no)
      if (
        s.negate ||
        s.no.length ||
        s.yes.length !== 3 ||
        s.test.kind !== 'binary' ||
        !['>', '<'].includes(s.test.op)
      )
        continue
      const { a, b, t } = s.test,
        [m, p, q] = s.yes
      if (
        a.kind !== 'read' ||
        b.kind !== 'read' ||
        a.ty !== 'int' ||
        a.sym === b.sym ||
        !s.yes.every(
          k =>
            k.kind === 'set' &&
            k.a.kind === 'read' &&
            k.x.kind === 'read' &&
            k.a.sym.kind === 'local',
        )
      )
        continue
      const temp = m.a.sym
      if (
        a.sym === temp ||
        b.sym === temp ||
        m.x.sym !== a.sym ||
        p.a.sym !== a.sym ||
        p.x.sym !== b.sym ||
        q.a.sym !== b.sym ||
        q.x.sym !== temp
      )
        continue
      uses.set(temp, (uses.get(temp) || 0) + 1)
      found.push({ body, s, temp, t, a, b })
    }
  }
  visit(f.checked)
  for (const { body, s, temp, t, a, b } of found) {
    if (uses.get(temp) !== reads.get(temp)) continue
    const at = body.indexOf(s),
      tmp = ref(temp, t)
    const endpoint = low => ({
      kind: 'builtin',
      name: low ? 'min' : 'max',
      ty: 'int',
      args: [a, b],
      t,
    })
    body.splice(
      at,
      1,
      assign(tmp, endpoint(s.test.op === '>')),
      assign(b, endpoint(s.test.op === '<')),
      assign(a, tmp),
    )
  }
}
