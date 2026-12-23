import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { documentInfo } from '../src/language-service.mjs'

test('language service highlights a broken reference and locates Unicode function names', () => {
  const text = 'fn высота(x:int)->int=x+1\npub fn main()->int = высота(6)'
  const a = documentInfo(text)
  assert.deepEqual(a.diagnostics, [])
  assert.equal(a.lookup({ line: 1, character: 23 }).range.start.line, 0)
  assert.ok(a.complete().some(c => c.label === 'высота'))
  assert.match(documentInfo(text.slice(0, -3) + 'ь(1)').diagnostics[0].message, /Did you mean/)
})
test('streamed LSP session handles UTF-8 framing, a full edit, completion and close', () => {
  const textDocument = {
    uri: 'untitled:ex.vey',
    text: 'state n=1\npub fn main()->int=n+ошибка',
    version: 1,
  }
  const msg = (method, id, params = {}) => {
    const json = JSON.stringify({ jsonrpc: '2.0', method, id, params })
    return 'Content-Length: ' + Buffer.byteLength(json) + '\r\n\r\n' + json
  }
  const input = [
    msg('initialize', 1),
    msg('initialized'),
    msg('textDocument/didOpen', undefined, { textDocument }),
    msg('textDocument/didChange', undefined, {
      textDocument: { ...textDocument, version: 2 },
      contentChanges: [{ text: 'state n=1\npub fn main()->int=n+1' }],
    }),
    msg('textDocument/completion', 2, { textDocument }),
    msg('textDocument/definition', 3, { textDocument, position: { line: 1, character: 19 } }),
    msg('textDocument/didClose', undefined, { textDocument }),
    msg('shutdown', 4),
    msg('exit'),
  ].join('')
  const result = spawnSync(process.execPath, ['src/lsp.mjs'], { input, encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  const replies = result.stdout
    .split(/Content-Length: \d+\r\n\r\n/)
    .slice(1)
    .map(s => JSON.parse(s))
  assert.equal(replies[1].params.diagnostics[0].code, 'V2102')
  assert.equal(replies[2].params.diagnostics.length, 0)
  assert.ok(replies[3].result.some(item => item.label === 'main'))
  assert.equal(replies[4].result.range.start.line, 0)
  assert.equal(replies[5].params.diagnostics.length, 0)
})

test('list iteration distinguishes index type from element type', () => {
  const code = 'list data: double[8]\npub fn sum(){for i,v in data {let x=v}}'
  const doc = documentInfo(code)
  const pos = code.split('\n')[1].lastIndexOf('v')
  assert.equal(doc.lookup({ line: 1, character: pos }).detail, 'for v: double')
})
