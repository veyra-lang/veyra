#!/usr/bin/env node
// LSP 3.17 over stdio, with full document synchronization and UTF-16 positions.
import { documentInfo } from './language-service.mjs'
import { pathToFileURL } from 'node:url'
export function session(send, exit = () => {}) {
  const opened = new Map()
  let closing = false
  function notify(uri, diagnostics, version) {
    send({
      jsonrpc: '2.0',
      method: 'textDocument/publishDiagnostics',
      params: { uri, version, diagnostics },
    })
  }
  return ({ method, id, params = {} }) => {
    const source = params.textDocument,
      uri = source?.uri,
      doc = opened.get(uri)
    const respond = result => {
      if (id !== undefined) send({ jsonrpc: '2.0', id, result })
    }
    if (method === 'exit') return exit(closing ? 0 : 1)
    if (closing) return respond(null)
    switch (method) {
      case 'initialize':
        return respond({
          capabilities: {
            textDocumentSync: 1,
            positionEncoding: 'utf-16',
            hoverProvider: true,
            definitionProvider: true,
            documentSymbolProvider: true,
            documentFormattingProvider: true,
            completionProvider: {},
          },
        })
      case 'shutdown':
        closing = true
        opened.clear()
        return respond(null)
      case 'textDocument/didOpen':
      case 'textDocument/didChange': {
        const text = params.contentChanges?.at(-1)?.text ?? source.text
        if (typeof text !== 'string' || typeof uri !== 'string') break
        const info = documentInfo(text, uri)
        opened.set(uri, info)
        notify(uri, info.diagnostics, source.version)
        break
      }
      case 'textDocument/didClose':
        opened.delete(uri)
        notify(uri, [])
        break
      case 'textDocument/formatting':
        return respond(doc?.formatting() ?? [])
      case 'textDocument/completion':
        return respond(doc?.complete() ?? [])
      case 'textDocument/documentSymbol':
        return respond(doc?.symbols ?? [])
      case 'textDocument/definition':
      case 'textDocument/hover': {
        if (method.endsWith('hover')) {
          const value = doc?.hover(params.position)
          return respond(value ? { contents: { kind: 'plaintext', value } } : null)
        }
        const symbol = doc?.lookup(params.position)
        return respond(symbol ? { uri, range: symbol.selectionRange } : null)
      }
      default:
        if (id !== undefined)
          send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Unsupported method' } })
    }
  }
}

if (
  (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) ||
  process.argv[1]?.endsWith('veyra-lsp')
) {
  const handle = session(
    value => {
      const json = JSON.stringify(value)
      process.stdout.write('Content-Length: ' + Buffer.byteLength(json) + '\r\n\r\n' + json)
    },
    status => process.exit(status),
  )
  let bytes = Buffer.alloc(0)
  process.stdin.on('data', data => {
    bytes = Buffer.concat([bytes, data])
    for (;;) {
      const offset = bytes.indexOf('\r\n\r\n')
      if (offset > 8192 || (offset < 0 && bytes.length > 8192)) process.exit(1)
      if (offset < 0) break
      const length = Number(
        bytes.toString('ascii', 0, offset).match(/^Content-Length:\s*([0-9]+)\s*$/im)?.[1],
      )
      if (!Number.isSafeInteger(length) || length > 4 * 1024 * 1024) process.exit(1)
      const end = offset + 4 + length
      if (bytes.length < end) break
      try {
        handle(JSON.parse(bytes.toString('utf8', offset + 4, end)))
      } catch {
        const error =
          '{"jsonrpc":"2.0","id":null,"error":{"code":-32700,"message":"Invalid message"}}'
        process.stdout.write('Content-Length: ' + Buffer.byteLength(error) + '\r\n\r\n' + error)
      }
      bytes = bytes.subarray(end)
    }
  })
}
