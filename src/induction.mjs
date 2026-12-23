// Prove the range at the head of a guarded, unit-stride while. The sole
// write must be the final top-level statement. An early continue can skip it,
// but cannot invalidate the interval. Global bounds are never assumed stable.
function writes(body, sym) {
  for (const s of body) {
    if (
      (s.kind === 'set' && s.a.sym === sym) ||
      (s.kind === 'pair' && (s.a.sym === sym || s.b.sym === sym))
    )
      return true
    if (s.body && writes(s.body, sym)) return true
    if (s.yes && (writes(s.yes, sym) || writes(s.no, sym))) return true
  }
  return false
}
export function induction(s, env, changed) {
  const part = s.test.kind === 'binary' && s.test.op === '&&' ? s.test.a : s.test
  if (
    part.kind !== 'binary' ||
    part.a.kind !== 'read' ||
    part.a.ty !== 'int' ||
    part.a.sym.kind !== 'local'
  )
    return
  const sym = part.a.sym,
    initial = env.get(sym)
  if (!initial) return
  const edge = part.b
  const end =
    edge.kind === 'num'
      ? [edge.value, edge.value]
      : edge.kind === 'read' && edge.sym.kind === 'local' && !changed.has(edge.sym)
        ? env.get(edge.sym)
        : null
  if (!end) return
  const inc = part.op === '<' || part.op === '<=',
    dec = part.op === '>' || part.op === '>='
  if (!inc && !dec) return
  const last = s.body.at(-1)
  if (
    last?.kind !== 'set' ||
    last.a.sym !== sym ||
    last.x.kind !== 'binary' ||
    last.x.op !== (inc ? '+' : '-') ||
    last.x.a.sym !== sym ||
    last.x.b.kind !== 'num' ||
    last.x.b.value !== 1 ||
    writes(s.body.slice(0, -1), sym)
  )
    return
  const lo = inc ? initial[0] : end[0] + (part.op === '>' ? 1 : 0)
  const hi = dec ? initial[1] : end[1] - (part.op === '<' ? 1 : 0)
  if (lo > hi || (inc && hi >= 2147483647) || (dec && lo <= -2147483648)) return
  const greater = dec ? sym : edge.sym,
    lesser = inc ? sym : edge.sym
  return { sym, span: [lo, hi], greater, lesser, part }
}

// Unit-stride i32 maps and searches. A same-array read behind the traversal
// front would see a value written by an earlier lane, so decline those loops.
export function sweepPlan(s, guard, env) {
  const { part, sym, span } = guard
  const forward = part.op[0] === '<'
  const bound = part.b.kind === 'num' ? [part.b.value, part.b.value] : env.get(part.b.sym)
  if (!bound || bound[0] < 0 || bound[1] > 2147483640 || span[0] < 0 || span[1] - span[0] < 3)
    return
  const isIndex = q => q.kind === 'read' && q.sym === sym
  const wide = q => q.kind === 'load' && q.ty === 'int' && q.proved && q.arr.storage !== 'byte'
  const spec = {
    sym,
    forward,
    test: part,
    margin: (forward ? -1 : 1) * (part.op.length === 2 ? 3 : 4),
  }
  const fixed = q => q.kind === 'num' || (q.kind === 'read' && q.sym !== sym)
  if (part !== s.test) {
    const test = s.test.b
    if (
      !forward ||
      s.body.length !== 1 ||
      test.kind !== 'binary' ||
      test.op !== '!=' ||
      !wide(test.a) ||
      !isIndex(test.a.index)
    )
      return
    const rhs = test.b
    if (!fixed(rhs) && !(wide(rhs) && fixed(rhs.index))) return
    return { ...spec, search: true, arr: test.a.arr, needle: rhs }
  }
  if (s.body.length !== 2) return
  const [store] = s.body
  if (store.kind !== 'set' || !wide(store.a) || !isIndex(store.a.index)) return
  const target = store.a.arr
  function map(x) {
    if (!x.pure || x.ty !== 'int') return
    if (fixed(x)) return { scalar: x }
    if (wide(x)) {
      const idx = x.index
      if (isIndex(idx)) return { vector: x }
      if (fixed(idx) && x.arr !== target) return { scalar: x }
      if (idx.kind !== 'binary' || !isIndex(idx.a) || !fixed(idx.b)) return
      if (idx.op !== '+' && idx.op !== '-') return
      if (x.arr === target) {
        const range = idx.b.kind === 'num' ? [idx.b.value, idx.b.value] : env.get(idx.b.sym)
        if (!range || range[0] < 0 || idx.op !== (forward ? '+' : '-')) return
      }
      return { vector: x }
    }
    let op, l, r
    if (x.kind === 'binary' && ['+', '-', '*', '&', '|', '^'].includes(x.op)) {
      op = x.op
      l = map(x.a)
      r = map(x.b)
    } else if (x.kind === 'builtin' && ['min', 'max'].includes(x.name)) {
      op = x.name
      l = map(x.args[0])
      r = map(x.args[1])
    }
    if (l && r) return { op, l, r }
  }
  const value = map(store.x)
  if (value) return { ...spec, value, arr: target }
}
