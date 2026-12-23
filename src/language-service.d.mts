import type { Manifest } from './index.mjs'
interface Position {
  line: number
  character: number
}
interface Range {
  start: Position
  end: Position
}
interface Completion {
  label: string
  kind: number
  insertText?: string
  detail?: string
}
interface SymbolInfo {
  name: string
  kind: number
  detail: string
  range: Range
  selectionRange: Range
}
export const completions: Completion[]
export function documentInfo(
  source: string,
  uri?: string,
): {
  symbols: SymbolInfo[]
  diagnostics: Array<{
    range: Range
    message: string
    code: string
    source: string
    severity: number
  }>
  manifest?: Manifest
  hover(position: Position): string | undefined
  lookup(position: Position): SymbolInfo | undefined
  formatting(): Array<{ range: Range; newText: string }>
  complete(): Completion[]
}
