import { mill } from './mill.mjs'
import { island } from './island.mjs'
const $ = id => document.getElementById(id)
const all = key => [...document.querySelectorAll(key)]
const samples = __LISTINGS__
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))
let entry = 0,
  other = 'Rust',
  group = 'all'
function compare() {
  const item = samples[entry]
  $('question').textContent = item.description
  $('first').innerHTML = item.listings.Veyra
  $('second').innerHTML = item.listings[other]
  $('edit').href = 'lab/index.html#' + item.id
  $('answer').textContent = 'Expected ' + item.result
  for (const b of all('[data-case]'))
    b.setAttribute('aria-pressed', String(+b.dataset.case === entry))
  for (const b of all('[data-lang]'))
    b.setAttribute('aria-pressed', String(b.dataset.lang === other))
}
for (const button of all('[data-case]'))
  button.onclick = () => {
    entry = Number(button.dataset.case)
    compare()
  }
for (const button of all('[data-lang]'))
  button.onclick = () => {
    other = button.dataset.lang
    compare()
  }
$('execute').onclick = () => {
  const ex = samples[entry]
  try {
    const module = new WebAssembly.Module(bytes(ex.wasm))
    const { exports } = new WebAssembly.Instance(module, { math: Math })
    const actual = exports.main()
    $('answer').textContent =
      'main() → ' + actual + (actual === ex.result ? '   ✓' : '   Check the output')
  } catch {
    $('answer').textContent = 'This browser could not start WebAssembly.'
  }
}
function filter() {
  const needle = $('find-demo').value.trim().toLowerCase()
  let n = 0
  for (const fig of all('.demo-entry')) {
    const yes =
      (group === 'all' || fig.dataset.type === group) &&
      fig.textContent.toLowerCase().includes(needle)
    fig.hidden = !yes
    if (yes) n++
  }
  $('matches').textContent = n + (n === 1 ? ' result' : ' results')
  $('none').hidden = n !== 0
  for (const b of all('[data-filter]'))
    b.setAttribute('aria-pressed', String(b.dataset.filter === group))
}
$('find-demo').oninput = filter
for (const button of all('[data-filter]'))
  button.onclick = () => {
    group = button.dataset.filter
    filter()
  }
$('clear').onclick = () => {
  $('find-demo').value = ''
  group = 'all'
  filter()
}
function links() {
  const target = location.hash.slice(1)
  if (target.startsWith('demo-')) {
    const details = document.getElementById(target)?.querySelector('.case-link a')
    if (details) location.replace(details.href)
  }
  if (__GUIDES__.includes(target)) location.replace('guide/' + target + '.html')
}
addEventListener('hashchange', links)
links()
try {
  const setRotor = island(bytes(__TERRAIN__))
  mill(bytes(__MILL__), __MILL_SOURCE__, setRotor)
} catch {
  $('land').hidden = $('wind').hidden = true
  $('wind-help').hidden = true
  $('static-isle').hidden = false
}
