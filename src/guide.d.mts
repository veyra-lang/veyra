export interface Guide {
  format: 'veyra.guide.1'
  examples: Record<string, string>
  text: string
}
export interface KeywordHelp {
  format: 'veyra.term.1'
  key: string
  meaning: string
  lowering: string
  example: string
  chapter: string
  text: string
}
export function guide(): Guide
export function guide(topic: string): Guide | KeywordHelp
