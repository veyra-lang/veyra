// Debug builds add callbacks. The fast path has no tracing imports or source text.
export function wireDebug(mod, manifest) {
  const offset = mod.imports.length
  function imported(name, ty, ...params) {
    const index = mod.imports.length
    mod.imports.push({ namespace: 'debug', name, ty, params: params.map(ty => ({ ty })), index })
    return index
  }
  const sites = [],
    lines = [],
    files = [],
    cache = new Map()
  mod.debug = {
    step: imported('step', 'int', 'int'),
    value: imported('value', 'void', 'double'),
    trap: imported('trap', 'void', 'int', 'double', 'double'),
    site(f, s, t, code, extra = {}) {
      t = t ?? s?.t ?? f.id
      const { file, line, col, column } = t
      if (!cache.has(file)) {
        cache.set(file, files.length)
        files.push(file.name)
        lines.push(Object.create(null))
      }
      const k = cache.get(file)
      lines[k][line] = (file.lines[line - 1] ?? '').slice(0, 320)
      const visible = (s?.visible || []).map(([name, v]) => [name, v.ty])
      return (
        sites.push({
          fn: f.name,
          code,
          ...(f.generated ? { generated: true } : {}),
          source: k,
          line,
          column: col ?? column,
          visible,
          ...extra,
        }) - 1
      )
    },
  }
  for (const fn of mod.funcs) fn.index += mod.imports.length - offset
  manifest.debug = { sites, files, lines }
  manifest.imports.push('debug.step', 'debug.value', 'debug.trap')
}
const numeric = n => (Number.isFinite(n) ? n : String(n))
const typed = (n, ty) => (ty === 'bool' ? !!n : numeric(n))
export class RuntimeFault extends WebAssembly.RuntimeError {
  constructor(where, detail, message) {
    super(message)
    this.name = 'VeyraFault'
    Object.assign(this, where, detail)
  }
  toString() {
    if (!this.excerpt)
      return `${this.file}:${this.line}:${this.column}  ${this.code}  ${this.message}`
    return `${this.file}:${this.line}:${this.column}  ${this.code}  ${this.message}\n${this.excerpt}\n${' '.repeat(Math.max(0, Math.min(320, this.column - 1)))}^`
  }
}
export function debuggerFor({ sites, files, lines }) {
  let total = 0,
    limit = 0,
    stopAt = Infinity,
    position = 0,
    breakLine,
    breakFile
  const values = [],
    ring = []
  let hits
  function locate(id) {
    const s = sites[id]
    return {
      code: s.code,
      file: files[s.source],
      line: s.line,
      column: s.column,
      fn: s.fn,
      excerpt: lines[s.source][s.line],
    }
  }
  function watch({ trace = 0, step, line, file, skip = 0, coverage = false } = {}) {
    hits = coverage ? new Float64Array(sites.length) : undefined
    if (!Number.isInteger(trace) || trace < 0 || trace > 10000)
      throw RangeError('Keep between 0 and 10000 trace events.')
    for (const n of [step, line])
      if (n != null && (!Number.isSafeInteger(n) || n < 1))
        throw RangeError('Lines and steps start at one.')
    total = 0
    limit = trace
    stopAt = step ?? Infinity
    position = skip
    breakLine = line
    breakFile = file
    values.length = 0
    ring.length = 0
  }
  function coverage() {
    if (!hits) return []
    const report = []
    for (let id = 0; id < sites.length; id++) {
      const s = sites[id]
      if (s.code !== 'V0000' || s.fn.startsWith('$') || s.generated) continue
      const { file, line, column, fn } = locate(id)
      report.push({ id, file, line, column, fn, hits: hits[id] })
    }
    return report
  }
  function history() {
    const n = ring.length
    return Array.from({ length: n }, (_, i) => ({
      step: total - n + i + 1,
      ...locate(ring[(total - n + i) % n]),
    }))
  }
  return {
    watch,
    history,
    coverage,
    get steps() {
      return total
    },
    hooks: {
      step(id) {
        const s = sites[id]
        if (hits) hits[id]++
        if (limit) ring[total % limit] = id
        total++
        return +(
          total === stopAt ||
          (total > position &&
            breakLine === s.line &&
            (!breakFile || breakFile === files[s.source]))
        )
      },
      value(n) {
        values.push(n)
      },
      trap(id, a, b) {
        const s = sites[id],
          where = locate(id)
        const locals = Object.fromEntries(s.visible.map(([k, ty], i) => [k, typed(values[i], ty)]))
        values.length = 0
        const data = { step: total, locals }
        let message
        switch (s.code) {
          case 'V3001':
            data.index = a
            data.length = b
            data.buffer = s.buffer
            message = `Index ${a} is out of bounds for ${s.buffer} (length ${b}).`
            break
          case 'V3002':
            data.left = a
            data.right = b
            data.operator = s.op
            message =
              b === 0
                ? 'Integer division or remainder by zero.'
                : 'Signed integer division overflow.'
            break
          case 'V3003':
            message = 'Assertion failed.'
            if (s.op) {
              data.actual = typed(a, s.ty)
              data.expected = typed(b, s.ty)
              data.operator = s.op
              message = `Assertion failed. Expected ${data.actual} ${s.op} ${data.expected}.`
            }
            break
          case 'V3004':
            message = 'Execution budget exhausted.'
            break
          case 'V3005': {
            const { name, operation, issue, capacity } = s.collection
            data.collection = name
            data.operation = operation
            data.capacity = capacity
            if (issue === 'index') {
              data.index = a
              if (s.op === '<') data.length = b
              message =
                a < 0
                  ? 'Negative index ' + a + ' for ' + name + '.'
                  : 'Index ' + a + ' is outside ' + name + ' (length ' + b + ').'
            } else if (issue === 'empty')
              message = 'Cannot call ' + operation + ' on empty ' + name + '.'
            else message = name + '.' + operation + ' exceeds capacity ' + capacity + '.'
            break
          }
          default:
            message = 'Paused before statement.'
        }
        throw new RuntimeFault(where, data, message)
      },
    },
  }
}
