import { protect } from './policy.mjs'
import { displaySource } from './style.mjs'
import { withBrand } from './brand.mjs'
import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync } from 'node:fs'
import { compile, version } from '../src/index.mjs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
export const text = p => read(p, 'utf8')
export const inline = s => s.replace(/<\/script/gi, '<\\/script')
export function fonts() {
  let css = ''
  for (const [name, font, weights] of [
    ['Manrope', 'manrope', [600, 800]],
    ['Russo One', 'russo-one', [400]],
  ]) {
    for (const weight of weights)
      for (const mode of ['latin', 'cyrillic']) {
        const file =
          'node_modules/@fontsource/' +
          font +
          '/files/' +
          font +
          '-' +
          mode +
          '-' +
          weight +
          '-normal.woff2'
        const src = read(file).toString('base64')
        css += `@font-face{font-family:"${name}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${src}) format('woff2');unicode-range:${mode === 'latin' ? 'U+0000-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+FEFF' : 'U+0400-052F,U+2116'};}\n`
      }
  }
  return css
}
export async function bundle(file, define = {}) {
  const b = await build({
    entryPoints: [file],
    platform: 'browser',
    format: 'iife',
    target: 'es2022',
    write: false,
    charset: 'utf8',
    plugins: [
      {
        name: 'example-style',
        setup(api) {
          api.onLoad({ filter: /\.vey$/ }, ({ path }) =>
            path.replaceAll('\\', '/').includes('/examples/')
              ? { contents: displaySource(text(path), path), loader: 'text' }
              : undefined,
          )
        },
      },
    ],
    legalComments: 'none',
    bundle: true,
    loader: { '.vey': 'text', '.wasm': 'binary', '.md': 'text' },
    minify: true,
    define,
  })
  return b.outputFiles[0].text
}
export const notices = () =>
  [
    ['Veyra ' + version, 'LICENSE'],
    ['Three.js', 'node_modules/three/LICENSE'],
    ['Manrope', 'node_modules/@fontsource/manrope/LICENSE'],
    ['Russo One', 'node_modules/@fontsource/russo-one/LICENSE'],
  ]
    .map(([name, file]) => name + '\n\n' + text(file))
    .join('\n\n')
export async function buildGame() {
  const worker = await bundle('game/work.mjs')
  const js = await bundle('game/main.mjs', { __WORKER__: JSON.stringify(worker) })
  const html = withBrand(text('game/index.html'))
    .replace(
      '/*STYLE*/',
      () => text('game/ui.css').replace('/*FONT*/', fonts) + text('web/site/term-help.css'),
    )
    .replace('/*CODE*/', () => inline(js))
    .replace(
      '</body>',
      () => '<script type="text/plain" id="licenses">' + inline(notices()) + '</script>\n</body>',
    )
  for (const dir of ['dist', 'docs/play']) {
    mkdirSync(dir, { recursive: true })
    write(dir + '/index.html', protect(html))
  }
  const sources = ['profile', 'flight', 'bridge', 'bot'].map(n => ({
    name: n + '.vey',
    source: text('game/' + n + '.vey'),
  }))
  write('dist/flight.wasm', compile(sources).bytes)
  write('dist/swarm.wasm', compile('const MOTES=65_536\n' + text('game/swarm.vey')).bytes)
  write('dist/NOTICES.txt', notices())
  console.log('Game built • ' + Buffer.byteLength(html) + ' bytes')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildGame()
