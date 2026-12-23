import { fail, Diagnostic } from './parser.mjs'

const math = new Map(
  Object.entries({
    sin: 1,
    cos: 1,
    tan: 1,
    tanh: 1,
    asin: 1,
    acos: 1,
    atan: 1,
    atan2: 2,
    pow: 2,
    exp: 1,
    log: 1,
    log2: 1,
    log10: 1,
  }),
)
const floats = new Map(
  Object.entries({
    sqrt: 1,
    floor: 1,
    ceil: 1,
    trunc: 1,
    round: 1,
    fract: 1,
    mix: 3,
    sat: 1,
    smooth: 1,
  }),
)
const numeric = new Map(Object.entries({ abs: 1, min: 2, max: 2, clamp: 3, sqr: 1 }))
const integers = new Set(['popcnt', 'clz', 'ctz'])
const casts = new Set(['real', 'double', 'bool', 'int'])
const builtins = new Set([
  ...math.keys(),
  ...floats.keys(),
  ...numeric.keys(),
  ...integers,
  ...casts,
  'count',
  'memory',
  'dot',
  'floatBits',
  'fromBits',
])
const comparisons = new Set(['<', '>', '<=', '>=', '==', '!='])
const bitOps = new Set(['&', '|', '^', '<<', '>>', '>>>', '%'])
const num = (t, ty, value) => ({ kind: 'num', t, ty, value })
const read = (t, sym) => ({ kind: 'read', t, ty: sym.ty, sym })
const int = (t, n) => num(t, 'int', n)
const norm = (ty, n) =>
  ty === 'real'
    ? Math.fround(n)
    : ty === 'int'
      ? n | 0
      : ty === 'bool'
        ? +(typeof n === 'boolean' ? n : n !== 0)
        : n
