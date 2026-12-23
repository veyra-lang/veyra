import { protect } from './policy.mjs'
import { mkdirSync, writeFileSync as write, copyFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { program, mark, sails, withBrand } from './brand.mjs'
import { inline, text, bundle } from './build.mjs'
import { motion, cuts } from '../brand/motion.mjs'
import { family } from './gallery.mjs'

export async function buildMotion() {
  const engine = motion(program),
    folder = 'docs/mark/'
  mkdirSync(folder, { recursive: true })
  const cells = cuts
    .map(
      ([title, ms, t], i) =>
        `<button data-cut="${i}" title="Play ${title}"><svg viewBox="-360 -200 720 400" aria-hidden="true">${engine.frame(i, t)}</svg><span><i>${String(i + 1).padStart(2, '0')}</i> ${title}</span></button>`,
    )
    .join('')
  const player = await bundle('brand/player.mjs', {
    __PROGRAM__: JSON.stringify(Buffer.from(program).toString('base64')),
  })
  const html =
    withBrand(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Motion · Veyra</title><link rel="icon" href="__FAVICON__"><style>
${family('Manrope', 'manrope', 800)}${family('Manrope', 'manrope', 600)}${family('Plex', 'ibm-plex-mono', 500)}${text('brand/player.css')}
</style><body><header><div><a href="../index.html"><!--MARK-->VEYRA</a><span>Motion</span></div><nav><a href="sails.vey" download>Download source</a><a href="veyra-motion.zip" class="pack" download>All ten</a></nav></header>
<main><section><div class="player">
<svg viewBox="-360 -200 720 400" role="img" id="picture" aria-label="Veyra logo">${engine.frame(0, 1)}</svg>
<article><h1 id="name" aria-live="polite">01 / Slipstream</h1><div class="tools"><select id="surface" aria-label="Export style"><option value="title">Title</option><option value="light">On light</option><option value="dark">On dark</option></select><a id="vector" download>SVG</a><a id="film" download>MP4</a></div></article>
<div class="strip"><button id="play">Play</button><button id="back" aria-label="Previous">←</button><button id="next" aria-label="Next">→</button>
<input id="track" type="range" min="0" max="1000" aria-label="Frame"><output aria-live="off" id="position"></output>
<select id="speed" aria-label="Playback speed"><option value="1">1×</option><option value=".5">½×</option><option value=".25">¼×</option><option value=".1">⅒×</option></select>
<label><input id="loop" type="checkbox">Loop</label></div></div></section>
<div id="cuts">${cells}</div>
<footer><span>1–9, 0 to select &nbsp; / &nbsp; ← → to switch &nbsp; / &nbsp; Space to replay</span><a href="mark.svg" download>Static mark</a><a href="sails.vey" download>Veyra · ${program.length.toLocaleString('en-US')} B Wasm</a></footer>
</main><script>${inline(player)}</script><script type="text/plain">${inline(text('LICENSE') + text('node_modules/@fontsource/manrope/LICENSE') + text('node_modules/@fontsource/ibm-plex-mono/LICENSE'))}</script></body></html>`)
  write(folder + 'index.html', protect(html))
  copyFileSync('brand/mark.svg', folder + 'mark.svg')
  write(folder + 'sails.vey', sails)
  write(folder + 'sails.wasm', program)
  copyFileSync('brand/README.md', folder + 'README.md')
  const files = ['mark.svg', 'sails.vey', 'sails.wasm', 'index.html', 'README.md']
  for (const [i, [name, duration]] of cuts.entries()) {
    const n = Math.ceil(duration * 0.06)
    const base = name.toLowerCase().replaceAll(' ', '-')
    for (const surface of ['title', 'light', 'dark']) {
      const symbol = surface !== 'title',
        key = base + (symbol ? '-' + surface : '')
      const box = symbol
        ? 'width="720" height="720" viewBox="-145 -173 290 290"'
        : 'width="1440" height="800" viewBox="-360 -200 720 400"'
      const render = t => engine.frame(i, t, { symbol, surface })
      const prefix = 'vy-' + key
      let svg = `<svg xmlns="http://www.w3.org/2000/svg" ${box} role="img" aria-label="Veyra · ${name}"><style>.${prefix}-step{visibility:hidden}@media(prefers-reduced-motion:no-preference){@keyframes ${prefix}-show{from,to{visibility:visible}}@keyframes ${prefix}-wait{from,to{visibility:hidden}}.${prefix}-step{animation:${prefix}-show ${(duration / n + 0.08).toFixed(3)}ms}.${prefix}-end{animation:${prefix}-wait ${duration}ms}}</style><g class="${prefix}-end">${render(1)}</g>`
      for (let k = 0; k < n; k++)
        svg += `<g class="${prefix}-step" style="animation-delay:${((k * duration) / n).toFixed(3)}ms">${render(k / n)}</g>`
      write(folder + key + '.svg', svg + '</svg>')
      files.push(key + '.svg')
    }
    files.push(base + '.mp4')
  }
  if (files.every(f => existsSync(folder + f))) {
    copyFileSync('LICENSE', folder + 'LICENSE.txt')
    execFileSync(
      process.env.PYTHON || 'python3',
      [resolve('tools/archive.py'), 'veyra-motion.zip', ...files, 'LICENSE.txt'],
      { cwd: resolve(folder) },
    )
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildMotion()
