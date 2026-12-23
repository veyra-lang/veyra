// Plan a four-lane i32 reduction. Only loops without visible writes, traps or
// loop-carried values other than the named reductions are eligible.
const operators = new Set([
  '+',
  '-',
  '*',
  '&',
  '|',
  '^',
  '<<',
  '>>',
  '>>>',
  '==',
  '!=',
  '<',
  '>',
  '<=',
  '>=',
])
const builtins = new Set(['min', 'max', 'abs', 'sqr', 'popcnt'])
const shifts = new Set(['<<', '>>', '>>>'])
// A mask-select is useful when it unlocks SIMD. Keep the original branch
// in the scalar tail and in loops with dependencies or possible traps.
function conditional(s) {
  if (s.kind !== 'branch' || !s.test.pure || s.yes.length !== 1 || s.no.length > 1) return s
  const a = s.yes[0],
    b = s.no[0]
  if (
    a.kind !== 'set' ||
    a.a.kind !== 'read' ||
    a.a.sym.kind !== 'local' ||
    a.a.ty !== 'int' ||
    !a.x.pure
  )
    return s
  if (b && (b.kind !== 'set' || b.a.kind !== 'read' || b.a.sym !== a.a.sym || !b.x.pure)) return s
  const alt = b?.x ?? { ...a.a, pure: true }
  const yes = s.negate ? alt : a.x,
    no = s.negate ? a.x : alt
  return {
    kind: 'set',
    a: a.a,
    x: { kind: 'choose', test: s.test, yes, no, ty: 'int', t: s.test.t, pure: true },
  }
}
export function integerReduction(loop) {
  const { start, end, idx } = loop
  const body = loop.body.map(conditional)
  if (
    loop.pointwise ||
    start.kind !== 'num' ||
    end.kind !== 'num' ||
    loop.inclusive ||
    end.value - start.value < 12 ||
    body.length > 64 ||
    start.value < 0
  )
    return null
  const targets = new Set(),
    env = new Map(),
    reduced = new Set(),
    plan = []
  for (const s of body) {
    if (s.kind === 'init' && s.sym.ty === 'int') targets.add(s.sym)
    else if (
      s.kind === 'set' &&
      s.a.kind === 'read' &&
      s.a.ty === 'int' &&
      s.a.sym.kind === 'local'
    )
      targets.add(s.a.sym)
    else return null
  }
  let reads = 0,
    limit = 300
  // Return a loop-invariant offset expression with a coefficient for the lane ID.
  function affine(x) {
    if (--limit < 0) return null
    if (x.kind === 'num') return { coefficient: 0, expr: x }
    if (x.kind === 'read') {
      if (x.sym === idx) return { coefficient: 1, expr: x }
      if (!targets.has(x.sym)) return { coefficient: 0, expr: x }
      return env.get(x.sym)?.affine ?? null
    }
    if (x.kind !== 'binary' || !['+', '-', '*'].includes(x.op)) return null
    const l = affine(x.a),
      r = affine(x.b)
    if (!l || !r) return null
    if (x.op === '*' && (l.coefficient !== 0 || r.coefficient !== 0)) return null
    return {
      expr: { ...x, a: l.expr, b: r.expr },
      coefficient: l.coefficient + (x.op === '-' ? -1 : 1) * r.coefficient,
    }
  }
  function widen(x) {
    if (--limit < 0 || !x.pure || (x.ty !== 'int' && x.ty !== 'bool')) return null
    switch (x.kind) {
      case 'num':
        return x
      case 'read': {
        if (x.sym === idx) return { kind: 'induction' }
        if (!targets.has(x.sym)) return x
        const local = env.get(x.sym)
        return local ? { kind: 'slot', slot: local.slot } : null
      }
      case 'load': {
        if (!x.proved || x.arr.ty !== 'int') return null
        const offset = affine(x.index)
        if (!offset) return null
        if (offset.coefficient === 0) return { ...x, index: offset.expr, kind: 'broadcast' }
        if (offset.coefficient !== 1) return null
        reads++
        return { ...x, index: offset.expr }
      }
      case 'unary':
      case 'convert': {
        if (x.kind === 'convert' && x.x.ty !== 'bool') return null
        const val = widen(x.x)
        return val ? { ...x, x: val } : null
      }
      case 'binary': {
        if (
          x.op === '/' &&
          x.b.kind === 'num' &&
          x.b.value > 0 &&
          Number.isInteger(Math.log2(x.b.value))
        ) {
          const value = widen(x.a)
          return !value || x.b.value === 1
            ? value
            : { kind: 'quotient', value, shift: Math.log2(x.b.value) }
        }
        if (!operators.has(x.op)) return null
        if (shifts.has(x.op) && x.b.kind !== 'num') return null
        const a = widen(x.a),
          b = widen(x.b)
        return a && b ? { ...x, a, b } : null
      }
      case 'builtin': {
        if (!builtins.has(x.name)) return null
        const args = x.args.map(widen)
        return args.every(Boolean) ? { ...x, args } : null
      }
      case 'choose': {
        const test = widen(x.test),
          yes = widen(x.yes),
          no = widen(x.no)
        return test && yes && no ? { ...x, test, yes, no } : null
      }
      default:
        return null
    }
  }
  for (const s of body) {
    const dest = s.sym ?? s.a.sym
    const x = s.x
    if (reduced.has(dest)) return null
    const first = !env.has(dest)
    let op = null,
      term = x
    if (
      first &&
      x.kind === 'binary' &&
      ['+', '^', '|', '&'].includes(x.op) &&
      x.a.kind === 'read' &&
      x.a.sym === dest
    ) {
      op = x.op
      term = x.b
    } else if (
      first &&
      x.kind === 'builtin' &&
      ['min', 'max'].includes(x.name) &&
      x.args[0].kind === 'read' &&
      x.args[0].sym === dest
    ) {
      op = x.name
      term = x.args[1]
    }
    const value = widen(term)
    if (!value) return null
    const slot = plan.length
    if (op) reduced.add(dest)
    else env.set(dest, { slot, affine: affine(term) })
    plan.push({ op, dest, value, slot })
  }
  if (!reduced.size || !reads) return null
  return { plan, final: [...env].map(([dest, v]) => ({ dest, slot: v.slot })) }
}
