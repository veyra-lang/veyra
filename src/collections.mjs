// Lists, rings and UTF-8 text lower to the same storage and scalar calls on
// native and Wasm targets. Only operations used by this program are emitted.
import { fail, generated } from './parser.mjs'
import { constantScope } from './check.mjs'

const kinds = new Set(['list', 'ring', 'text'])
const utf8 = new TextEncoder()
const token = (t, text) => ({ ...t, text })
const id = (t, name) => ({ kind: 'id', t: token(t, name), name })
const number = (t, value) => ({ kind: 'num', t, type: 'int', value })
const call = (t, name, ...args) => ({
  kind: 'call',
  t: token(t, name),
  name,
  args: args.map(x => ({ x })),
})

export function lowerCollections(defs, options) {
  if (!defs.some(d => kinds.has(d.kind))) return { defs, collections: [] }
  const sizes = constantScope(),
    types = new Map(),
    output = [],
    methods = new Map(),
    declarations = new Map()
  for (const d of defs) {
    sizes.record(d)
    if (!kinds.has(d.kind)) continue
    const name = d.id.text,
      prefix = '_seq_' + name + '_'
    const capacity = sizes.readInt(d.size)
    if (!Number.isInteger(capacity) || capacity <= 0 || capacity > 16777216)
      fail(d.id, 'Use a positive collection capacity up to 16,777,216.')
    const bytes = capacity * ({ byte: 1, double: 8 }[d.ty] ?? 4)
    if (bytes > options.maxBytes)
      fail(d.id, 'Collection exceeds the ' + options.maxBytes + ' byte limit.')
    const storage = prefix + 'data',
      count = prefix + 'length',
      head = d.kind === 'ring' ? prefix + 'head' : undefined
    const spec = {
      name,
      kind: d.kind,
      type: d.ty,
      capacity,
      storage,
      count,
      ...(head ? { head } : {}),
    }
    types.set(name, spec)
    const source = `buffer ${storage}:${d.ty}[${capacity}]
      state ${count}=0
      ${head ? 'state ' + head + '=0' : ''}`
    const parts = generated(source, '<' + d.kind + ' ' + name + '>')
    // Keep diagnostics for the storage budget at the user's declaration.
    for (const part of parts) part.id = token(d.id, part.id.text)
    declarations.set(d, parts)
  }
  const faults = []
  let serial = 0
  function method(spec, t, op, params, result, body, issue = 'capacity', transfer) {
    const key =
      options.debug || transfer || body.includes('assert ')
        ? serial++
        : spec.name + '.' + op + ' ' + body
    if (methods.has(key)) return methods.get(key)
    const name = '_seq_op_' + methods.size
    const src = 'fn ' + name + '(' + params + ')' + (result ? '->' + result : '') + '{' + body + '}'
    const [fn] = generated(src, '<' + spec.kind + ' ' + spec.name + '.' + op + '>')
    if (transfer) {
      const update = fn.body.findLast(s => s.kind === 'set')
      update.t = { ...t, transfer }
    }
    if (body.includes('assert ')) {
      const detail = {
        name: spec.name,
        operation: op,
        issue,
        capacity: spec.capacity,
        line: t.line,
        column: t.col,
        file: (t.file.name || '<source>').split(/[\\/]/).at(-1),
      }
      const site = faults.push(detail)
      const mark = block => {
        for (const s of block) {
          if (s.kind === 'assert') s.t = { ...t, collection: { ...detail, site } }
          if (s.body) mark(s.body)
          if (s.yes) {
            mark(s.yes)
            mark(s.no)
          }
        }
      }
      mark(fn.body)
    }
    methods.set(key, name)
    output.push(fn)
    return name
  }
  function address(spec, i) {
    return spec.head ? '((' + spec.head + ' + ' + i + ') % ' + spec.capacity + ')' : i
  }
  function at(spec, t, index) {
    const lookup = method(
      spec,
      t,
      'index',
      'i:int',
      'int',
      `assert i>=0 assert i<${spec.count} return ${address(spec, 'i')}`,
      'index',
    )
    return { kind: 'index', t, a: id(t, spec.storage), index: call(t, lookup, index) }
  }
  function rewriteCall(node, spec, op) {
    const { t, args } = node
    const { storage: data, count: n, capacity: cap, head, type } = spec
    const no = () => fail(t, 'Unknown ' + spec.kind + ' operation ' + op + '.')
    const arity = m => {
      if (args.length !== m || args.some(a => a.label))
        fail(t, op + ' takes ' + m + ' positional argument' + (m === 1 ? '' : 's') + '.')
    }
    function emit(params, result, body, values = args.map(a => a.x), issue, transfer) {
      const fn = method(spec, t, op, params, result, body, issue, transfer)
      return call(t, fn, ...values)
    }
    if (op === 'clear') {
      arity(0)
      return emit('', '', n + '=0 ' + (head ? head + '=0' : ''))
    }
    if (spec.kind === 'text') {
      if (op === 'codepoints') {
        arity(0)
        return emit(
          '',
          'int',
          `var total=0
          for i in 0..${n} { if (${data}[i]&192)!=128 {total+=1} }
          return total`,
        )
      }
      if (
        ![
          'append',
          'tryAppend',
          'set',
          'trySet',
          'equals',
          'startsWith',
          'endsWith',
          'appendInt',
          'tryAppendInt',
        ].includes(op)
      )
        no()
      arity(1)
      const fallible = op.startsWith('try')
      const result = fallible ? 'bool' : ''
      const check = condition =>
        fallible ? 'guard ' + condition + ' else {return false}' : 'assert ' + condition
      const success = fallible ? ' return true' : ''
      if (op === 'appendInt' || op === 'tryAppendInt') {
        // Keep the magnitude negative so INT_MIN needs no special allocation.
        return emit(
          'value:int',
          result,
          `
          var part=value>0?-value:value
          var digits=1
          var x=part
          while x<=-10 {x/=10 digits+=1}
          let end=${n}+digits+int(value<0)
          ${check('end<=' + cap)}
          var cursor=end
          repeat digits {
            cursor-=1
            ${data}[cursor]=48-part%10
            part/=10
          }
          if value<0 {${data}[${n}]=45}
          ${n}=end${success}`,
        )
      }
      const argument = args[0].x
      const other = argument.kind === 'id' ? types.get(argument.name) : undefined
      if (argument.kind !== 'text' && other?.kind !== 'text')
        fail(t, op + ' expects a string literal or a text collection.')
      const offset = op === 'append' || op === 'tryAppend' ? n : '0'
      const bytes = other ? other.count : utf8.encode(argument.value).length
      if (!other && bytes > 4096) fail(argument.t, 'Use at most 4,096 encoded bytes per literal.')
      if (op === 'equals' || op === 'startsWith' || op === 'endsWith') {
        const start = op === 'endsWith' ? n + '-' + bytes : '0'
        const test = n + (op === 'equals' ? '==' : '>=') + bytes
        const compare = other
          ? `for i in 0..${bytes} {
          if ${data}[${start}+i]!=${other.storage}[i] {return false}
        } return true`
          : `return textAt(${data},${start},${JSON.stringify(argument.value)})`
        return emit('', 'bool', `guard ${test} else {return false} ${compare}`, [])
      }
      // Copy and commit form a single operation. Charge before touching any
      // bytes. A stopped test or a debug step must never observe torn UTF-8.
      const transfer = {
        dest: data,
        append: offset === n,
        src: other?.storage,
        count: other?.count,
        bytes: other ? null : utf8.encode(argument.value),
      }
      return emit(
        '',
        result,
        `let end=${offset}+${bytes}
        ${check('end<=' + cap)}
        ${n}=end${success}`,
        [],
        undefined,
        transfer,
      )
    }
    if (op === 'push' || op === 'tryPush') {
      arity(1)
      const fallible = op === 'tryPush'
      const full = fallible
        ? `guard ${n}<${cap} else {return false}`
        : head
          ? `if ${n}==${cap} {
          ${data}[${head}]=value
          ${head}=(${head}+1)%${cap}
          return
        }`
          : `assert ${n}<${cap}`
      return emit(
        'value:' + type,
        fallible ? 'bool' : '',
        `${full}
        ${data}[${address(spec, n)}]=value
        ${n}+=1
        ${fallible ? 'return true' : ''}`,
      )
    }
    if (op === 'pop' || op === 'first' || op === 'last' || (op === 'shift' && head)) {
      arity(0)
      const index = op === 'first' || op === 'shift' ? '0' : n + '-1'
      const update =
        op === 'pop' ? n + '-=1' : op === 'shift' ? `${n}-=1 ${head}=(${head}+1)%${cap}` : ''
      return emit(
        '',
        type,
        `assert ${n}>0
        let v=${data}[${address(spec, index)}]
        ${update}
        return v`,
        [],
        'empty',
      )
    }
    if (op === 'get') {
      arity(2)
      return emit(
        'i:int,fallback:' + type,
        type,
        `guard i>=0 && i<${n} else {return fallback} return ${data}[${address(spec, 'i')}]`,
      )
    }
    no()
  }
  function visit(o) {
    if (!o || typeof o !== 'object') return o
    if (Array.isArray(o)) return o.map(visit)
    if ((o.kind === 'id' || o.kind === 'call') && o.name?.startsWith('_seq_'))
      fail(o.t, 'Use the collection by its declared name.')
    if (o.kind === 'set' || o.kind === 'pair') {
      for (const field of o.kind === 'pair' ? ['a', 'b'] : ['a']) {
        const target = o[field]
        if (
          target.a?.kind === 'id' &&
          types.has(target.a.name) &&
          (target.kind === 'member' || types.get(target.a.name).kind === 'text')
        )
          fail(target.t, 'Collection properties and text bytes are read-only.')
      }
    }
    if (o.kind === 'bits' || o.kind === 'volume') {
      const owner = o.kind === 'bits' ? o.mask : o.world
      const spec = types.get(owner.text)
      if (spec) {
        if (o.ids?.length === 3) fail(owner, 'Use one value or a position and value.')
        const index = o.ids?.[0] ?? token(o.t, '_seq_index_' + serial++)
        const item = o.ids?.[1] ?? o.id
        const init = {
          kind: 'let',
          id: item,
          ty: null,
          t: item,
          x: at(spec, item, id(index, index.text)),
        }
        return {
          kind: 'range',
          t: o.t,
          id: index,
          start: number(o.t, 0),
          end: id(owner, spec.count),
          body: [init, ...visit(o.body)],
          inclusive: false,
        }
      }
    }
    if (o.kind === 'index' && o.a.kind === 'id' && types.has(o.a.name)) {
      if (o.second) fail(o.t, 'A collection has one index.')
      return at(types.get(o.a.name), o.t, visit(o.index))
    }
    if (o.kind === 'member' && o.a.kind === 'id' && types.has(o.a.name)) {
      const spec = types.get(o.a.name)
      if (o.prop === 'capacity') return number(o.t, spec.capacity)
      if (o.prop === 'len') return id(o.t, spec.count)
      if (o.prop === 'full' || o.prop === 'empty')
        return {
          kind: 'binary',
          t: o.t,
          op: '==',
          a: id(o.t, spec.count),
          b: number(o.t, o.prop === 'full' ? spec.capacity : 0),
        }
      fail(o.t, 'Use .len, .capacity, .full or .empty on a collection.')
    }
    if (o.kind === 'call') {
      const [owner, op] = o.name.split('.')
      for (const a of o.args) a.x = visit(a.x)
      if (op && types.has(owner)) return rewriteCall(o, types.get(owner), op)
      return o
    }
    for (const k of Object.keys(o))
      if (k !== 't' && k !== 'file' && k !== 'id' && k !== 'label') o[k] = visit(o[k])
    return o
  }
  for (const d of defs) {
    if (d.test !== undefined && !options.tests) continue
    if (declarations.has(d)) output.push(...declarations.get(d))
    else output.push(visit(d))
  }
  return { defs: output, collections: [...types.values()], faults }
}

