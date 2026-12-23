// File-local language service. It never evaluates code or opens an editor URI.
import { analyze, parse } from './index.mjs'
import { describe, references as termReferences } from './reference.mjs'
import { sourceScopes } from './scope.mjs'
import { lex } from './parser.mjs'
import { format } from './format.mjs'
import { guide } from './guide.mjs'
const keywords =
  'fn pub kernel state const list ring text buffer tensor field mask packet world net if else unless match true false let var repeat each for in while break continue return guard test assert int real double bool byte'.split(
    ' ',
  )
const builtins =
  'sin cos tan tanh asin acos atan atan2 pow exp log log2 log10 sqrt floor ceil trunc round fract mix sat smooth abs min max clamp sqr popcnt clz ctz dot count floatBits fromBits writeText textAt byteAt utf8len'.split(
    ' ',
  )
const kind = {
  fn: 12,
  list: 18,
  ring: 18,
  text: 15,
  buffer: 18,
  mask: 18,
  field: 23,
  tensor: 18,
  packet: 23,
  net: 5,
  world: 5,
  state: 13,
  const: 14,
}
const span = (l, c, w = 1) => ({
  start: { line: l, character: c },
  end: { line: l, character: c + w },
})
function symbol(d) {
  const t = d.id,
    line = t.line - 1,
    pos = t.col - 1
  const range = span(line, pos, d.test === undefined ? t.text.length : 4)
  const detail =
    d.kind === 'fn' && d.test === undefined
      ? 'fn ' +
        t.text +
        '(' +
        d.params.map(p => p.id.text + ': ' + p.ty + (p.init ? ' = …' : '')).join(', ') +
        ') -> ' +
        d.ty
      : t.file.lines[line].trim().slice(0, 200)
  return { name: d.test ?? t.text, kind: kind[d.kind] || 13, detail, range, selectionRange: range }
}
export const completions = [
  ...keywords.map(label => ({ label, kind: 14 })),
  ...builtins.map(label => ({ label, kind: 3 })),
  ...Object.entries(guide().examples).map(([name, insertText]) => ({
    label: 'example ' + name,
    insertText,
    kind: 15,
  })),
]
export function documentInfo(source, uri = 'source.vey') {
  let tokens = [],
    symbols = [],
    diagnostics = [],
    manifest
  const references = new Map()
  try {
    if (source.length > 512000) throw Error('Live checks are limited to 512,000 UTF-16 code units.')
    tokens = lex(source, uri)
    const defs = parse(source, uri)
    symbols = defs.map(symbol)
    sourceScopes(defs, { references, tests: true })
    manifest = analyze(source, { tests: true, optimize: false, file: uri }).manifest
  } catch (e) {
    const l = (e.line || 1) - 1,
      c = (e.column || 1) - 1
    diagnostics = [
      {
        range: span(l, c, e.length || 1),
        message: [e.message, e.hint].filter(Boolean).join(' '),
        code: e.code ?? 'V1001',
        source: 'veyra',
        severity: 1,
      },
    ]
  }
  function lookup(pos) {
    const token = tokens.find(
      x =>
        x.kind === 'id' &&
        x.line === pos.line + 1 &&
        x.col <= pos.character + 1 &&
        x.col + x.text.length > pos.character + 1,
    )
    if (!token) return
    const decl = references.get(token.pos)
    if (decl) {
      const found = symbol(decl)
      found.detail = decl.kind + ' ' + decl.id.text + (decl.ty ? ': ' + decl.ty : '')
      return found
    }
    const index = tokens.indexOf(token)
    if (tokens[index - 1]?.text === '.') return
    return symbols.find(s => s.name === token.text)
  }
  let descriptions
  function hover(position) {
    const definition = lookup(position)
    if (definition) return definition.detail
    const token = tokens.find(
      x =>
        x.line === position.line + 1 &&
        x.col <= position.character + 1 &&
        x.col + x.text.length > position.character + 1,
    )
    if (!token) return
    descriptions ??= termReferences(source)
    const ref = descriptions.get(token.pos)
    const help = ref && describe(ref.key)
    if (help)
      return [ref.context, help.meaning, help.lowering, help.example].filter(Boolean).join('\n\n')
  }
  function formatting() {
    if (source.length > 512000) return []
    let newText
    try {
      newText = format(source, { file: uri })
    } catch {
      return []
    }
    if (newText === source) return []
    const lines = source.split(/\r\n?|\n/)
    return [
      {
        range: {
          start: { line: 0, character: 0 },
          end: { line: lines.length - 1, character: lines.at(-1).length },
        },
        newText,
      },
    ]
  }
  return {
    symbols,
    diagnostics,
    manifest,
    lookup,
    hover,
    formatting,
    complete() {
      return [
        ...symbols.map(s => ({ label: s.name, detail: s.detail, kind: s.kind === 12 ? 3 : 6 })),
        ...completions,
      ]
    },
  }
}
