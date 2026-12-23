import { u, literal, codeOf } from './binary.mjs'

// The checker only hands us monomorphic trees. Any missing opcode is a compiler bug.
const relation = ['==', '!=', '<', '>', '<=', '>=']
const intOps = {
  '+': 0x6a,
  '-': 0x6b,
  '*': 0x6c,
  '/': 0x6d,
  '%': 0x6f,
  '&': 0x71,
  '|': 0x72,
  '^': 0x73,
  '<<': 0x74,
  '>>': 0x75,
  '>>>': 0x76,
  '==': 0x46,
  '!=': 0x47,
  '<': 0x48,
  '>': 0x4a,
  '<=': 0x4c,
  '>=': 0x4e,
  popcnt: 0x69,
  clz: 0x67,
  ctz: 0x68,
}
const floatOps = {
  abs: 0x8b,
  neg: 0x8c,
  ceil: 0x8d,
  floor: 0x8e,
  trunc: 0x8f,
  round: 0x90,
  sqrt: 0x91,
  '+': 0x92,
  '-': 0x93,
  '*': 0x94,
  '/': 0x95,
  min: 0x96,
  max: 0x97,
}
const wideOps = {
  ceil: 0x67,
  floor: 0x68,
  trunc: 0x69,
  round: 0x6a,
  abs: 0xe0,
  neg: 0xe1,
  sqrt: 0xe3,
  '+': 0xe4,
  '-': 0xe5,
  '*': 0xe6,
  '/': 0xe7,
  min: 0xe8,
  max: 0xe9,
}
const getTy = ty => (ty === 'double' ? 3 : 2)
const loadCode = { int: 0x28, bool: 0x28, real: 0x2a, double: 0x2b }
const storeCode = { int: 0x36, bool: 0x36, real: 0x38, double: 0x39 }

