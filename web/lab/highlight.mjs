export const html = s =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function highlight(s) {
  const words =
    /\/\/[^\n]*|^#[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60|\b(?:pub|fn|let|var|state|const|list|ring|text|buffer|field|mask|net|tensor|each|in|if|else|guard|unless|match|for|repeat|while|return|break|continue|true|false|packet|test|assert|world|kernel|class|type|from|import|function|export|struct|mut|func|range|def|auto|await|async|new|void|of|as)\b|\b(?:int|real|double|bool|f32|f64|i32|void|number|string|boolean|byte|float32|float|Float32Array|Uint8Array)\b|\b(?:0x[\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:ms|s|deg)?)\b|[\p{L}_][\p{L}\d_]*(?=\s*\()/gmu
  let out = '',
    pos = 0
  for (const m of s.matchAll(words)) {
    const t = m[0]
    const tag = /^[#/]/.test(t)
      ? 'comment'
      : /^['"`\d]/.test(t)
        ? 'value'
        : /^(int|real|double|bool|f32|f64|i32|void|number|string|boolean|byte|float32|float|Float32Array|Uint8Array)$/.test(
              t,
            )
          ? 'type'
          : /^\s*\(/.test(s.slice(m.index + t.length, m.index + t.length + 10))
            ? 'call'
            : 'keyword'
    out += html(s.slice(pos, m.index)) + '<span class="lit-' + tag + '">' + html(t) + '</span>'
    pos = m.index + t.length
  }
  return out + html(s.slice(pos))
}

import { lex } from '../../src/parser.mjs'
import { references } from '../../src/reference.mjs'
const controls = new Set(
  'pub fn kernel const state let var buffer field mask net world packet tensor chunk each in if else unless guard match for repeat while break continue return test assert list ring text'.split(
    ' ',
  ),
)
const scalar = new Set('int real double bool i32 f32 f64 byte void'.split(' '))

export function veyraCode(source, { overlay = false } = {}) {
  const help = references(source)
  let tokens
  try {
    tokens = lex(source, '<listing>', true)
  } catch {
    return highlight(source)
  }
  let out = '',
    pos = 0
  for (const [i, t] of tokens.entries()) {
    if (t.kind === 'end') break
    const word = t.text,
      info = help.get(t.pos)
    const role =
      t.kind === 'comment'
        ? 'comment'
        : t.kind === 'num' || t.kind === 'text' || word === 'true' || word === 'false'
          ? 'value'
          : scalar.has(word)
            ? 'type'
            : controls.has(word)
              ? 'keyword'
              : t.kind === 'id' && tokens[i + 1]?.text === '('
                ? 'call'
                : ''
    out += html(source.slice(pos, t.pos))
    const context = info?.context
    const attrs = info
      ? ' data-v="' +
        html(info.key) +
        '"' +
        (context ? ' data-context="' + html(context) + '"' : '') +
        (overlay ? ' data-offset="' + t.pos + '"' : '')
      : ''
    const cls = role ? ' class="lit-' + role + '"' : ''
    const escaped = html(word)
    out +=
      !role && !info
        ? escaped
        : escaped
            .split('\n')
            .map(line => '<span' + cls + attrs + '>' + line + '</span>')
            .join('\n')
    pos = t.pos + word.length
  }
  return out + html(source.slice(pos))
}
