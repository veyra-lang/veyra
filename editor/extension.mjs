import * as editor from 'vscode'
import { documentInfo } from '../src/language-service.mjs'
const range = r => new editor.Range(r.start.line, r.start.character, r.end.line, r.end.character)
export function activate(context) {
  const docs = new Map(),
    diag = editor.languages.createDiagnosticCollection('veyra')
  const sync = doc => {
    if (doc.languageId !== 'veyra') return
    const info = documentInfo(doc.getText(), doc.uri.toString())
    docs.set(doc, info)
    diag.set(
      doc.uri,
      info.diagnostics.map(d =>
        Object.assign(
          new editor.Diagnostic(range(d.range), d.message, editor.DiagnosticSeverity.Error),
          { code: d.code, source: 'Veyra' },
        ),
      ),
    )
  }
  const register = fn => context.subscriptions.push(fn)
  register(diag)
  register(editor.workspace.onDidOpenTextDocument(sync))
  register(editor.workspace.onDidChangeTextDocument(e => sync(e.document)))
  register(
    editor.workspace.onDidCloseTextDocument(doc => {
      docs.delete(doc)
      diag.delete(doc.uri)
    }),
  )
  register(
    editor.languages.registerHoverProvider('veyra', {
      provideHover(doc, pos) {
        const value = docs.get(doc)?.hover(pos)
        if (value) return new editor.Hover(new editor.MarkdownString().appendText(value))
      },
    }),
  )
  register(
    editor.languages.registerDefinitionProvider('veyra', {
      provideDefinition(doc, pos) {
        const s = docs.get(doc)?.lookup(pos)
        if (s) return new editor.Location(doc.uri, range(s.selectionRange))
      },
    }),
  )
  register(
    editor.languages.registerDocumentSymbolProvider('veyra', {
      provideDocumentSymbols(doc) {
        return docs
          .get(doc)
          ?.symbols.map(
            s =>
              new editor.DocumentSymbol(
                s.name,
                s.detail,
                s.kind - 1,
                range(s.range),
                range(s.selectionRange),
              ),
          )
      },
    }),
  )
  register(
    editor.languages.registerDocumentFormattingEditProvider('veyra', {
      provideDocumentFormattingEdits(doc) {
        return docs
          .get(doc)
          ?.formatting()
          .map(e => editor.TextEdit.replace(range(e.range), e.newText))
      },
    }),
  )
  register(
    editor.languages.registerCompletionItemProvider('veyra', {
      provideCompletionItems(doc) {
        return docs
          .get(doc)
          ?.complete()
          .map(c =>
            Object.assign(new editor.CompletionItem(c.label), {
              insertText: c.insertText ?? c.label,
              detail: c.detail,
            }),
          )
      },
    }),
  )
  editor.workspace.textDocuments.forEach(sync)
}
