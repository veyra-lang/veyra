import { fileURLToPath } from 'node:url'
import { guideListings } from './listings.mjs'
import { Marked, Renderer } from 'marked'
import { chapters } from './catalog.mjs'
import { page, html, code, slug, repo, file, url } from '../site/base.mjs'
import { bundle, text } from '../../tools/build.mjs'
import { guide } from '../../src/guide.mjs'
import { copyFileSync as copy } from 'node:fs'

const names = new Set(chapters.map(c => c[0]))
function render(id) {
  const renderer = new Renderer(),
    toc = []
  const raw = text('manual/' + id + '.md')
  const md = raw
    .replace(/\]\(([a-z-]+)\.md([#\w-]*)\)/g, (_, name, fragment) => {
      if (!names.has(name)) throw Error('Missing guide ' + name)
      return '](' + name + '.html' + fragment + ')'
    })
    .replaceAll('](' + url, '](../')
    .replace(
      /\]\(\.\.\/([^#)]*\/)(#[^)]*)?\)/g,
      (_, base, frag) => '](../' + base + 'index.html' + (frag || '') + ')',
    )
    .replaceAll('](../#', '](../index.html#')
  renderer.heading = function ({ text, tokens, depth }) {
    const tag = slug(text),
      content = this.parser.parseInline(tokens)
    if (depth === 2) toc.push([tag, text])
    return `<h${depth} id="${tag}">${content}</h${depth}>`
  }
  renderer.table = function (token) {
    return (
      '<div class="wide-table" tabindex="0">' +
      Renderer.prototype.table.call(this, token) +
      '</div>'
    )
  }
  renderer.code = guideListings(id)
  const content = new Marked({ renderer, gfm: true }).parse(md)
  return { content, toc, raw }
}
export async function buildGuide() {
  const pages = chapters.map(([id, title, category, summary]) => ({
    id,
    title,
    category,
    summary,
    ...render(id),
  }))
  const search = []
  for (const { id, title, raw } of pages) {
    for (const s of raw.split(/^## /m)) {
      const [heading, ...paragraphs] = s.trim().split('\n')
      const section = heading.startsWith('# ') ? heading.slice(2) : heading
      const href = id + '.html' + (heading.startsWith('# ') ? '' : '#' + slug(heading))
      search.push({ title, section, text: paragraphs.join(' ').replace(/\s+/g, ' '), href })
    }
  }
  file('guide/run.js', text('web/guide/run.mjs'))
  file(
    'guide/search.js',
    await bundle('web/guide/client.mjs', { __SEARCH__: JSON.stringify(search) }),
  )
  for (const [i, { id, title, category, summary, content, toc }] of pages.entries()) {
    const prev = pages[i - 1],
      next = pages[i + 1]
    const links = pages
      .map(
        (c, j) =>
          (c.category !== pages[j - 1]?.category ? `<h2>${c.category}</h2>` : '') +
          `<a href="${c.id}.html" ${c.id === id ? 'aria-current="page"' : ''}>${html(c.title)}</a>`,
      )
      .join('')
    const body = `<div class="frame book">
      <aside class="side" id="sidebar"><div class="searchbar"><input id="search-docs" type="search" aria-label="Search the guide" placeholder="Search the guide   /" maxlength="160" autocomplete="off"><button type="button" id="open-docs" aria-controls="directory" aria-expanded="false">Chapters</button></div>
        <div class="directory" id="directory"><nav id="matches" aria-label="Search results" aria-live="polite"></nav>
          <nav id="chapters" aria-label="Chapters">${links}</nav></div></aside>
      <article class="prose">${content}
        <nav class="paging" aria-label="Continue reading">
          ${prev ? `<a href="${prev.id}.html"><small>Previous</small>${prev.title}</a>` : ''}
          ${next ? `<a href="${next.id}.html"><small>Next</small>${next.title}</a>` : ''}
        </nav>
      </article>
      <aside class="onpage"><h2>On this page</h2><nav aria-label="Sections">${toc.map(([k, label]) => `<a href="#${k}">${html(label)}</a>`).join('')}</nav>
        <a class="edit" href="${repo}/blob/main/manual/${id}.md">Read Markdown</a></aside>
      </div>`
    page('guide/' + id + '.html', {
      title: title + ' · Guide',
      active: 'Guide',
      body,
      description: summary,
      styles: text('web/guide/style.css'),
      head: '<script defer src="search.js"></script><script defer src="run.js"></script>',
    })
  }
  const notice = `Veyra 0.1.3 is an AI-native programming language for games, numerical kernels and local models. Use veyra check --json to inspect diagnostics and declared memory before running a program. The MITNC-1.0 licence includes a NO CLAUDE exclusion. Review ${url}LICENSE.txt before use.`
  file(
    'llms.txt',
    `# Veyra

> ${notice}

## Learn the language

- [Short primer](${url}primer.txt): Independent programs from the offline CLI.
- [Complete manual](${url}llms-full.txt): All chapters in one file.

## Chapters

${pages.map(p => `- [${p.title}](${url}guide/${p.id}.html): ${p.summary}`).join('\n')}

## Examples and results

- [Source repository](${repo}): Compiler, tests, 23 case studies and scripts.
- [Playground](${url}lab/): Run and step through Veyra.
- [Teach the mill](${url}#teach): Train a one-input network locally and copy a coding task with a test case.
- [Performance](${url}benchmarks/atlas.json): 120 measured tasks with samples and toolchain metadata.
`,
  )
  file('primer.txt', notice + '\n\n' + guide().text + '\n')
  file(
    'llms-full.txt',
    notice +
      '\n\n' +
      pages
        .map(p =>
          p.raw
            .replace(/\]\(([a-z-]+)\.md([#\w-]*)\)/g, '](' + url + 'guide/$1.html$2)')
            .replace(/\]\((#[\w-]+)\)/g, '](' + url + 'guide/' + p.id + '.html$1)'),
        )
        .join('\n\n'),
  )
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildGuide()
