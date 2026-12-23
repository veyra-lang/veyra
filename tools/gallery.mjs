import { protect } from './policy.mjs'
import { withBrand } from './brand.mjs'
import { mkdirSync, writeFileSync as write, readFileSync as read, existsSync } from 'node:fs'
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { compile, instantiate } from '../src/index.mjs'
import { catalog, preview } from '../gallery/catalog.mjs'
import { inline, text } from './build.mjs'
import { fileURLToPath } from 'node:url'

const names = { 'press-start-2p': 400, 'ibm-plex-mono': 600 }
export function family(f, font, w) {
  return ['cyrillic', 'latin']
    .map(locale => {
      const file = `node_modules/@fontsource/${font}/files/${font}-${locale}-${w}-normal.woff2`
      const range =
        locale === 'latin'
          ? 'U+0000-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+FEFF'
          : 'U+0400-052F,U+2116'
      return `@font-face{font-family:${f};font-weight:${f === 'Title' ? 700 : w};font-display:swap;src:url(data:font/woff2;base64,${read(file).toString('base64')}) format('woff2');unicode-range:${range}}`
    })
    .join('\n')
}
export async function buildEntry(meta, study) {
  const base = 'gallery/' + meta.id,
    src = text(base + '/sim.vey')
  const artifact = compile(src, { file: meta.id + '.vey' })
  meta = { ...meta, gl: ['deep', 'rail', 'orbit', 'islands', 'maze'].includes(meta.id) }
  let warm = ''
  if (meta.id === 'wind') {
    const vm = instantiate(artifact)
    vm.exports.init(0)
    vm.exports.advance(2470)
    const end = vm.arrays['next.o'].byteOffset
    warm = gzipSync(new Uint8Array(vm.exports.memory.buffer, 0, end)).toString('base64')
  }
  const data = Buffer.from(artifact.bytes).toString('base64')
  const module = `import {boot,problem} from './gallery/shell.mjs'
    import create from './${base}/view.mjs'
    const bytes=Uint8Array.from(atob('${data}'),c=>c.charCodeAt(0))
    boot({meta:${JSON.stringify(meta)},source:${JSON.stringify(src)},bytes,create,proof:${JSON.stringify(study ?? null)}}).catch(problem)`
  const result = await build({
    define: { __WARM__: JSON.stringify(warm) },
    stdin: { contents: module, resolveDir: process.cwd() },
    loader: { '.vey': 'text', '.webp': 'dataurl', '.jpg': 'dataurl', '.png': 'dataurl' },
    target: 'es2022',
    bundle: true,
    treeShaking: true,
    minify: true,
    write: false,
    platform: 'browser',
    format: 'iife',
    legalComments: 'none',
    charset: 'utf8',
  })
  const fonts =
    family('Manrope', 'manrope', 600) +
    family('Manrope', 'manrope', 800) +
    family('Plex', 'ibm-plex-mono', 500) +
    family('Title', meta.face, names[meta.face] || 700)
  const css =
    fonts +
    text('gallery/shell.css') +
    text('web/site/term-help.css') +
    (existsSync(base + '/style.css') ? text(base + '/style.css') : '')
  const licenses = [...new Set(['manrope', 'ibm-plex-mono', meta.face])].map(
    font => font + '\n' + text('node_modules/@fontsource/' + font + '/LICENSE'),
  )
  if (meta.gl) licenses.push(text('node_modules/three/LICENSE'))
  licenses.unshift(text('LICENSE'))
  const html = withBrand(text('gallery/shell.html'))
    .replace('/*CSS*/', () => css)
    .replaceAll('__ACCENT__', meta.accent)
    .replaceAll('__NAME__', meta.name)
    .replaceAll('__ID__', meta.id)
    .replaceAll('__BG__', meta.bg)
    .replace('/*JS*/', () => inline(result.outputFiles[0].text))
    .replace(
      '</body>',
      () =>
        '<script type="text/plain" id="licenses">' +
        inline(licenses.join('\n\n')) +
        '</script></body>',
    )
  const folder = 'docs/d/' + meta.id
  mkdirSync(folder, { recursive: true })
  write(folder + '/index.html', protect(html))
  if (meta.id === 'link') {
    const v = instantiate(artifact)
    v.call('Pulse_pack', 41, 0.75, true, 2)
    write(folder + '/probe.bin', v.arrays.Pulse_bytes)
  }
  console.log(meta.id, Math.round(html.length / 1024) + 'KiB · Wasm', artifact.bytes.length)
  return artifact
}
export async function allDemos(only = []) {
  const proof = existsSync('results/proof.json') ? JSON.parse(text('results/proof.json')) : {}
  for (const meta of catalog.slice(1).concat(preview.filter(m => only.includes(m.id)))) {
    if (only.length && !only.includes(meta.id)) continue
    try {
      await buildEntry(meta, proof[meta.id]?.panel)
    } catch (err) {
      console.error(meta.id, String(err))
      throw err
    }
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await allDemos(process.argv.slice(2))
