import { readFileSync } from 'node:fs'
import { emitModule, transformKernels, writeTypes } from '@veyra-lang/typescript'
export default function veyra({ declarations = false } = {}) {
  return {
    name: 'veyra',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith('.vey')) return null
      const { code } = emitModule(readFileSync(id, 'utf8'), id)
      if (declarations) writeTypes(id)
      return { code, map: null }
    },
    transform(text, id) {
      if (!id.endsWith('.ts') || id.includes('/node_modules/') || !text.includes('// @veyra'))
        return null
      const { code, skipped, kernels } = transformKernels(text)
      for (const skip of skipped)
        this.warn(`${id}:${skip.line} · Original TypeScript kept. ${skip.reason}`)
      if (!kernels.length) return null
      return { code, map: null }
    },
  }
}