// A borrowed view reads the current logical order. copyTo writes into storage
// provided by the caller and never exposes the unused part of a collection.
export function collection(vm, name) {
  const spec = vm.manifest?.collections?.find(c => c.name === name)
  if (!spec) throw RangeError('Unknown Veyra collection ' + name)
  const { kind, type, storage, count, head, capacity } = spec
  const data = vm.arrays[storage],
    size = vm.exports[count],
    first = head ? vm.exports[head] : null
  function length() {
    if (
      size.value < 0 ||
      size.value > capacity ||
      (first && (first.value < 0 || first.value >= capacity))
    )
      throw RangeError('Invalid collection state')
    return size.value
  }
  return {
    kind,
    type,
    capacity,
    get length() {
      return length()
    },
    at(i) {
      const n = length()
      if (!Number.isInteger(i) || i >= n || i < -n) return undefined
      const v = data[((first?.value ?? 0) + (i < 0 ? n + i : i)) % capacity]
      return type === 'bool' ? !!v : v
    },
    copyTo(out) {
      const n = length()
      if (!(out instanceof data.constructor) || out.length < n || out.buffer === data.buffer)
        throw RangeError('Provide a separate matching typed array with enough space')
      const begin = first?.value ?? 0,
        one = Math.min(n, capacity - begin)
      out.set(data.subarray(begin, begin + one))
      if (one < n) out.set(data.subarray(0, n - one), one)
      return n
    },
    string() {
      if (kind !== 'text') throw TypeError('Expected text')
      return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(
        data.subarray(0, length()),
      )
    },
    replace(value) {
      if (kind !== 'text' || typeof value !== 'string')
        throw TypeError('Expected a string and a text collection')
      const bytes = utf8.encode(value)
      if (bytes.length > capacity) throw RangeError('Text exceeds capacity')
      data.set(bytes)
      size.value = bytes.length
    },
  }
}
