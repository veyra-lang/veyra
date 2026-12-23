// Pack independent output columns. Within a lane the inner products use
// exactly the source order, including their first add and final rounding.
// The checked address expressions must advance by 0, 1, 1 respectively.
// No unchecked pointer arithmetic or reassociation of the inputs is needed.
export function matrixTile(loop) {
  function extent(s) {
    if (
      s?.kind !== 'range' ||
      s.pointwise ||
      s.inclusive ||
      s.start.kind !== 'num' ||
      s.start.value !== 0 ||
      s.end.kind !== 'num' ||
      s.end.value < 1
    )
      return 0
    return s.end.value
  }
  const n = extent(loop)
  if (n < 2 || loop.body.length !== 3) return
  const [reset, inner, write] = loop.body,
    k = extent(inner)
  if (!k || inner.body.length !== 1 || write.kind !== 'set' || write.a.kind !== 'load') return
  const acc =
    reset.kind === 'init'
      ? reset.sym
      : reset.kind === 'set' && reset.a.kind === 'read'
        ? reset.a.sym
        : null
  if (
    !acc ||
    acc.kind !== 'local' ||
    !['real', 'double'].includes(acc.ty) ||
    reset.x.kind !== 'num' ||
    write.x.kind !== 'read' ||
    write.x.sym !== acc
  )
    return
  const add = inner.body[0]
  if (
    add.kind !== 'set' ||
    add.a.kind !== 'read' ||
    add.a.sym !== acc ||
    add.x.kind !== 'binary' ||
    add.x.op !== '+' ||
    add.x.a.kind !== 'read' ||
    add.x.a.sym !== acc
  )
    return
  const term = add.x.b
  if (term.kind !== 'binary' || term.op !== '*') return
  const a = term.a,
    b = term.b,
    c = write.a
  for (const item of [a, b, c]) {
    if (item.kind !== 'load' || item.ty !== acc.ty || !item.proved || !item.index.pure) return
  }
  if (a.arr === c.arr || b.arr === c.arr) return
  function stride(x) {
    if (x.kind === 'num') return 0
    if (x.kind === 'read') return x.sym === acc ? NaN : x.sym === loop.idx ? 1 : 0
    if (x.kind === 'matrix')
      return stride(x.parts[0].index) * x.parts[1].arr.size + stride(x.parts[1].index)
    if (x.kind !== 'binary') return NaN
    const l = stride(x.a),
      r = stride(x.b)
    if (x.op === '*') return !l && !r && Number.isFinite(l + r) ? 0 : NaN
    if (x.op === '+') return l + r
    if (x.op === '-') return l - r
    return NaN
  }
  if (stride(a.index) !== 0 || stride(b.index) !== 1 || stride(c.index) !== 1) return
  const lanes = acc.ty === 'real' ? 4 : 2
  if (n < lanes) return
  const blocks = n >= 4 * lanes ? 4 : n >= 2 * lanes ? 2 : 1
  const width = blocks * lanes
  const end = n - (n % width)
  return {
    a,
    b,
    c,
    acc,
    lanes,
    blocks,
    width,
    k,
    end,
    initial: reset.x,
    expose: reset.kind === 'set',
    depth: inner.idx,
  }
}
