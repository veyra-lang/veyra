// Repository presentation rules. Use the same token-aware Veyra formatter
// as the CLI, then lay out long formulas for the printed source listings.
import { format } from '../src/format.mjs'
import { lex, parse } from '../src/parser.mjs'

const width = 88
function group(line) {
  if (line.length <= width || line.trimStart().startsWith('//')) return [line]
  const tokens = lex(line).slice(0, -1)
  if (tokens.some(t => t.kind === 'comment' || t.kind === 'text')) return [line]
  const cut = t => line.slice(0, t.pos + t.text.length).trimEnd()
  const at = t => line.slice(t.pos + t.text.length).trimStart()
  const list = tokens.find(x => x.text === '{')
  if (
    list &&
    line.endsWith('}') &&
    (/^\s*(field|packet|world)\b/.test(line) || /\bmatch\b/.test(line))
  ) {
    const items = [],
      stack = []
    let word = ''
    for (const t of tokens.filter(t => t.pos > list.pos && t.pos < line.length - 1)) {
      if (['(', '[', '{'].includes(t.text)) stack.push(t)
      if ([')', ']', '}'].includes(t.text)) stack.pop()
      word += t.text + ' '
      if (t.text === ',' && !stack.length) {
        items.push(word)
        word = ''
      }
    }
    if (word) items.push(word)
    return [cut(list), ...items, '}']
  }
  const eq = tokens.find(t => t.text === '=')
  if (eq && /^\s*(?:pub )?(?:kernel )?fn /.test(line) && cut(eq).length < width)
    return [cut(eq), at(eq)]
  const levels = [],
    choices = []
  for (const [i, t] of tokens.entries()) {
    if (t.text === '(' || t.text === '[') levels.push(t)
    if (t.text === ')' || t.text === ']') levels.pop()
    if (t.pos < line.search(/\S/) + 16 || t.pos > width - 2) continue
    if (!['&&', '||', '+', '-', '*', '/', '(', ',', '=', '?'].includes(t.text) || at(t).length < 8)
      continue
    if (t.text === '-' && tokens[i - 1]?.kind === 'op' && ![')', ']'].includes(tokens[i - 1].text))
      continue
    const base = {
      '&&': 6,
      '||': 6,
      ',': 4,
      '(': 3,
      '+': 4,
      '-': 4,
      '*': 2,
      '/': 2,
      '=': 3,
      '?': 1,
    }[t.text]
    choices.push({
      t,
      score: base - levels.length * 0.82 - Math.abs(t.pos - line.length * 0.55) * 0.042,
    })
  }
  choices.sort((a, b) => b.score - a.score)
  if (!choices.length) return [line]
  const { t } = choices[0]
  return [cut(t), at(t)]
}
export function displaySource(source, file) {
  let s = format(source, { file })
  // Give adjacent functions some breathing room and group declarations.
  const layout = {
    top: new Set(),
    statements: new Set(),
    blocks: new Set(),
    ternary: new Set(),
    prefix: new Set(),
  }
  parse(s, file, layout)
  const lines = s.split('\n'),
    starts = new Set(
      lex(s)
        .filter(k => layout.top.has(k.pos))
        .map(k => k.line - 1),
    )
  const out = []
  let previous = ''
  for (const [i, line] of lines.entries()) {
    if (starts.has(i)) {
      const kind = /^(pub |kernel |fn |test )/.test(line) ? 'function' : line.split(' ')[0]
      if (
        previous &&
        kind !== previous &&
        kind !== 'test' &&
        out.at(-1) &&
        !out.at(-1).match(/^\s*(?:\/\/|#|\*)/)
      )
        out.push('')
      if (
        previous === 'function' &&
        kind === 'function' &&
        out.at(-1) &&
        !out.at(-1).match(/^\s*(?:\/\/|#|\*)/)
      )
        out.push('')
      previous = kind
    }
    out.push(line)
  }
  s = out.join('\n')
  for (let n = 0; n < 4; n++) {
    const next = format(s.split('\n').flatMap(group).join('\n'), { file })
    if (next === s) break
    s = next
  }
  const before = lex(source, file, true),
    after = lex(s, file, true)
  if (
    before.length !== after.length ||
    before.some((t, i) => t.text !== after[i].text || t.kind !== after[i].kind)
  )
    throw Error('Source tokens changed during layout in ' + file)
  return s
}