export function emit(mod, f) {
  const b = []
  const op = (...bytes) => b.push(...bytes)
  const simd = (n, ...rest) => op(0xfd, ...u(n), ...rest)
  const i32 = n => op(...literal('int', n))
  const get = s => op(s.kind === 'state' ? 0x23 : 0x20, ...u(s.index))
  const set = s => op(s.kind === 'state' ? 0x24 : 0x21, ...u(s.index))
  const tee = s => op(0x22, ...u(s.index))
  const tmp = ty => {
    const v = { kind: 'local', index: f.locals.length, ty }
    f.locals.push(v)
    return v
  }
  const increment = (v, amount) => {
    get(v)
    i32(amount)
    op(0x6a)
    set(v)
  }
  let wide = false,
    laneVars = new Map(),
    laneCols = new Map(),
    dirty = new Set(),
    delta = 0
  // In a proven pointwise loop a written column cannot alias another column.
  // Cache it in a v128 local for this group of rows, and store it once at the end.
  function column(arr) {
    if (!laneCols.has(arr)) laneCols.set(arr, tmp('v128'))
    return laneCols.get(arr)
  }
  const temp = ty => tmp(wide ? 'v128' : ty)
  function lit(ty, n) {
    if (wide && ty === 'real') {
      const bytes = literal(ty, n).slice(1)
      simd(12, ...bytes, ...bytes, ...bytes, ...bytes)
    } else op(...literal(ty, n))
  }
  function arithmetic(ty, name) {
    if (wide && ty === 'real') {
      if (!(name in wideOps)) throw Error('SIMD ' + name)
      return simd(wideOps[name])
    }
    if (ty === 'bool' || ty === 'int') {
      if (!(name in intOps)) throw Error('i32 ' + name)
      return op(intOps[name])
    }
    const cmp = relation.indexOf(name)
    if (cmp >= 0) return op((ty === 'real' ? 0x5b : 0x61) + cmp)
    if (!(name in floatOps)) throw Error('float ' + name)
    op(floatOps[name] + (ty === 'real' ? 0 : 14))
  }
  let current
  const debug = mod.debug
  function argument(v) {
    if (typeof v === 'number') {
      op(...literal('double', v))
      return
    }
    get(v)
    if (v.ty === 'int' || v.ty === 'bool') op(0xb7)
    if (v.ty === 'real') op(0xbb)
  }
  function stop(t, code, left = 0, right = 0, extra = {}, site) {
    if (debug) {
      for (const [, v] of current?.visible || []) {
        argument(v)
        op(0x10, ...u(debug.value))
      }
      i32(site ?? debug.site(f, current, t, code, extra))
      argument(left)
      argument(right)
      op(0x10, ...u(debug.trap))
    }
    op(0x00)
  }
  function transfer(s) {
    const { src, dest, append, count, bytes } = s.transfer
    const n = () => {
      if (count) get(count)
      else i32(bytes.length)
    }
    const start = () => {
      if (append) get(s.a.sym)
      else i32(0)
    }
    // Imported hosts can access raw globals. Validate both spans even when
    // they were not produced by a Veyra collection operation.
    if (count) {
      n()
      i32(src.size)
      op(0x4b, 0x04, 0x40)
      stop(s.t, 'V3001', count, src.size, { buffer: src.name })
      op(0x0b)
    }
    if (append) {
      start()
      i32(dest.size)
      op(0x4b, 0x04, 0x40)
      stop(s.t, 'V3001', s.a.sym, dest.size, { buffer: dest.name })
      op(0x0b)
    }
    n()
    i32(dest.size)
    start()
    op(0x6b, 0x4b, 0x04, 0x40)
    stop(s.t, 'V3001', count ?? bytes.length, dest.size, { buffer: dest.name })
    op(0x0b)
    if (mod.fuel) {
      get(mod.fuel)
      n()
      op(0x48, 0x04, 0x40)
      i32(0)
      set(mod.fuel)
      stop(s.t, 'V3004')
      op(0x0b)
      get(mod.fuel)
      n()
      op(0x6b)
      set(mod.fuel)
    }
    if (src) {
      start()
      i32(dest.offset)
      op(0x6a)
      i32(src.offset)
      n()
      op(0xfc, 0x0a, 0x00, 0x00)
    } else {
      for (let j = 0; j < bytes.length; j++) {
        start()
        i32(bytes[j])
        op(0x3a, 0x00, ...u(dest.offset + j))
      }
    }
  }
  function assertStatement(s) {
    const x = s.test
    if (debug && x.kind === 'binary' && relation.includes(x.op)) {
      const a = tmp(x.a.ty),
        b = tmp(x.b.ty)
      expr(x.a)
      tee(a)
      expr(x.b)
      tee(b)
      arithmetic(x.a.ty, x.op)
      op(0x45, 0x04, 0x40)
      stop(s.t, s.t.collection ? 'V3005' : 'V3003', a, b, {
        op: x.op,
        ty: x.a.ty,
        collection: s.t.collection,
      })
      op(0x0b)
    } else {
      expr(x)
      op(0x45, 0x04, 0x40)
      if (s.t?.collection && mod.collectionFault) {
        i32(s.t.collection.site)
        set(mod.collectionFault)
      }
      stop(s.t, 'V3003')
      op(0x0b)
    }
  }
  function tick() {
    if (!mod.fuel) return
    get(mod.fuel)
    i32(0)
    op(0x4c, 0x04, 0x40)
    stop(null, 'V3004')
    op(0x0b)
    get(mod.fuel)
    i32(1)
    op(0x6b)
    set(mod.fuel)
  }
  function checkedIndex(x) {
    expr(x.index)
    if (!x.proved) {
      // The unsigned comparison also rejects negative indices.
      const saved = tmp('int')
      tee(saved)
      i32(x.arr.size)
      op(0x4f, 0x04, 0x40)
      stop(x.index.t, 'V3001', saved, x.arr.size, { buffer: x.arr.name ?? 'slice' })
      op(0x0b)
      get(saved)
    }
  }
  function address(x, save = false) {
    if (x.cached && x.cached.addr) return get(x.cached.addr)
    checkedIndex(x)
    if (x.arr.storage !== 'byte') {
      i32(getTy(x.ty))
      op(0x74)
    }
    if (save && !wide) {
      x.addr = tmp('int')
      tee(x.addr)
    }
  }
  function bitIndex(x) {
    if (x.cached && x.cached.bit) return x.cached.bit
    const n = tmp('int')
    checkedIndex(x)
    set(n)
    return n
  }
  function bitAddr(n) {
    get(n)
    i32(5)
    op(0x76)
    i32(2)
    op(0x74)
  }
  function load(x) {
    if (x.arr.kind === 'mask') {
      const n = bitIndex(x)
      bitAddr(n)
      op(0x28, 2, ...u(x.arr.offset))
      get(n)
      op(0x76)
      i32(1)
      op(0x71)
      return
    }
    if (wide && laneCols.has(x.arr)) return get(laneCols.get(x.arr))
    address(x)
    if (wide) {
      simd(0, 4, ...u(x.arr.offset + delta))
      tee(column(x.arr))
    } else {
      if (x.arr.storage === 'byte') op(0x2d, 0, ...u(x.arr.offset))
      else op(loadCode[x.ty], getTy(x.ty), ...u(x.arr.offset))
      if (x.ty === 'bool') op(0x45, 0x45)
    }
  }
  function write(s) {
    const { a, x } = s
    if (a.kind === 'read') {
      expr(x)
      set(a.sym)
      return
    }
    const off = u(a.arr.offset)
    if (a.arr.kind === 'mask') {
      const idx = (a.bit = bitIndex(a)),
        value = tmp('int')
      expr(x)
      set(value)
      // Read the word after evaluating the RHS, which could set a neighbouring bit.
      bitAddr(idx)
      bitAddr(idx)
      op(0x28, 2, ...off)
      i32(1)
      get(idx)
      op(0x74)
      i32(-1)
      op(0x73, 0x71)
      get(value)
      op(0x45, 0x45)
      get(idx)
      op(0x74, 0x72, 0x36, 2, ...off)
      return
    }
    if (wide) {
      expr(x)
      set(column(a.arr))
      dirty.add(a.arr)
      return
    }
    address(a, s.compound)
    expr(x)
    if (a.arr.storage === 'byte') op(0x3a, 0, ...off)
    else op(storeCode[a.ty], getTy(a.ty), ...off)
  }
  function convert(x) {
    expr(x.x)
    const from = x.x.ty,
      ty = x.ty
    if (ty === 'bool') {
      lit(from, 0)
      arithmetic(from, '!=')
    } else if (ty === 'int') {
      if (from !== 'bool') op(0xfc, from === 'real' ? 0 : 2) // trunc_sat_s
    } else if (ty === 'real') op(from === 'double' ? 0xb6 : 0xb2)
    else op(from === 'real' ? 0xbb : 0xb7)
  }
  function builtin({ name, ty, args }) {
    const [x, y, z] = args
    const calc = n => arithmetic(ty, n)
    const constant = n => lit(ty, n)
    const minmax = n => {
      if (ty !== 'int') return calc(n)
      const l = tmp('int'),
        r = tmp('int')
      set(r)
      tee(l)
      get(r)
      get(l)
      get(r)
      calc(n === 'min' ? '<' : '>')
      op(0x1b)
    }
    expr(x)
    switch (name) {
      case 'floatBits':
        op(0xbc)
        break
      case 'fromBits':
        op(0xbe)
        break
      case 'min':
      case 'max':
        expr(y)
        minmax(name)
        break
      case 'clamp':
        expr(y)
        minmax('max')
        expr(z)
        minmax('min')
        break
      case 'sat':
        constant(0)
        calc('max')
        constant(1)
        calc('min')
        break
      case 'sqr': {
        const a = temp(ty)
        tee(a)
        get(a)
        calc('*')
        break
      }
      case 'mix': {
        const a = temp(ty)
        tee(a)
        expr(y)
        get(a)
        calc('-')
        expr(z)
        calc('*')
        calc('+')
        break
      }
      case 'smooth': {
        const a = temp(ty)
        constant(0)
        calc('max')
        constant(1)
        calc('min')
        tee(a)
        get(a)
        calc('*')
        constant(3)
        constant(2)
        get(a)
        calc('*')
        calc('-')
        calc('*')
        break
      }
      case 'fract': {
        const a = temp(ty)
        tee(a)
        get(a)
        calc('floor')
        calc('-')
        break
      }
      case 'abs':
        if (ty === 'int') {
          const a = tmp('int')
          tee(a)
          get(a)
          i32(31)
          op(0x75, 0x73)
          get(a)
          i32(31)
          op(0x75, 0x6b)
        } else calc(name)
        break
      default:
        calc(name)
    }
  }
  // A fixed reduction tree is shared by vector and scalar builds. Each lane
  // accumulates its own subsequence before a pairwise horizontal reduction.
  function dot(x) {
    const { a, b, left, right, len } = x
    const lanes = len >= 4
    const useWide = lanes && mod.options.simd
    function base(arr, start) {
      const s = tmp('int')
      checkedIndex({
        arr: { size: arr.size - len + 1, name: arr.name + ' slice' },
        index: start,
        proved: start.kind === 'num',
      })
      i32(2)
      op(0x74)
      set(s)
      return s
    }
    const l = base(a, left),
      r = base(b, right),
      end = len - (len % 4)
    const p = tmp('int')
    const sums = useWide ? [tmp('v128')] : Array.from({ length: 4 }, () => tmp('real'))
    const total = tmp('real')
    i32(0)
    set(p)
    function loadPair(off, widePair) {
      for (const [ptr, arr] of [
        [l, a],
        [r, b],
      ]) {
        get(ptr)
        get(p)
        op(0x6a)
        if (widePair) simd(0, 2, ...u(arr.offset + off))
        else op(0x2a, 2, ...u(arr.offset + off))
      }
      if (widePair) simd(0xe6)
      else op(0x94)
    }
    if (lanes) {
      for (const v of sums) {
        lit('real', 0)
        if (useWide) simd(19)
        set(v)
      }
      op(0x03, 0x40)
      tick()
      sums.forEach((v, i) => {
        get(v)
        loadPair(i * 4, useWide)
        if (useWide) simd(0xe4)
        else op(0x92)
        set(v)
      })
      get(p)
      i32(16)
      op(0x6a)
      tee(p)
      i32(end * 4)
      op(0x49, 0x0d, 0, 0x0b)
      for (let j = 0; j < 4; j++) {
        if (useWide) {
          get(sums[0])
          simd(31, j)
        } else get(sums[j])
        if (j % 2 === 1) op(0x92)
      }
      op(0x92)
    } else lit('real', 0)
    set(total)
    for (let i = 0; i < len - end; i++) {
      get(total)
      loadPair(i * 4, false)
      op(0x92)
      set(total)
    }
    get(total)
  }
  function expr(x) {
    switch (x.kind) {
      case 'num':
        lit(x.ty, x.value)
        break
      case 'dot':
        dot(x)
        break
      case 'matrix':
        checkedIndex(x.parts[0])
        i32(x.parts[1].arr.size)
        op(0x6c)
        checkedIndex(x.parts[1])
        op(0x6a)
        break
      case 'read':
        if (wide && laneVars.has(x.sym)) get(laneVars.get(x.sym))
        else {
          get(x.sym)
          if (wide && x.ty === 'real') simd(19)
        }
        break
      case 'load':
        load(x)
        break
      case 'unary':
        if (x.op === '-' && x.ty === 'int') {
          i32(0)
          expr(x.x)
          op(0x6b)
        } else {
          expr(x.x)
          if (x.op === '!') op(0x45)
          else if (x.op === '~') {
            i32(-1)
            op(0x73)
          } else arithmetic(x.ty, 'neg')
        }
        break
      case 'binary':
        expr(x.a)
        if (x.op === '&&' || x.op === '||') {
          op(0x04, 0x7f)
          if (x.op === '&&') expr(x.b)
          else i32(1)
          op(0x05)
          if (x.op === '||') expr(x.b)
          else i32(0)
          op(0x0b)
        } else if (debug && x.ty === 'int' && (x.op === '/' || x.op === '%')) {
          const left = tmp('int'),
            right = tmp('int')
          tee(left)
          expr(x.b)
          tee(right)
          get(right)
          op(0x45)
          if (x.op === '/') {
            get(left)
            i32(-2147483648)
            op(0x46)
            get(right)
            i32(-1)
            op(0x46, 0x71, 0x72)
          }
          op(0x04, 0x40)
          stop(x.t, 'V3002', left, right, { op: x.op })
          op(0x0b)
          arithmetic('int', x.op)
        } else {
          expr(x.b)
          arithmetic(x.a.ty, x.op)
        }
        break
      case 'call': {
        if (x.order) {
          const locals = new Map()
          for (const i of x.order) {
            const l = tmp(x.args[i].ty)
            expr(x.args[i])
            set(l)
            locals.set(i, l)
          }
          x.args.forEach((v, i) => (locals.has(i) ? get(locals.get(i)) : expr(v)))
        } else x.args.forEach(expr)
        op(0x10, ...u(x.sym.index))
        break
      }
      case 'builtin':
        builtin(x)
        break
      case 'convert':
        convert(x)
        break
      case 'choose':
        expr(x.test)
        op(0x04, codeOf[x.ty])
        expr(x.yes)
        op(0x05)
        expr(x.no)
        op(0x0b)
        break
      case 'match': {
        const l = tmp(x.key.ty)
        expr(x.key)
        set(l)
        for (const arm of x.arms) {
          if (arm.pat) {
            get(l)
            expr(arm.pat)
            arithmetic(x.key.ty, '==')
            op(0x04, codeOf[x.ty])
            expr(arm.value)
            op(0x05)
          } else expr(arm.value)
        }
        for (let i = 1; i < x.arms.length; i++) op(0x0b)
        break
      }
      case 'count': {
        const sum = tmp('int')
        i32(0)
        set(sum)
        words(x.mask, word => {
          get(sum)
          get(word)
          op(0x69, 0x6a)
          set(sum)
        })
        get(sum)
        break
      }
      default:
        throw Error(x.kind)
    }
  }
  // Loop over 32-bit words. Bits outside the declared logical length are unobservable.
  function words(mask, visit) {
    const p = tmp('int'),
      w = tmp('int'),
      last = ((mask.size - 1) >>> 5) * 4
    i32(0)
    set(p)
    op(0x02, 0x40, 0x03, 0x40)
    tick()
    get(p)
    op(0x28, 2, ...u(mask.offset))
    if (mask.size % 32) {
      i32(-1 >>> (32 - (mask.size % 32)))
      i32(-1)
      get(p)
      i32(last)
      op(0x46, 0x1b, 0x71)
    }
    set(w)
    visit(w, p)
    increment(p, 4)
    get(p)
    i32(last)
    op(0x4d, 0x0d, 0, 0x0b, 0x0b)
  }
  function bits(s) {
    words(s.mask, (w, p) => {
      op(0x02, 0x40, 0x03, 0x40)
      get(w)
      op(0x45, 0x0d, 1)
      get(p)
      i32(3)
      op(0x74)
      get(w)
      op(0x68, 0x6a)
      set(s.idx)
      get(w)
      get(w)
      i32(1)
      op(0x6b, 0x71)
      set(w)
      tick()
      statements(s.body, { cont: 0, stop: 3 })
      op(0x0c, 0, 0x0b, 0x0b)
    })
  }
  function maskset({ dest, value }) {
    const vec = mod.options.simd && !mod.options.fuel,
      step = vec ? 16 : 4,
      p = tmp('int')
    const length = vec ? dest.bytes : Math.ceil(dest.size / 32) * 4
    const unroll = !mod.options.fuel && length % (step * 4) === 0 ? 4 : 1
    function term(x, offset) {
      if (x.kind === 'mask') {
        get(p)
        const off = u(x.sym.offset + offset)
        if (vec) simd(0, 4, ...off)
        else op(0x28, 2, ...off)
      } else if (x.kind === 'not') {
        term(x.a, offset)
        if (vec) simd(77)
        else {
          i32(-1)
          op(0x73)
        }
      } else if (vec && x.kind === '&' && x.b.kind === 'not') {
        term(x.a, offset)
        term(x.b.a, offset)
        simd(79)
      } else {
        term(x.a, offset)
        term(x.b, offset)
        if (vec) simd({ '&': 78, '|': 80, '^': 81 }[x.kind])
        else op(intOps[x.kind])
      }
    }
    i32(0)
    set(p)
    op(0x03, 0x40)
    tick()
    for (let i = 0; i < unroll; i++) {
      const delta = step * i
      get(p)
      term(value, delta)
      const off = u(dest.offset + delta)
      if (vec) simd(11, 4, ...off)
      else op(0x36, 2, ...off)
    }
    get(p)
    i32(step * unroll)
    op(0x6a)
    tee(p)
    i32(length)
    op(0x49, 0x0d, 0, 0x0b)
    if (dest.size % 32) {
      const tail = u(dest.offset + ((dest.size - 1) >>> 5) * 4)
      i32(0)
      i32(0)
      op(0x28, 2, ...tail)
      i32(-1 >>> (32 - (dest.size % 32)))
      op(0x71, 0x36, 2, ...tail)
    }
    for (let i = Math.ceil(dest.size / 32) * 4; i < length; i += 4) {
      i32(0)
      i32(0)
      op(0x36, 2, ...u(dest.offset + i))
    }
  }
  // Values are packed only across independent rows. The last lane is copied
  // back for assigned scratch locals so a caller can inspect them after the loop.
  function reduce(s) {
    const { plan, final } = s.reduction,
      { idx } = s
    const registers = plan.map(() => tmp('v128')),
      end = s.end.value - ((s.end.value - s.start.value) % 4)
    const vop = {
      '+': 174,
      '-': 177,
      '*': 181,
      '&': 78,
      '|': 80,
      '^': 81,
      '<<': 171,
      '>>': 172,
      '>>>': 173,
      '==': 55,
      '!=': 56,
      '<': 57,
      '>': 59,
      '<=': 61,
      '>=': 63,
      min: 182,
      max: 184,
      abs: 160,
    }
    function vector(x) {
      switch (x.kind) {
        case 'slot':
          get(registers[x.slot])
          return
        case 'num':
          i32(x.ty === 'bool' ? -x.value : x.value)
          simd(17)
          return
        case 'read':
          get(x.sym)
          if (x.ty === 'bool') {
            i32(-1)
            op(0x6c)
          }
          simd(17)
          return
        case 'broadcast':
          load(x)
          simd(17)
          return
        case 'induction':
          get(idx)
          simd(17)
          simd(12, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0)
          simd(174)
          return
        case 'load':
          expr(x.index)
          if (x.arr.storage === 'byte') {
            // Load exactly four bytes. Widen unsigned first to i16 and then i32.
            simd(92, 0, ...u(x.arr.offset))
            simd(137)
            simd(169)
          } else {
            i32(2)
            op(0x74)
            simd(0, 2, ...u(x.arr.offset))
          }
          return
        case 'unary':
          vector(x.x)
          simd(x.op === '-' ? 161 : 77)
          return
        case 'convert':
          vector(x.x)
          simd(161)
          return
        case 'quotient': {
          // Truncate signed division toward zero, including INT_MIN.
          const original = tmp('v128')
          vector(x.value)
          tee(original)
          get(original)
          i32(31)
          simd(172)
          i32(32 - x.shift)
          simd(173)
          simd(174)
          i32(x.shift)
          simd(172)
          return
        }
        case 'binary':
          vector(x.a)
          if (x.op === '<<' || x.op === '>>' || x.op === '>>>') i32(x.b.value)
          else vector(x.b)
          simd(vop[x.op])
          return
        case 'builtin':
          vector(x.args[0])
          if (x.name === 'sqr') {
            const saved = tmp('v128')
            tee(saved)
            get(saved)
            simd(181)
          } else if (x.name === 'popcnt') {
            simd(98)
            simd(125)
            simd(127)
          } else {
            if (x.args[1]) vector(x.args[1])
            simd(vop[x.name])
          }
          return
        case 'choose':
          vector(x.yes)
          vector(x.no)
          vector(x.test)
          simd(82)
          return
        default:
          throw Error('Missing reduction instruction ' + x.kind)
      }
    }
    for (const { op: name, dest, slot } of plan)
      if (name) {
        if (name === '+' || name === '^' || name === '|') i32(0)
        else get(dest)
        simd(17)
        set(registers[slot])
      }
    op(0x03, 0x40)
    for (const { op: name, slot, value } of plan) {
      if (name) get(registers[slot])
      vector(value)
      if (name) simd(vop[name])
      set(registers[slot])
    }
    get(idx)
    i32(4)
    op(0x6a)
    tee(idx)
    i32(end)
    op(0x48, 0x0d, 0, 0x0b)
    for (const { op: name, dest, slot } of plan)
      if (name) {
        if (name === 'min' || name === 'max') {
          // Pair adjacent lanes, then pair the two halves.
          const acc = registers[slot]
          for (const perm of [
            [1, 0, 3, 2],
            [2, 3, 0, 1],
          ]) {
            get(acc)
            get(acc)
            get(acc)
            simd(13, ...perm.flatMap(j => [0, 1, 2, 3].map(b => j * 4 + b)))
            simd(vop[name])
            set(acc)
          }
          get(acc)
          simd(27, 0)
        } else {
          get(dest)
          for (let lane = 0; lane < 4; lane++) {
            get(registers[slot])
            simd(27, lane)
            op(intOps[name])
          }
        }
        set(dest)
      }
    for (const { dest, slot } of final) {
      get(registers[slot])
      simd(27, 3)
      set(dest)
    }
    return end === s.end.value
  }
  function tiled(s) {
    const { idx } = s
    const { a, b, c, acc, lanes, blocks, width, k, end, initial, expose, depth } = s.tile
    const real = lanes === 4,
      shift = real ? 2 : 3,
      splat = real ? 19 : 20
    const sums = Array.from({ length: blocks }, () => tmp('v128')),
      left = tmp('v128'),
      ptr = tmp('int')
    op(0x03, 0x40)
    for (const sum of sums) {
      expr(initial)
      simd(splat)
      set(sum)
    }
    i32(0)
    set(depth)
    op(0x03, 0x40)
    load(a)
    simd(splat)
    set(left)
    expr(b.index)
    i32(shift)
    op(0x74)
    set(ptr)
    for (const [j, sum] of sums.entries()) {
      get(sum)
      get(left)
      get(ptr)
      simd(0, shift, ...u(b.arr.offset + 16 * j))
      simd(real ? 0xe6 : 0xf2)
      simd(real ? 0xe4 : 0xf0)
      set(sum)
    }
    get(depth)
    i32(1)
    op(0x6a)
    tee(depth)
    i32(k)
    op(0x48, 0x0d, 0, 0x0b)
    expr(c.index)
    i32(shift)
    op(0x74)
    set(ptr)
    for (const [j, sum] of sums.entries()) {
      get(ptr)
      get(sum)
      simd(11, shift, ...u(c.arr.offset + 16 * j))
    }
    if (expose) {
      get(sums.at(-1))
      simd(real ? 31 : 33, lanes - 1)
      set(acc)
    }
    get(idx)
    i32(width)
    op(0x6a)
    tee(idx)
    i32(end)
    op(0x48, 0x0d, 0, 0x0b)
    return end === s.end.value
  }
  function range(s) {
    const { idx, start, end, inclusive } = s
    expr(start)
    set(idx)
    if (s.tile && tiled(s)) return
    if (s.reduction && reduce(s)) return
    let upper
    if (end.kind !== 'num') {
      upper = tmp('int')
      expr(end)
      set(upper)
    }
    const limit = () => (upper ? get(upper) : i32(end.value))
    if (s.vector) {
      const n = end.value - (end.value % 4)
      const unroll = n % 8 === 0 && s.body.length <= 12 && !mod.fuel ? 2 : 1
      wide = true
      op(0x03, 0x40)
      tick()
      for (let j = 0; j < unroll; j++) {
        delta = j * 16
        laneVars = new Map()
        laneCols = new Map()
        dirty = new Set()
        statements(s.body)
        for (const arr of dirty) {
          get(idx)
          i32(2)
          op(0x74)
          get(column(arr))
          simd(11, 4, ...u(arr.offset + delta))
        }
      }
      get(idx)
      i32(4 * unroll)
      op(0x6a)
      tee(idx)
      i32(n)
      op(0x49, 0x0d, 0, 0x0b)
      wide = false
      delta = 0
      if (n === end.value) return
    }
    op(0x02, 0x40, 0x03, 0x40)
    get(idx)
    limit()
    op(inclusive ? 0x4a : 0x4e, 0x0d, 1)
    tick()
    op(0x02, 0x40)
    statements(s.body, { cont: 0, stop: 2 })
    op(0x0b)
    if (inclusive) {
      get(idx)
      limit()
      op(0x46, 0x0d, 1)
    } // no overflow at INT_MAX
    increment(idx, 1)
    op(0x0c, 0, 0x0b, 0x0b)
  }
  function sweep({ sym, forward, test, margin, search, arr, needle, value }) {
    function lane(x) {
      if (x.scalar) {
        expr(x.scalar)
        simd(17)
      } else if (x.vector) {
        expr(x.vector.index)
        i32(2)
        op(0x74)
        simd(0, 2, ...u(x.vector.arr.offset))
      } else {
        lane(x.l)
        lane(x.r)
        simd({ '+': 174, '-': 177, '*': 181, '&': 78, '|': 80, '^': 81, min: 182, max: 184 }[x.op])
      }
    }
    op(0x02, 0x40, 0x03, 0x40)
    get(sym)
    expr(test.b)
    i32(margin)
    op(0x6a, forward ? 0x4a : 0x48, 0x0d, 1)
    if (!forward) increment(sym, -3)
    get(sym)
    i32(2)
    op(0x74)
    if (search) {
      simd(0, 2, ...u(arr.offset))
      expr(needle)
      simd(17)
      simd(55)
      simd(83)
      op(0x0d, 1)
    } else {
      lane(value)
      simd(11, 2, ...u(arr.offset))
    }
    increment(sym, forward ? 4 : -1)
    op(0x0c, 0, 0x0b, 0x0b)
  }
  function statements(body, labels) {
    const outer = current
    for (const s of body) {
      current = s
      if (debug) {
        const site = debug.site(f, s, s.t, 'V0000')
        i32(site)
        op(0x10, ...u(debug.step), 0x04, 0x40)
        stop(s.t, null, 0, 0, {}, site)
        op(0x0b)
      }
      switch (s.kind) {
        case 'init':
          expr(s.x)
          if (wide) {
            const l = tmp('v128')
            laneVars.set(s.sym, l)
            set(l)
          } else set(s.sym)
          break
        case 'assert':
          assertStatement(s)
          break
        case 'set':
          if (s.transfer) transfer(s)
          write(s)
          break
        case 'maskset':
          maskset(s)
          break
        case 'pair':
          expr(s.x)
          expr(s.y)
          set(s.b.sym)
          set(s.a.sym)
          break
        case 'discard':
          expr(s.x)
          if (s.x.ty !== 'void') op(0x1a)
          break
        case 'return':
          if (s.x) expr(s.x)
          op(0x0f)
          break
        case 'branch': {
          const child = labels && { cont: labels.cont + 1, stop: labels.stop + 1 }
          expr(s.test)
          if (s.negate) op(0x45)
          op(0x04, 0x40)
          statements(s.yes, child)
          if (s.no.length) {
            op(0x05)
            statements(s.no, child)
          }
          op(0x0b)
          break
        }
        case 'while':
          if (s.sweep) sweep(s.sweep)
          op(0x02, 0x40, 0x03, 0x40)
          expr(s.test)
          op(0x45, 0x0d, 1)
          tick()
          statements(s.body, { cont: 0, stop: 1 })
          op(0x0c, 0, 0x0b, 0x0b)
          break
        case 'bits':
          bits(s)
          break
        case 'range':
          range(s)
          break
        case 'break':
          op(0x0c, ...u(labels.stop))
          break
        case 'continue':
          op(0x0c, ...u(labels.cont))
          break
        default:
          throw Error('Statement ' + s.kind)
      }
    }
    current = outer
  }
  tick()
  // Keep the foreign representation of booleans canonical, even for an external call with 42.
  for (const param of f.locals.slice(0, f.params.length))
    if (param.ty === 'bool') {
      get(param)
      op(0x45, 0x45)
      set(param)
    }
  statements(f.checked)
  if (f.ty !== 'void') op(0x00)
  f.bodyBytes = b
}