const isFloat = t => t === 'real' || t === 'double'
const coalesceType = (a, b) => (a && a !== 'decimal' ? a : b && b !== 'decimal' ? b : a || b)
// A bounded edit distance avoids surprising costs on generated identifiers.
function similar(name, scopes) {
  if (name.length > 48) return
  let best = 3,
    pick,
    count = 0
  for (const scope of [...scopes].reverse().concat([builtins]))
    for (const word of scope.keys()) {
      if (++count > 1024) return pick
      if (Math.abs(name.length - word.length) >= best) continue
      let row = Array.from({ length: word.length + 1 }, (_, i) => i)
      for (let i = 0; i < name.length; i++) {
        const next = [i + 1]
        for (let j = 0; j < word.length; j++)
          next.push(Math.min(row[j + 1] + 1, next[j] + 1, row[j] + (name[i] !== word[j])))
        row = next
      }
      const distance = row.at(-1)
      if (distance < best && distance <= Math.ceil(name.length / 3)) {
        pick = word
        best = distance
      }
    }
  return pick
}
function wrong(t, expected, ty) {
  fail(
    t,
    `Expected ${expected}, got ${ty}.` +
      (ty !== 'void' ? ` Convert explicitly with ${expected}(…).` : ''),
    'V2101',
  )
}
function requireType(x, ty) {
  if (ty && x.ty !== ty) wrong(x.t, ty, x.ty)
  return x
}
const binEval = {
  '+': (x, y) => x + y,
  '-': (x, y) => x - y,
  '*': (x, y) => x * y,
  '/': (x, y) => x / y,
  '%': (x, y) => x % y,
  '&': (x, y) => x & y,
  '|': (x, y) => x | y,
  '^': (x, y) => x ^ y,
  '<<': (x, y) => x << y,
  '>>': (x, y) => x >> y,
  '>>>': (x, y) => x >>> y,
  '<': (x, y) => x < y,
  '>': (x, y) => x > y,
  '<=': (x, y) => x <= y,
  '>=': (x, y) => x >= y,
  '==': (x, y) => x === y,
  '!=': (x, y) => x !== y,
  '&&': (x, y) => x && y,
  '||': (x, y) => x || y,
}
function binary(t, op, a, b) {
  const ty = a.ty
  requireType(b, ty)
  if (op === '&&' || op === '||') requireType(a, 'bool')
  else if (bitOps.has(op)) requireType(a, 'int')
  else if (ty === 'bool' && op !== '==' && op !== '!=')
    fail(t, `Operator ${op} is not defined for bool.`)
  const out = comparisons.has(op) ? 'bool' : ty
  if (a.kind === 'num' && b.kind === 'num') {
    const x = a.value,
      y = b.value
    // Do not turn a trapping division into a compile-time error on an untaken branch.
    if (!(
      ty === 'int' &&
      (((op === '/' || op === '%') && !y) || (op === '/' && x === -2147483648 && y === -1))
    )) {
      const n = ty === 'int' && op === '*' ? Math.imul(x, y) : binEval[op](x, y)
      return num(t, out, norm(out, n))
    }
  }
  return { kind: 'binary', op, t, a, b, ty: out }
}
// Borrow the checker itself when declarations need compile-time values
// before lowering. This keeps casts, conditionals and i32 wrapping identical.
export function constantScope() {
  return check([], {}, true)
}
function constant(x) {
  if (x.kind !== 'num') fail(x.t, 'Expected a compile-time constant.')
  return x
}
function maskExpr(x, mask, resolve) {
  const t = x.t
  if (x.kind === 'id') {
    const s = resolve(t)
    if (s.kind !== 'mask' || s.size !== mask.size)
      fail(t, `Expected a mask of length ${mask.size}.`)
    return { kind: 'mask', sym: s }
  }
  if (x.kind === 'unary' && ['~', '!'].includes(x.op))
    return { kind: 'not', a: maskExpr(x.x, mask, resolve) }
  if (x.kind === 'binary' && ['&', '|', '^'].includes(x.op))
    return { kind: x.op, a: maskExpr(x.a, mask, resolve), b: maskExpr(x.b, mask, resolve) }
  fail(t, 'Use &, |, ^ or ! for masks. Index a mask to get one bit.')
}
function exits(body, loopOK = false) {
  return body.some(
    s =>
      s.kind === 'return' ||
      (loopOK && ['break', 'continue'].includes(s.kind)) ||
      (s.kind === 'branch' && exits(s.yes, loopOK) && exits(s.no, loopOK)),
  )
}
// Conservative closed integer intervals. Stop at any possible i32 wrap.
function bounds(x) {
  if (x.ty !== 'int') return null
  if (x.kind === 'num') return [x.value, x.value]
  if (x.kind === 'read' && x.sym.range != null) return [x.sym.min ?? 0, x.sym.range - 1]
  if (x.kind !== 'binary' || !['+', '-', '*'].includes(x.op)) return null
  const l = bounds(x.a),
    r = bounds(x.b)
  if (!l || !r) return null
  const all = l.flatMap(a => r.map(b => binEval[x.op](a, b)))
  const lo = Math.min(...all),
    hi = Math.max(...all)
  return lo >= -2147483648 && hi <= 2147483647 ? [lo, hi] : null
}
function vExpr(x, idx, vars) {
  if (x.ty !== 'real') return false
  switch (x.kind) {
    case 'num':
      return true
    case 'read':
      return !vars.has(x.sym) || vars.get(x.sym)
    case 'load':
      return x.proved && x.index.kind === 'read' && x.index.sym === idx
    case 'unary':
      return x.op === '-' && vExpr(x.x, idx, vars)
    case 'binary':
      return ['+', '-', '*', '/'].includes(x.op) && vExpr(x.a, idx, vars) && vExpr(x.b, idx, vars)
    case 'builtin':
      return (
        [
          'sqrt',
          'abs',
          'min',
          'max',
          'sqr',
          'clamp',
          'sat',
          'mix',
          'smooth',
          'floor',
          'ceil',
          'trunc',
          'round',
          'fract',
        ].includes(x.name) && x.args.every(a => vExpr(a, idx, vars))
      )
    default:
      return false
  }
}
// Straight-line, single-index, non-aliasing column operations can run four lanes at once.
// Never widen a branch, a call, a reduction or a cross-row read.
function canWiden(body, idx) {
  const vars = new Map()
  let writes = 0
  for (const s of body) {
    if (s.kind === 'init' && vExpr(s.x, idx, vars)) vars.set(s.sym, true)
    else if (
      s.kind === 'set' &&
      s.a.kind === 'load' &&
      vExpr(s.a, idx, vars) &&
      vExpr(s.x, idx, vars)
    )
      writes++
    else return false
  }
  return writes > 0
}
export function check(defs, options, constantPass = false) {
  const global = new Map(),
    scopes = [global]
  const mod = {
    states: [],
    funcs: [],
    imports: [],
    arrays: [],
    fields: [],
    bytes: 0,
    options,
    optimizations: [],
  }
  let fn = null,
    depth = 0
  const defined = t => {
    for (let i = scopes.length - 1; i >= 0; i--)
      if (scopes[i].has(t.text)) return scopes[i].get(t.text)
    const candidate = similar(t.text, scopes)
    fail(
      t,
      `Unknown name ${t.text}.`,
      'V2102',
      candidate ? `Did you mean ${candidate}?` : undefined,
    )
  }
  function bind(t, sym) {
    const scope = scopes.at(-1)
    if (scope.has(t.text) || (scopes.length === 1 && builtins.has(t.text)))
      fail(t, `The name ${t.text} is already in use.`)
    scope.set(t.text, sym)
    return sym
  }
  function local(t, ty, mutable = false, range = null) {
    const s = { name: t?.text, kind: 'local', ty, mutable, range, index: fn.locals.length }
    fn.locals.push(s)
    if (t) bind(t, s)
    return s
  }
  function mask(t) {
    const m = defined(t)
    if (m.kind !== 'mask') fail(t, 'Expected a mask.')
    return m
  }
  function access(x) {
    const t = x.t
    if (x.kind === 'index' && x.a.kind === 'id') {
      if (x.third) fail(x.t, 'Three indices require a voxel world.')
      const arr = defined(x.a.t)
      if (arr.kind === 'mask' || arr.kind === 'buffer')
        return { arr, index: x.index, second: x.second }
      fail(t, 'Only buffers, masks, tensors and fields take an index.')
    }
    if (x.kind === 'member' && x.a.kind === 'id') {
      const obj = defined(x.a.t)
      if (constantPass && x.prop === 'capacity' && obj.capacity != null)
        return { len: obj.capacity }
      if (x.prop === 'len' && obj.size != null) return { len: obj.size }
      if (obj.shape?.length === 2 && ['rows', 'cols'].includes(x.prop))
        return { len: obj.shape[x.prop === 'rows' ? 0 : 1] }
      if (obj.kind === 'row') {
        if (x.prop === 'index') return { idx: obj.idx }
        const arr = obj.field.cols.get(x.prop)
        if (!arr) fail(t, `${obj.field.name} has no field ${x.prop}.`)
        return { arr, idx: obj.idx }
      }
    }
    if (x.kind === 'member' && x.a.kind === 'index' && x.a.a.kind === 'id') {
      const obj = defined(x.a.a.t)
      if (x.a.second) fail(x.a.t, 'A field takes a single index.')
      if (obj.kind !== 'field') fail(t, 'Expected a field.')
      const arr = obj.cols.get(x.prop)
      if (!arr) fail(t, `${obj.name} has no field ${x.prop}.`)
      return { arr, index: x.a.index }
    }
    fail(t, 'Expected data[i], cars[i].x, car.x or data.len.')
  }
  // An untyped literal takes its precision from the nearest typed operand.
  function hint(x) {
    switch (x.kind) {
      case 'num':
        return x.type === 'integer' ? null : x.type
      case 'id':
        return defined(x.t).ty
      case 'index':
      case 'member':
        return access(x).arr?.ty || 'int'
      case 'unary':
        return x.op === '!' ? 'bool' : x.op === '~' ? 'int' : hint(x.x)
      case 'binary':
        return comparisons.has(x.op) || ['&&', '||'].includes(x.op)
          ? 'bool'
          : bitOps.has(x.op)
            ? 'int'
            : coalesceType(hint(x.a), hint(x.b))
      case 'match':
        return x.arms.reduce((h, a) => coalesceType(h, hint(a.value)), null)
      case 'choose':
        return coalesceType(hint(x.yes), hint(x.no))
      case 'call': {
        const name = x.name
        if (casts.has(name)) return name
        if (name === 'dot' || name === 'fromBits') return 'real'
        if (name === 'floatBits') return 'int'
        if (integers.has(name) || name === 'count') return 'int'
        if (math.has(name) || floats.has(name) || numeric.has(name)) {
          const h = x.args.reduce((v, a) => coalesceType(v, hint(a.x)), null)
          return !h && !numeric.has(name) ? 'decimal' : h
        }
        return defined(x.t).ty
      }
    }
  }
  const choose = (h, want, fallback = 'int') =>
    h === 'decimal'
      ? want === 'double'
        ? 'double'
        : 'real'
      : h || (want && want !== 'bool' ? want : fallback)
  function call(x, want) {
    if (constantPass && x.args.length === 1 && x.args[0].x.kind === 'text') {
      const bytes = new TextEncoder().encode(x.args[0].x.value)
      if (x.name === 'utf8len') return int(x.t, bytes.length)
      if (x.name === 'byteAt' && bytes.length === 1) return int(x.t, bytes[0])
    }
    const { name, t, args } = x
    if (name === 'dot') {
      const slice = args.length === 5
      if ((!slice && args.length !== 2) || args.some(a => a.label))
        fail(t, 'Expected dot(a, b) or dot(a, start, b, start, length).')
      function arrayAt(i) {
        const ast = args[i].x
        if (ast.kind !== 'id') fail(ast.t, 'Expected a tensor or real buffer.')
        const s = defined(ast.t)
        if (s.kind !== 'buffer' || s.ty !== 'real') fail(ast.t, 'Expected a tensor or real buffer.')
        return s
      }
      const a = arrayAt(0),
        b = arrayAt(slice ? 2 : 1)
      if (
        !slice &&
        (a.size !== b.size || String(a.shape ?? [a.size]) !== String(b.shape ?? [b.size]))
      )
        fail(t, 'dot operands must have the same shape.')
      const len = slice ? constant(expr(args[4].x, 'int')).value : a.size
      if (len < 1 || len > a.size || len > b.size) fail(t, 'Invalid dot slice length.')
      function offset(pos, s) {
        const val = slice ? expr(args[pos].x, 'int') : int(t, 0)
        if (val.kind === 'num' && (val.value < 0 || val.value > s.size - len))
          fail(val.t, 'dot slice exceeds the buffer.')
        return val
      }
      mod.optimizations.push({
        fn: fn?.name,
        line: t.line,
        kind: options.simd && len >= 4 ? 'dot4' : 'dot',
        size: len,
      })
      return { kind: 'dot', t, ty: 'real', a, b, len, left: offset(1, a), right: offset(3, b) }
    }
    if (builtins.has(name) && name !== 'memory') {
      const arity = math.get(name) || floats.get(name) || numeric.get(name) || 1
      if (args.length !== arity || args.some(a => a.label))
        fail(t, `${name} expects ${arity} positional arguments.`)
      if (name === 'floatBits' || name === 'fromBits') {
        const ty = name === 'floatBits' ? 'int' : 'real'
        return {
          kind: 'builtin',
          t,
          name,
          ty,
          args: [expr(args[0].x, ty === 'int' ? 'real' : 'int')],
        }
      }
      if (name === 'count') {
        if (args[0].x.kind !== 'id') fail(t, 'Expected the name of a mask.')
        return { kind: 'count', t, ty: 'int', mask: mask(args[0].x.t) }
      }
      if (casts.has(name)) {
        const val = expr(args[0].x)
        if (val.ty === name) return val
        if (val.kind === 'num') {
          const v =
            name === 'int' ? Math.min(2147483647, Math.max(-2147483648, val.value)) : val.value
          return num(t, name, norm(name, v))
        }
        return { kind: 'convert', t, ty: name, x: val }
      }
      const ty = integers.has(name) ? 'int' : choose(hint(x), want)
      if (ty === 'bool' || (!integers.has(name) && !numeric.has(name) && !isFloat(ty)))
        fail(t, `${name} expects a ${numeric.has(name) ? 'numeric' : 'floating-point'} value.`)
      const checked = args.map(a => expr(a.x, ty))
      if (math.has(name)) {
        let sym = mod.imports.find(f => f.ty === ty && f.name === name)
        if (!sym) {
          sym = { name, ty, index: mod.imports.length, params: checked.map(() => ({ ty })) }
          mod.imports.push(sym)
        }
        return { kind: 'call', t, ty, sym, args: checked }
      }
      return { kind: 'builtin', t, name, ty, args: checked }
    }
    const sym = defined(t)
    if (sym.kind !== 'fn') fail(t, `${name} is not a function.`)
    const ordered = Array(sym.params.length).fill(null),
      original = []
    let named = false
    for (let i = 0; i < args.length; i++) {
      const { x: arg, label } = args[i]
      if (!label && named) fail(arg.t, 'All arguments after a named argument must be named.')
      named ||= !!label
      const j = label ? sym.params.findIndex(p => p.id.text === label.text) : i
      if (!sym.params[j])
        fail(
          label || arg.t,
          label ? `${name} has no parameter named ${label.text}.` : 'Too many arguments.',
        )
      if (ordered[j]) fail(label || arg.t, 'Argument supplied twice.')
      original.push(j)
      ordered[j] = expr(arg, sym.params[j].ty)
    }
    for (const [j, p] of sym.params.entries()) {
      if (!ordered[j]) {
        if (!p.defaultValue) fail(t, `Missing ${p.id.text} in call to ${name}.`)
        ordered[j] = p.defaultValue
      }
    }
    const reorder = original.some((v, i) => i > 0 && v < original[i - 1])
    return { kind: 'call', t, ty: sym.ty, sym, args: ordered, order: reorder ? original : null }
  }
  function infer(x, want) {
    const t = x.t
    switch (x.kind) {
      case 'num': {
        const ty = choose(hint(x), want)
        if (
          ty === 'int' &&
          ((x.value > 0x7fffffff && (!/^0[xXbB]/.test(t.text) || x.value > 0xffffffff)) ||
            x.value < -2147483648)
        )
          fail(t, 'Number does not fit in int.')
        const v = norm(ty, x.value)
        if (!Number.isFinite(v)) fail(t, `Number is too large for ${ty}.`)
        return num(t, ty, v)
      }
      case 'id': {
        const sym = defined(t)
        if (sym.kind === 'const') return num(t, sym.ty, sym.value)
        if (['local', 'state'].includes(sym.kind)) return read(t, sym)
        fail(t, `${t.text} denotes a ${sym.kind}. Use an index, a field or a call.`)
        break
      }
      case 'index':
      case 'member': {
        const { len, arr, idx, index: source, second } = access(x)
        if (len != null) return int(t, len)
        if (!arr) return read(t, idx)
        if (second && arr.shape?.length !== 2) fail(second.t, 'Two indices require a matrix.')
        if (arr.shape?.length === 2) {
          if (!second) fail(t, 'Specify both row and column of ' + arr.name + '.')
          const parts = [source, second].map((ast, i) => {
            const index = expr(ast, 'int'),
              size = arr.shape[i],
              span = bounds(index)
            if (index.kind === 'num' && (index.value < 0 || index.value >= size))
              fail(index.t, 'Tensor index out of bounds on axis ' + i + '.')
            return {
              index,
              arr: { size, name: arr.name + ' axis ' + i },
              proved: !!span && span[0] >= 0 && span[1] < size,
            }
          })
          const index = { kind: 'matrix', parts, t, ty: 'int' }
          return { kind: 'load', t, ty: arr.ty, arr, index, proved: true }
        }
        const index = idx ? read(t, idx) : expr(source, 'int')
        if (index.kind === 'num' && (index.value < 0 || index.value >= arr.size))
          fail(
            index.t,
            `Index ${index.value} is out of bounds for ${arr.name}. Expected 0 through ${arr.size - 1}.`,
          )
        const span = bounds(index)
        const proved = !!span && span[0] >= 0 && span[1] < arr.size
        return { kind: 'load', t, ty: arr.ty, arr, index, proved }
      }
      case 'unary': {
        const { op } = x
        if (
          op === '-' &&
          x.x.kind === 'num' &&
          x.x.type === 'integer' &&
          x.x.value === 2147483648 &&
          !isFloat(want)
        )
          return int(t, -2147483648)
        const a = expr(x.x, op === '!' ? 'bool' : op === '~' ? 'int' : want)
        if (a.ty === 'bool' && op !== '!') fail(t, 'Expected a number.')
        if (op === '+') return a
        if (a.kind === 'num')
          return num(t, a.ty, norm(a.ty, op === '-' ? -a.value : op === '!' ? !a.value : ~a.value))
        return { kind: 'unary', t, ty: a.ty, op, x: a }
      }
      case 'binary': {
        const { op } = x
        const h = coalesceType(hint(x.a), hint(x.b))
        const ty =
          op === '&&' || op === '||'
            ? 'bool'
            : bitOps.has(op)
              ? 'int'
              : choose(h, comparisons.has(op) ? null : want)
        return binary(t, op, expr(x.a, ty), expr(x.b, ty))
      }
      case 'call':
        return call(x, want)
      case 'choose': {
        const test = expr(x.test, 'bool'),
          ty = choose(hint(x), want)
        const yes = expr(x.yes, ty),
          no = expr(x.no, ty)
        return test.kind === 'num'
          ? test.value
            ? yes
            : no
          : { kind: 'choose', t, ty, test, yes, no }
      }
      case 'match': {
        const key = expr(x.key),
          ty = choose(hint(x), want)
        const seen = new Set()
        const arms = x.arms.map(a => {
          const pat = a.pat ? constant(expr(a.pat, key.ty)) : null
          if (pat && seen.has(pat.value)) fail(pat.t, 'Duplicate match case.')
          if (pat) seen.add(pat.value)
          return { pat, value: expr(a.value, ty) }
        })
        return { kind: 'match', t, ty, key, arms }
      }
    }
    if (x.kind === 'text')
      fail(t, 'Use a string literal with utf8len, byteAt, textAt or writeText.')
    fail(t, 'Unknown expression.')
  }
  function expr(x, want = null, allowVoid = false) {
    const e = infer(x, want)
    if (e.ty === 'void' && !allowVoid) fail(x.t, 'This function returns no value.')
    return requireType(e, want)
  }
  function place(x) {
    if (!['id', 'index', 'member'].includes(x.kind))
      fail(x.t, 'An assignment needs a mutable variable, a field or an indexed element.')
    const a = expr(x)
    if (a.kind === 'load' || (a.kind === 'read' && a.sym.mutable)) return a
    fail(x.t, 'Cannot change an immutable value. Use var or state for mutable data.')
  }
  function scoped(body, before, loop = false) {
    scopes.push(new Map())
    if (before) before()
    if (loop) depth++
    const out = body.map(s => {
      if (!options.debug) return statement(s)
      const vars = new Map()
      for (const scope of scopes.slice(1))
        for (const [name, v] of scope) {
          if (v.kind === 'local') vars.set(name, v)
          else if (v.kind === 'row') vars.set(name + '.index', v.idx)
        }
      return { ...statement(s), t: s.t, visible: [...vars] }
    })
    if (loop) depth--
    scopes.pop()
    return out
  }
  function statement(s) {
    const { kind, t } = s
    switch (kind) {
      case 'assert':
        return { kind, t, test: expr(s.test, 'bool') }
      case 'let':
      case 'var': {
        const x = expr(s.x, s.ty)
        return { kind: 'init', sym: local(s.id, x.ty, kind === 'var'), x }
      }
      case 'set': {
        if (s.a.kind === 'id' && defined(s.a.t).kind === 'mask') {
          const dest = mask(s.a.t)
          if (!['=', '&=', '|=', '^='].includes(s.op)) fail(t, 'Invalid mask operator.')
          const term = maskExpr(s.x, dest, defined)
          const value =
            s.op === '=' ? term : { kind: s.op[0], a: { kind: 'mask', sym: dest }, b: term }
          mod.optimizations.push({
            fn: fn.name,
            line: t.line,
            kind: options.simd && !options.fuel ? 'mask128' : 'mask32',
            size: dest.size,
          })
          return { kind: 'maskset', dest, value }
        }
        const a = place(s.a)
        const x = expr(s.x, a.ty)
        if (t.transfer) {
          const { src, dest, count, bytes, append } = t.transfer
          const find = name => defined({ ...t, text: name })
          return {
            kind,
            a,
            x,
            t,
            transfer: {
              src: src && find(src),
              dest: find(dest),
              count: count && find(count),
              append,
              bytes,
            },
          }
        }
        if (s.op === '=') return { kind, a, x }
        // Reference the already computed address for compound assignments.
        const prev = a.kind === 'load' ? { ...a, cached: a } : a
        return { kind, a, x: binary(t, s.op.slice(0, -1), prev, x), compound: true }
      }
      case 'pair': {
        const a = place(s.a),
          b = place(s.b)
        if (a.kind !== 'read' || b.kind !== 'read' || a.sym === b.sym)
          fail(t, 'Parallel assignment requires two distinct variables.')
        return { kind, a, b, x: expr(s.x, a.ty), y: expr(s.y, b.ty) }
      }
      case 'return': {
        if (fn.ty === 'void' && s.x) fail(t, 'Specify a return type after ->.')
        if (fn.ty !== 'void' && !s.x) fail(t, `Put a ${fn.ty} value on the same line as return.`)
        return { kind, x: s.x ? expr(s.x, fn.ty) : null }
      }
      case 'discard':
        return { kind, x: expr(s.x, null, true) }
      case 'branch': {
        const test = expr(s.test, 'bool'),
          yes = scoped(s.yes),
          no = scoped(s.no)
        if (s.guard && !exits(yes, true))
          fail(t, 'A guard must end with return, continue or break.')
        return { kind, test, yes, no, negate: s.negate }
      }
      case 'while':
        return { kind, test: expr(s.test, 'bool'), body: scoped(s.body, null, true) }
      case 'break':
      case 'continue':
        if (!depth) fail(t, `${kind} requires a loop.`)
        return { kind }
      case 'range': {
        const start = expr(s.start, 'int'),
          end = expr(s.end, 'int')
        const range =
          start.kind === 'num' && start.value >= 0 && end.kind === 'num'
            ? end.value + (s.inclusive ? 1 : 0)
            : null
        let idx
        const body = scoped(
          s.body,
          () => {
            idx = local(s.id, 'int', false, range)
            if (range != null) idx.min = start.value
          },
          true,
        )
        return { kind, start, end, inclusive: s.inclusive, idx, body }
      }
      case 'bits': {
        const m = mask(s.mask)
        let idx
        const body = scoped(
          s.body,
          () => {
            idx = local(s.id, 'int', false, m.size)
          },
          true,
        )
        return { kind, mask: m, idx, body }
      }
      case 'each': {
        const field = defined(s.field)
        if (field.kind !== 'field')
          fail(s.field, 'Use a field declaration for the rows of an each loop.')
        const idx = local(null, 'int', false, field.size)
        const body = scoped(s.body, () => bind(s.id, { kind: 'row', idx, field }), true)
        const pointwise = canWiden(body, idx)
        const vector = options.simd && !options.fuel && field.size >= 4 && pointwise
        mod.optimizations.push({
          fn: fn.name,
          line: t.line,
          kind: vector ? 'f32x4' : 'scalar',
          size: field.size,
        })
        return {
          kind: 'range',
          idx,
          start: int(t, 0),
          end: int(t, field.size),
          body,
          vector,
          pointwise,
        }
      }
      default:
        fail(t, 'Unknown statement.')
    }
  }
  function array(name, ty, size, isMask, t, byte = false) {
    const offset = Math.ceil(mod.bytes / 16) * 16
    const bytes = isMask ? Math.ceil(size / 128) * 16 : size * (byte ? 1 : ty === 'double' ? 8 : 4)
    if (offset + bytes > options.maxBytes)
      fail(t, `Storage exceeds the ${options.maxBytes} byte limit.`)
    mod.bytes = offset + bytes
    const arr = {
      name,
      ty,
      kind: isMask ? 'mask' : 'buffer',
      size,
      offset,
      bytes,
      ...(byte ? { storage: 'byte' } : {}),
    }
    mod.arrays.push(arr)
    return arr
  }
  for (const [name, value] of [
    ['pi', Math.PI],
    ['tau', Math.PI * 2],
  ])
    global.set(name, { kind: 'const', ty: 'real', value: Math.fround(value) })
  if (constantPass) {
    function readInt(x) {
      try {
        return constant(expr(x, 'int')).value
      } catch (e) {
        if (!(e instanceof Diagnostic)) throw e
      }
    }
    function record(d) {
      const name = d.id.text
      try {
        if (d.kind === 'const') {
          const val = constant(expr(d.x, d.ty))
          global.set(name, { kind: 'const', ty: val.ty, value: val.value })
        } else if (d.kind === 'tensor') {
          const shape = d.dims.map(readInt)
          if (shape.every(Number.isInteger))
            global.set(name, { kind: d.kind, size: shape.reduce((a, b) => a * b, 1), shape })
        } else if (d.size) {
          const value = readInt(d.size)
          if (value !== undefined)
            global.set(
              name,
              ['list', 'ring', 'text'].includes(d.kind)
                ? { kind: d.kind, capacity: value }
                : { kind: d.kind, size: value },
            )
        }
      } catch (e) {
        // The normal pass owns diagnostics for expressions that have not
        // been lowered yet, including references to generated declarations.
        if (!(e instanceof Diagnostic)) throw e
      }
    }
    return { readInt, record }
  }
  for (const def of defs) {
    const { id, kind, ty } = def,
      name = id.text
    if (kind === 'fn') {
      let optional = false
      const params = def.params.map(p => {
        if (!p.init && optional) fail(p.id, 'Parameters with defaults must come last.')
        optional ||= !!p.init
        return { ...p, defaultValue: p.init ? constant(expr(p.init, p.ty)) : null }
      })
      const f = bind(id, { ...def, name, params, locals: [] })
      mod.funcs.push(f)
    } else if (kind === 'state' || kind === 'const') {
      const val = constant(expr(def.x, ty))
      const sym = bind(id, {
        name,
        kind,
        ty: val.ty,
        value: val.value,
        mutable: kind === 'state',
        index: mod.states.length,
      })
      if (kind === 'state') mod.states.push(sym)
    } else {
      const size = constant(expr(def.size, 'int')).value
      if (size <= 0) fail(id, 'The length must be positive.')
      if (kind === 'field') {
        const cols = new Map()
        for (const f of def.fields) {
          if (cols.has(f.id.text) || f.id.text === 'index')
            fail(f.id, 'This field name is already in use.')
          cols.set(f.id.text, array(name + '.' + f.id.text, f.ty, size, false, id))
        }
        mod.fields.push(bind(id, { kind, name, size, cols }))
      } else {
        const a = bind(
          id,
          array(name, kind === 'mask' ? 'bool' : ty, size, kind === 'mask', id, def.byte),
        )
        if (def.shape) a.shape = def.shape
      }
    }
  }
  for (const f of mod.funcs) {
    fn = f
    f.checked = scoped(f.body, () => {
      for (const p of f.params) local(p.id, p.ty)
    })
    if (f.ty !== 'void' && !exits(f.checked))
      fail(f.id, `${f.name} must return ${f.ty} on every path.`)
  }
  mod.funcs.forEach((f, i) => (f.index = mod.imports.length + i))
  return mod
}
