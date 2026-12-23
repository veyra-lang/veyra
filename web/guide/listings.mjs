import { compile, instantiate } from '../../src/index.mjs'
import { compileC } from '../../src/native.mjs'
import { code, file, html, number } from '../site/base.mjs'
import { displaySource } from '../../tools/style.mjs'

const filenames = {
  index: ['flight'],
  games: ['motion'],
  wasm: ['points'],
  learning: ['dial', 'label'],
  debugging: ['walk', 'balance', 'clamp'],
  react: ['scores'],
  typescript: ['tax'],
  native: ['total'],
  collections: ['scores', 'pending', 'city'],
  gpu: ['particle', 'product'],
}
const roles = {
  sh: 'Terminal commands',
  bash: 'Terminal commands',
  shell: 'Terminal commands',
  js: 'JavaScript · code you write',
  ts: 'TypeScript · code you write',
  tsx: 'React component · code you write',
  c: 'C · code you write',
  json: 'Configuration file',
  text: 'Reference text',
}
function preview(artifact) {
  const { manifest } = artifact
  const main = manifest.functions.find(
    f => f.name === 'main' && f.params.every(p => 'default' in p),
  )
  if (main) {
    const value = instantiate(artifact).call(main.name)
    return {
      entry: main.name,
      values: main.params.map(p => p.default),
      type: main.result,
      expected: value === undefined ? 'void' : String(value),
    }
  }
}
function inspect({ bytes, manifest }, paths) {
  const names = manifest.functions.map(
    f => f.name + '(' + f.params.map(p => p.name + ': ' + p.type).join(', ') + ') → ' + f.result,
  )
  const memory = manifest.memory
    ? number(manifest.memory) + ' bytes of linear memory'
    : 'No linear memory'
  return `<details class="artifact">
    <summary>Inside the generated module</summary>
    <p>${html(memory)} · ${manifest.functions.length} exported function${manifest.functions.length === 1 ? '' : 's'}</p>
    ${names.length ? '<pre tabindex="0">' + html(names.join('\n')) + '</pre>' : ''}
    <p>First 16 bytes, shown in hexadecimal</p>
    <samp>${Array.from(bytes.slice(0, 16), v => v.toString(16).padStart(2, '0')).join(' ')}</samp>
    <p>The native build starts from the same checked source. Download the compiler’s C11 library output and its header.</p>
    <div class="row"><a download href="${paths}.c">C source (.c)</a><a download href="${paths}.h">Header (.h)</a></div>
  </details>`
}
export function guideListings(chapter) {
  const files = new Map()
  let index = 0
  return ({ text, lang }) => {
    const type = lang?.split(' ')[0] || 'text'
    if (type !== 'veyra')
      return code(
        text,
        type === 'text' && chapter === 'grammar' ? 'Grammar notation' : (roles[type] ?? type),
      )
    const source = displaySource(text, chapter)
    const short =
      source.match(/^\/\/ (\w+)\.vey/)?.[1] ||
      filenames[chapter]?.[index] ||
      chapter + '-' + (index + 1)
    index++
    const path = 'programs/' + chapter + '/' + short,
      name = short + '.vey'
    const extra = lang?.match(/with=(\w+)/)?.[1]
    const input = { name, source }
    files.set(short, input)
    const inputs = extra ? [files.get(extra), input] : [input]
    const artifact = compile(inputs)
    const native = compileC(inputs, { library: true })
    const run = preview(artifact)
    file('guide/' + path + '.vey', source)
    file('guide/' + path + '.wasm', artifact.bytes)
    file('guide/' + path + '.c', native.code)
    file('guide/' + path + '.h', native.header)
    const id = chapter + '-' + index
    const button = run
      ? `<button class="run-program" data-call="${html(JSON.stringify(run))}" type="button">Run ${run.entry}()</button>`
      : ''
    return `<section class="listing" data-example="${id}">
      ${code(source, name, '<a href="' + path + '.vey" download>Download source</a>')}
      <div class="build-product">
        <div class="file-line"><b>Compiler output</b><a href="${path}.wasm" class="compiled-file" download>${short}.wasm</a><span>${number(artifact.bytes.length)} bytes</span></div>
        ${extra ? '<p>Includes ' + html(extra) + '.vey.</p>' : ''}
        ${run ? `<div class="file-line">${button}<output aria-live="polite">Expected return · ${html(run.expected)}</output></div>` : '<p>This module exposes functions or data for a host application. It has no zero-argument main entry.</p>'}
        ${inspect(artifact, path)}
      </div>
    </section>`
  }
}
