// Opt into .vey modules and marked TypeScript kernels in a trusted Node process.
import { registerHooks, stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { emitModule, transformKernels } from './index.mjs'

export function register() {
  return registerHooks({
    load(url, context, next) {
      if (!url.startsWith('file:')) return next(url, context)
      const name = fileURLToPath(url)
      if (name.endsWith('.vey')) {
        const { code } = emitModule(readFileSync(name, 'utf8'), name)
        return { format: 'module', source: code, shortCircuit: true }
      }
      if (/\.(m?ts)$/.test(name) && !name.replaceAll('\\', '/').includes('/node_modules/')) {
        const src = readFileSync(name, 'utf8')
        if (src.includes('// @veyra')) {
          const { code, skipped, kernels } = transformKernels(src)
          for (const s of skipped)
            console.warn(`${name}:${s.line} · Original TypeScript kept. ${s.reason}`)
          if (!kernels.length) return next(url, context)
          return {
            format: 'module',
            source: stripTypeScriptTypes(code, { mode: 'strip' }),
            shortCircuit: true,
          }
        }
      }
      return next(url, context)
    },
  })
}
export default register()
