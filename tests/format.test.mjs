import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync as read } from 'node:fs'
import { format, load } from '../src/index.mjs'
import { documentInfo } from '../src/language-service.mjs'
import { session } from '../src/lsp.mjs'
const source =
  '// A comment\npub fn f(x:int=-2)->int{let a= -x return a>0?a:-a}\n' +
  'test "f" { /* multi\n line /* nested */ */ assert f()==2 }\n' +
  'fn g(){return\n g()}\n'
test('formatting preserves comments, explicit returns and unary expressions', () => {
  const text = format(source)
  assert.equal(format(text), text)
  assert.match(text, /let a = -x\n    return a > 0 \? a : -a/)
  assert.ok(text.includes('/* multi\n line /* nested */ */'))
  assert.ok(text.includes('return\n    g()'))
  assert.equal(load(source).call('f'), load(text).call('f'))
  assert.equal(format(''), '')
  assert.throws(() => format('fn z( {'))
})
test('formatter converges in a single pass on all shipped modules', () => {
  let count = 0
  for (const root of ['examples', 'game', 'gallery', 'brand', 'packages', 'web', 'bench']) {
    for (const path of readdirSync(root, { recursive: true }).filter(p => p.endsWith('.vey'))) {
      const file = root + '/' + path
      const first = format(read(file, 'utf8'), { file })
      assert.equal(format(first, { file }), first, file)
      count++
    }
  }
  assert.ok(count >= 60)
})
test('formatter is available via CLI, language service and stdio protocol', () => {
  function cli(input, ...args) {
    return spawnSync(process.execPath, ['src/cli.mjs', 'fmt', '-', ...args], {
      input,
      encoding: 'utf8',
    })
  }
  const text = cli(source)
  assert.equal(text.status, 0)
  assert.equal(text.stdout, format(source))
  assert.equal(cli(source, '--check').status, 1)
  assert.equal(cli(text.stdout, '--check').status, 0)
  const info = documentInfo('state a=3\r\nstate b=5')
  assert.deepEqual(info.formatting()[0].range.end, { line: 1, character: 9 })
  assert.deepEqual(documentInfo('fn broken(').formatting(), [])
  const messages = [],
    handle = session(x => messages.push(x))
  const textDocument = { uri: 'untitled:script.vey', text: source, version: 2 }
  handle({ method: 'initialize', id: 1 })
  handle({ method: 'textDocument/didOpen', params: { textDocument } })
  handle({ method: 'textDocument/formatting', id: 2, params: { textDocument } })
  assert.equal(messages[0].result.capabilities.documentFormattingProvider, true)
  assert.equal(messages.at(-1).result[0].newText, text.stdout)
})
