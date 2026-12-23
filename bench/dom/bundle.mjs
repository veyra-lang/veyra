import { readFileSync as read } from 'node:fs'
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { posix } from 'node:path'
import assert from 'node:assert/strict'

// Use the original release, including its Wasm and JSX runtime. Extract only
// the requested files to memory. Both releases use the same core compiler.
const manifest = JSON.parse(read('web/static/downloads/veyra-0.1.1-manifest.json'))
export const prev = manifest.find(p => p.name === '@veyra-lang/react')
const archive = 'web/static/downloads/' + prev.archive
assert.equal(
  prev.integrity,
  'sha512-' + createHash('sha512').update(read(archive)).digest('base64'),
)
const historical = {
  name: 'previous',
  setup(api) {
    api.onResolve({ filter: /^previous:/ }, ({ path }) => ({
      path: path.slice(9),
      namespace: 'previous',
    }))
    api.onResolve({ filter: /^\./, namespace: 'previous' }, ({ path, importer }) => ({
      path: posix.join(posix.dirname(importer), path),
      namespace: 'previous',
    }))
    api.onLoad({ filter: /.*/, namespace: 'previous' }, ({ path }) => {
      assert(prev.files.includes(path) && /^[a-z0-9/-]+\.mjs$/.test(path))
      return {
        contents: execFileSync('tar', ['-xOzf', archive, 'package/' + path]),
        loader: 'js',
        resolveDir: process.cwd(),
      }
    })
  },
}
export async function domBundle() {
  const app = await build({
    entryPoints: ['bench/dom/client.mjs'],
    bundle: true,
    format: 'iife',
    target: 'es2022',
    write: false,
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [historical],
    minify: true,
  })
  return app.outputFiles[0].text
}
