import { measurements } from './measurements.mjs'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { views } from './views.mjs'
import { entries, route } from './entries.mjs'
import { page, html, code, file, repo } from '../site/base.mjs'
import { bundle, text } from '../../tools/build.mjs'
import { fileURLToPath } from 'node:url'

export async function buildWorkshop() {
  const samples = text('results/workshop.json')
  const report = JSON.parse(samples)
  file('benchmarks/workshop.json', samples)
  const js = await bundle('web/workshop/client.mjs', { 'process.env.NODE_ENV': '"production"' })
  file('workshop/app.js', js)
  file(
    'workshop/THIRD_PARTY.txt',
    ['react', 'react-dom', 'scheduler']
      .map(name => name + '\n' + text('node_modules/' + name + '/LICENSE'))
      .join('\n\n'),
  )
  for (const [i, [id, name, pitch, about, snippet]] of entries.entries()) {
    const ssr = renderToString(h(views[id]))
    const kernel =
      id === 'renderer'
        ? 'packages/react/kernels/keys.vey'
        : 'packages/tools/kernels/' + id + '.vey'
    const pkg = id === 'renderer' ? 'react' : 'tools'
    const next = entries[(i + 1) % entries.length]
    const links = entries
      .map(
        ([key, title], n) =>
          `<a href="${route(key)}" ${id === key ? 'aria-current="page"' : ''}><span class="num">${n === 10 ? 'UI' : String(n + 1).padStart(2, '0')}</span>${html(title)}</a>`,
      )
      .join('')
    const body = `<div class="frame workshop">
    <aside class="index"><h2>Workshop</h2><nav aria-label="Tools">${links}</nav></aside>
    <article class="readout"><h1>${name}</h1><p class="lead">${pitch}</p>
    <div id="sample" data-view="${id}">${ssr}</div>
    <p class="reading">${about} ${id === 'renderer' ? '<a class="text-link" href="../benchmarks/dom.html">Compare nine updates across two browsers</a>' : ''}</p>
    ${measurements(id, report)}
    <div class="code">
      ${code(snippet, 'TypeScript · @veyra-lang/' + pkg)}
      <details><summary>Read the Veyra kernel</summary>${code(text(kernel), kernel.split('/').at(-1))}</details>
      <details><summary>Install in a project</summary>${code('npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-' + pkg + '-0.1.3.tgz' + (pkg === 'react' ? ' react react-dom' : ''), 'Shell')}
      <p class="reading">The precompiled modules have several capacities. The wrapper selects the smallest one that fits. <a href="${repo}/tree/main/packages/${pkg}">Package sources</a> · <a href="../downloads/veyra-0.1.3-packages.zip">npm archives (.zip)</a></p></details>
    </div>
    <div class="journey"><a href="../guide/react.html">React integration</a><a href="${route(next[0])}">${next[1]}</a></div>
    <p class="small sub" style="margin-top:25px"><a href="THIRD_PARTY.txt">Third-party notices</a></p>
    </article></div>`
    page('workshop/' + route(id), {
      title: name,
      active: 'Workshop',
      description: pitch,
      body,
      styles: text('web/workshop/style.css'),
      head: '<script defer src="app.js"></script>',
    })
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildWorkshop()
