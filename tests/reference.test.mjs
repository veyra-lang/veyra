import test from 'node:test'
import assert from 'node:assert/strict'
import { terms, references } from '../src/reference.mjs'
import { readFileSync as read } from 'node:fs'
import { documentInfo } from '../src/language-service.mjs'
import { veyraCode } from '../web/lab/highlight.mjs'
test('keyword reference covers every reserved word, type and generated help region', () => {
  const keys = read('src/parser.mjs', 'utf8')
    .match(/const reserved\s*=\s*new Set\(\s*'([^']+)'/)[1]
    .split(' ')
  for (const name of [
    ...keys,
    'int',
    'real',
    'double',
    'bool',
    'byte',
    'void',
    'i32',
    'f32',
    'f64',
    'ring',
    'list',
    'text',
  ]) {
    const term = terms[name]
    assert.ok(term?.meaning && term?.lowering && term?.example, name)
    assert.ok(read('manual/' + term.chapter + '.md', 'utf8').length > 0)
  }
})
test('network labels resolve by owner and quoted keywords have no popover', () => {
  const text =
    'net Name[3] { 4 relu 1 linear }\npub fn step()->real=Name.train(0.5)\ntest "if" { assert true }'
  const map = references(text)
  assert.match(map.get(0).context, /21 trainable parameters/)
  assert.equal(map.get(text.indexOf('train')).key, 'net.train')
  assert.equal(map.get(text.indexOf('step')).key, 'fn')
  assert.ok(!map.has(text.indexOf('if')))
  assert.match(documentInfo(text).hover({ line: 1, character: 26 }), /optimizer/)
  assert.ok(!veyraCode('/* fn // net */').includes('data-v='))
})
