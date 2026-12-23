import type { Source, Options, Manifest } from './index.mjs'
export function compileC(
  input: Source,
  options?: Pick<Options, 'file' | 'simd' | 'tests' | 'optimize' | 'maxBytes'> & {
    library?: boolean
    entry?: string
    budget?: number
  },
): { code: string; header: string; manifest: Manifest }
