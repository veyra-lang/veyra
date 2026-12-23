import { generated, fail } from './parser.mjs'
import { generator, generateCases } from './sample.mjs'
const utf = new TextEncoder()
const ops = new Set(['utf8len', 'byteAt', 'textAt', 'writeText'])
export function lowerText(defs, options) {
  const buffers = new Set(defs.filter(d => d.kind === 'buffer' && d.byte).map(d => d.id.text))
  const helpers = new Map(),
    tests = []
  const result = defs.filter(d => d.test === undefined || options.tests)
  function visit(o) {
    if (!o || typeof o !== 'object') return
    if (Array.isArray(o)) {
      for (const v of o) visit(v)
      return
    }
    if (o.kind === 'call' && ops.has(o.name)) {
      const { name, t, args } = o
      const val = args.at(-1)?.x
      if (val?.kind !== 'text' || args.some(a => a.label))
        fail(t, 'The last argument must be a string literal.')
      const bytes = [...utf.encode(val.value)]
      if (name === 'utf8len' || name === 'byteAt') {
        if (args.length !== 1 || (name === 'byteAt' && bytes.length !== 1))
          fail(t, 'byteAt requires one single-byte character. utf8len accepts one string.')
        return Object.assign(o, {
          kind: 'num',
          t,
          type: 'int',
          value: name === 'byteAt' ? bytes[0] : bytes.length,
        })
      }
      const buf = args[0]?.x
      if (args.length !== 3 || buf.kind !== 'id' || !buffers.has(buf.name))
        fail(t, 'Use a byte buffer, an integer offset and a string literal.')
      if (bytes.length > 4096) fail(t, 'Inline strings have a 4096-byte limit.')
      const key = JSON.stringify([name, buf.name, val.value])
      if (!helpers.has(key)) {
        const id = '_textOp' + helpers.size
        const write = name === 'writeText',
          limit = buf.name + '.len - ' + bytes.length
        const lines = bytes.map((b, i) =>
          write
            ? `${buf.name}[_textOpCursor+${i}]=${b}`
            : `if ${buf.name}[_textOpCursor+${i}]!=${b} {return false}`,
        )
        const src = `fn ${id}(_textOpCursor:int) -> ${write ? 'int' : 'bool'} {
          if _textOpCursor<0 || _textOpCursor>${limit} {return ${write ? '-1' : 'false'}}
          ${lines.join('\n')}
          return ${write ? '_textOpCursor+' + bytes.length : 'true'}
        }`
        helpers.set(key, { id, src })
      }
      o.name = helpers.get(key).id
      o.t = { ...o.t, text: o.name }
      o.args = [args[1]]
    }
    for (const k of Object.keys(o)) if (k !== 't' && k !== 'file') visit(o[k])
  }
  for (const d of result) {
    if (d.id.text.startsWith('_textOp') || ops.has(d.id.text))
      fail(d.id, 'Reserved byte-text operation name.')
    if (d.test !== undefined) {
      d.id.text = '$test' + tests.length
      const samples = d.samples ? generateCases(d) : undefined
      tests.push({
        title: d.test,
        name: d.id.text,
        line: d.t.line,
        file: d.t.file.name,
        ...(samples ? { samples } : {}),
      })
    }
    visit(d)
  }
  if (tests.some(t => t.samples)) result.push(generator())
  for (const { src, id } of helpers.values()) result.push(...generated(src, '<' + id + '>'))
  return { defs: result, tests }
}
