import { protect } from '../../tools/policy.mjs'
import { fileURLToPath } from 'node:url'
import {
  mkdirSync,
  readFileSync as read,
  writeFileSync as write,
  copyFileSync as copy,
} from 'node:fs'
import { dirname } from 'node:path'
import { withBrand } from '../../tools/brand.mjs'
import { bundle, text, inline } from '../../tools/build.mjs'
import { release } from '../../tools/npm/manifests.mjs'
import { version } from '../../src/index.mjs'
import { displaySource } from '../../tools/style.mjs'
export const url = 'https://veyra-lang.github.io/veyra/'
export const repo = 'https://github.com/veyra-lang/veyra'
import { html, highlight, veyraCode } from '../lab/highlight.mjs'
export { html, highlight }
export const number = n => n.toLocaleString('en-US')
export const slug = s =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export const size = n =>
  n < 1024
    ? n + ' B'
    : n < 1048576
      ? (n / 1024).toFixed(1) + ' KiB'
      : (n / 1048576).toFixed(2) + ' MiB'
export function code(s, lang = 'veyra', extra = '') {
  const veyra = /^veyra$/i.test(lang) || lang.endsWith('.vey')
  if (veyra) s = displaySource(s, lang)
  return `<div class="snippet"><div class="snippet-top"><span>${veyra && lang.endsWith('.vey') ? 'Veyra source · ' : ''}${html(lang)}</span>${extra}<button type="button" data-copy>Copy</button></div><pre tabindex="0"><code>${veyra ? veyraCode(s.trimEnd()) : highlight(s.trimEnd())}</code></pre></div>`
}
export function file(name, value) {
  mkdirSync(dirname('docs/' + name), { recursive: true })
  write('docs/' + name, value)
}
export async function common() {
  file('.nojekyll', '')
  file(
    'assets/site.css',
    (text('web/site/site.css') + text('web/site/term-help.css')).replace(
      /url\(([a-z-]+-latin-(\d+)-normal\.woff2)\)/g,
      (_, font, n) => {
        const dir = font.split('-latin-')[0]
        return (
          'url(data:font/woff2;base64,' +
          read('node_modules/@fontsource/' + dir + '/files/' + font).toString('base64') +
          ')'
        )
      },
    ),
  )
  file('assets/site.js', await bundle('web/site/header.mjs'))
  let notices = ''
  for (const [name, weights] of [
    ['manrope', [600, 800]],
    ['ibm-plex-mono', [500]],
    ['literata', [600]],
  ]) {
    notices += '\n' + name + '\n' + text('node_modules/@fontsource/' + name + '/LICENSE') + '\n'
    for (const n of weights) {
      const f = `${name}-latin-${n}-normal.woff2`
      copy('node_modules/@fontsource/' + name + '/files/' + f, 'docs/assets/' + f)
    }
  }
  file('assets/fonts.txt', notices)
  file('LICENSE.txt', text('LICENSE'))
  copy('brand/mark.svg', 'docs/assets/mark.svg')
}
export function page(
  path,
  { title, description, active = '', body, styles = '', head = '', js = '', cls = '' },
) {
  const prefix = '../'.repeat(path.split('/').length - 1)
  const home = prefix + 'index.html'
  const nav = [
    ['Guide', 'guide/'],
    ['Playground', 'lab/'],
    ['Demos', '#gallery'],
    ['Workshop', 'workshop/'],
    ['Benchmarks', 'benchmarks/'],
  ]
  const link = target => (target.startsWith('#') ? home + target : prefix + target + 'index.html')
  const github = `<a class="git" href="${repo}">GitHub</a>`
  const headTitle =
    title === 'Veyra' ? 'Veyra · A programming language for real-time software' : title + ' · Veyra'
  const markup = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${html(headTitle)}</title><meta name="description" content="${html(description)}"><meta name="theme-color" content="#f8f6ef"><link rel="canonical" href="${url + path.replace(/index\.html$/, '')}"><link rel="icon" href="__FAVICON__">
<meta property="og:title" content="${html(headTitle)}"><meta property="og:description" content="${html(description)}"><meta property="og:type" content="website"><meta property="og:image" content="${url}assets/share.png">
<link rel="stylesheet" href="${prefix}assets/site.css"><style>${styles}</style>${head}</head><body class="${cls}">
<a class="skip" href="#content">Skip to content</a>
<header class="mast"><div class="frame"><a class="wordmark" href="${home}" aria-label="Veyra home"><!--MARK-->VEYRA</a>
<button id="mobile-nav" aria-expanded="false" aria-controls="sections">Menu</button>
<nav id="sections" aria-label="Main">${nav.map(([title, path]) => `<a href="${link(path)}" ${title === active ? 'aria-current="page"' : ''}>${title}</a>`).join('')}${github}</nav>
</div></header>
<main id="content">${body}</main>
<footer class="frame site-footer"><div><a class="wordmark" href="${home}"><!--MARK-->VEYRA</a><small>${version} · Preview</small></div>
<nav aria-label="Project links"><a href="${prefix}downloads/veyra-${release.kit}-packages.zip" download>npm kit (.zip)</a><a href="${link('mark/')}">Motion</a><a href="${prefix}llms.txt">llms.txt</a><a href="${prefix}LICENSE.txt">MITNC-1.0</a><a href="${prefix}assets/fonts.txt">Fonts</a>${github}</nav></footer>
<script src="${prefix}assets/site.js"></script>${js ? '<script>' + inline(js) + '</script>' : ''}</body></html>`
  file(path, protect(withBrand(markup)))
}
