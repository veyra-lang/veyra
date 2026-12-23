import { instantiate } from '@veyra-lang/veyra'
const encoder = new TextEncoder(),
  decoder = new TextDecoder()
const labels = ['number', 'string', 'boolean', 'void', 'null', 'undefined']
function typeName(mask) {
  const base = labels.filter((_, i) => mask & (1 << i)).join(' | ')
  return mask & 64 ? base + '[]' : base
}
const messages = {
  2300: 'Duplicate type alias.',
  1002: 'Unterminated string literal.',
  1010: 'Unterminated block comment.',
  1108: 'Return outside a function.',
  1124: 'Expected exponent digits.',
  2339: 'Unknown property.',
  2349: 'Value is not callable.',
  2362: 'Expected a numeric operand.',
  2365: 'Operator cannot be applied to these types.',
  2366: 'This function can finish without returning a value.',
  2451: 'Duplicate block-scoped name.',
  2538: 'Invalid array index type.',
  2554: 'Incorrect argument count.',
  2588: 'Cannot assign to a constant.',
  90001: 'This construct needs the project TypeScript compiler.',
}

export function createFrontend(bytes) {
  const vm = instantiate(bytes),
    a = vm.arrays,
    e = vm.exports
  function input(source, fn) {
    const n = encoder.encodeInto(source, a.source)
    if (n.read < source.length)
      return { code: 90001, reason: 'Module exceeds the 256 KiB fast-path limit.', offset: 0 }
    e.$fuel.value = 12000000
    try {
      fn(n.written)
    } catch (err) {
      if (!(err instanceof WebAssembly.RuntimeError)) throw err
      return { code: 90001, reason: 'Frontend budget reached.', offset: 0 }
    }
    const code = e.error.value
    if (code) {
      const offset = decoder.decode(a.source.subarray(0, e.location.value)).length
      const reason =
        code === 2322
          ? `Type '${typeName(e.actual.value)}' is not assignable to '${typeName(e.wanted.value)}'.`
          : messages[code]
      return { code, reason, offset }
    }
    return { code: 0, length: n.written }
  }
  function check(source, file = 'input.ts') {
    const result = input(source, e.check)
    if (result.code) {
      const before = source.slice(0, result.offset)
      const diagnostic = {
        file,
        ...result,
        line: before.split('\n').length,
        column: before.length - before.lastIndexOf('\n'),
      }
      return { ok: false, engine: 'veyra', unsupported: result.code === 90001, diagnostic }
    }
    return {
      ok: true,
      engine: 'veyra',
      code: decoder.decode(a.output.subarray(0, result.length)),
      tokens: e.total.value,
      erased: e.erased.value,
    }
  }
  function scan(source) {
    const res = input(source, e.scan)
    if (res.code) return { ok: false, ...res }
    const tokens = []
    const n = e.total.value
    let j = 0,
      k = 0
    // Transfer only boundaries; preserve JS UTF-16 offsets even after Cyrillic comments.
    for (let i = 0; i < n; i++) {
      const left = a['token.start'][i],
        right = a['token.end'][i]
      k += decoder.decode(a.source.subarray(j, left)).length
      const text = decoder.decode(a.source.subarray(left, right))
      tokens.push({ text, start: k, end: k + text.length, kind: a['token.kind'][i] })
      k += text.length
      j = right
    }
    return { ok: true, tokens, marks: Array.from(a.marks.subarray(0, e.marked.value)) }
  }
  return { check, scan, memory: e.memory.buffer.byteLength }
}
