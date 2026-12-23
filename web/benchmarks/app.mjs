import { veyraCode, highlight, html } from '../lab/highlight.mjs'
const report = __REPORT__,
  source = __CODE__,
  expected = __CHECKS__
const $ = id => document.getElementById(id)
const rows = report.rows
const languages = {
  Veyra: 'vey',
  Rust: 'rs',
  'C++': 'cpp',
  Go: 'go',
  TypeScript: 'ts',
  Python: 'py',
}
const pretty = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const time = n =>
  n >= 1e6 ? pretty(n / 1e6) + ' ms' : n >= 1000 ? pretty(n / 1000) + ' µs' : pretty(n) + ' ns'
let target = 'web',
  other = 'Rust',
  current = 0,
  displayed = []
function candidates() {
  const old = $('language').value
  $('language').replaceChildren()
  for (const key of Object.keys(rows[0][target].results)) {
    if (key !== 'Veyra') $('language').add(new Option(key, key))
  }
  if ([...$('language').options].some(o => o.value === old)) $('language').value = old
  $('filter').hidden = $('language').value !== 'Rust'
}
function selectMode(key) {
  target = key
  for (const button of document.querySelectorAll('[data-mode]'))
    button.setAttribute('aria-pressed', String(button.dataset.mode === key))
  candidates()
  paint()
}
function axis(x, extent) {
  return Math.max(0, Math.min(100, ((Math.log2(x) / extent) * 0.5 + 0.5) * 100))
}
function drawBar(x, extent, ci) {
  const pos = axis(x, extent),
    l = Math.min(pos, 50),
    w = Math.max(0.35, Math.abs(pos - 50))
  const span = ci
    ? `<i class="interval" style="left:${axis(ci[0], extent)}%;width:${axis(ci[1], extent) - axis(ci[0], extent)}%"></i>`
    : ''
  return `<span class="track" aria-hidden="true"><i style="left:${l}%;width:${w}%"></i>${span}</span>`
}
function paint() {
  other = $('language').value
  const filter = $('filter').value,
    group = $('group').value,
    order = $('order').value,
    search = $('search').value.toLowerCase().trim()
  const paired = other === 'Rust'
  $('filter').hidden = !paired
  $('metric').textContent = other + ' time ÷ Veyra time'
  $('vs').textContent = other
  $('unit').textContent =
    (target === 'web'
      ? 'Node ' + report.tools.node + '  /  WebAssembly'
      : 'Native  /  ' + report.os) +
    ' · ' +
    report.cpu
  $('compareInfo').textContent =
    other === 'TypeScript'
      ? 'TypeScript runs as JavaScript in the same V8 process.'
      : other === 'Python'
        ? 'CPython runs separately. The Python functions also provide the expected answers.'
        : target === 'native' && other === 'Go'
          ? 'Native Go runs in a separate process.'
          : paired
            ? 'Whiskers show a paired 95% bootstrap interval for the ratio.'
            : 'These bars compare medians. Intervals are available for the Rust pairing.'
  let extent = 1
  const classes = [0, 0, 0]
  displayed = rows
    .map((r, i) => {
      const rec = r[target],
        results = rec.results,
        l = results.Veyra,
        rival = results[other],
        ratio = rival.median / l.median
      const win = paired ? (rec.ci[0] > 1 ? 1 : rec.ci[1] < 1 ? -1 : 0) : Math.sign(ratio - 1)
      return { i, r, rec, l, rival, ratio, win }
    })
    .filter(({ r, win, ratio, rec }) => {
      if (
        (group && r.group !== group) ||
        (search && !(r.title + ' ' + r.group + ' ' + r.id).toLowerCase().includes(search))
      )
        return false
      if (paired && filter !== 'all' && win !== Number(filter)) return false
      classes[1 - win]++
      extent = Math.max(extent, Math.ceil(Math.abs(Math.log2(ratio))))
      if (paired)
        for (const v of rec.ci) extent = Math.max(extent, Math.ceil(Math.abs(Math.log2(v))))
      return true
    })
  if (order === 'slowest') displayed.sort((a, b) => a.ratio - b.ratio)
  if (order === 'fastest') displayed.sort((a, b) => b.ratio - a.ratio)
  if (order === 'duration') displayed.sort((a, b) => b.l.median - a.l.median)
  const sorted = displayed.map(r => r.ratio).sort((a, b) => a - b)
  const n = sorted.length,
    mid = n >> 1
  const median = n % 2 ? sorted[mid] : (sorted[mid] + sorted[mid - 1]) / 2
  $('summary').textContent = n + ' tasks'
  $('median').textContent = n ? median.toFixed(3) + '×' : '—'
  $('count-wins').textContent = classes[0]
  $('count-ties').textContent = classes[1]
  $('count-losses').textContent = classes[2]
  $('against').textContent = other + ' faster'
  $('unclear').textContent = paired ? 'Unclear' : 'Equal medians'
  $('graph').innerHTML = displayed
    .map(({ i, r, rec, l, rival, ratio, win }) => {
      const verdict =
        win === 1 ? 'Veyra faster' : win === -1 ? other + ' faster' : paired ? 'Unclear' : 'Equal'
      const note = paired ? ' 95% interval ' + rec.ci.map(k => k.toFixed(3)).join(' to ') : ''
      return `<button type="button" class="task ${win === 1 ? 'better' : win === -1 ? 'worse' : 'uncertain'}" data-id="${i}" title="${html(verdict + note)}">
      <span class="taskName"><small>${html(r.group)}</small>${html(r.title)}</span>
      <span class="mono times">${time(l.median)}</span><span class="mono times">${time(rival.median)}</span>
      ${drawBar(ratio, extent, paired ? rec.ci : null)}
      <span class="mono ratio">${ratio.toFixed(ratio >= 10 ? 1 : 2)}×<small>${html(verdict)}</small></span>
    </button>`
    })
    .join('')
  $('lower').textContent = '1 / ' + 2 ** extent + '×'
  $('upper').textContent = 2 ** extent + '×'
  $('empty').hidden = !!n
}
function detail(i) {
  current = i
  const r = rows[i],
    rec = r[target],
    l = rec.results.Veyra,
    b = rec.results[other]
  $('task-title').textContent = r.title
  $('task-sub').textContent =
    (target === 'web' ? 'WebAssembly' : 'Native') + '  ·  ' + r.group + '  ·  ' + r.kind
  $('task-ratio').textContent =
    other +
    ' ÷ Veyra   ' +
    (b.median / l.median).toFixed(3) +
    '×' +
    (other === 'Rust'
      ? '   ·   95% interval [' + rec.ci.map(v => v.toFixed(3)).join(', ') + ']'
      : '')
  $('timings').innerHTML = Object.entries(rec.results)
    .map(
      ([name, t]) =>
        `<tr><th scope="row">${html(name)}</th><td>${time(t.median)}</td><td>${time(t.lo)}</td><td>${time(t.hi)}</td><td>${pretty(t.batch)}</td></tr>`,
    )
    .join('')
  $('trials').textContent = Object.entries(rec.results)
    .map(([key, v]) => key + '\n' + v.raw.join(', '))
    .join('\n\n')
  $('fix').textContent = report.seeds.map((s, k) => s + ' → ' + expected[k][i]).join('\n')
  $('first-src').innerHTML = veyraCode(source[i].vey)
  $('second-lang').replaceChildren(
    ...Object.keys(languages)
      .slice(1)
      .map(l => new Option(l, l)),
  )
  $('second-lang').value = other
  swap()
  $('permalink').href = '#' + target + '-' + r.id
  if (!$('detail').open) $('detail').showModal()
  $('detail').scrollTop = 0
}
function swap() {
  $('other-src').innerHTML = highlight(source[current][languages[$('second-lang').value]])
}
$('second-lang').onchange = swap
$('graph').onclick = e => {
  const btn = e.target.closest('button[data-id]')
  if (btn) detail(+btn.dataset.id)
}
$('close').onclick = () => $('detail').close()
$('permalink').onclick = e => {
  e.preventDefault()
  history.replaceState(null, '', e.currentTarget.href)
  e.currentTarget.textContent = 'Link set in address bar'
}
$('detail').onclose = () => {
  $('permalink').textContent = 'Link to this task'
  if (location.hash.startsWith('#web-') || location.hash.startsWith('#native-'))
    history.replaceState(null, '', location.pathname)
}
for (const el of ['group', 'language', 'order', 'filter']) $(el).onchange = paint
$('search').oninput = paint
for (const button of document.querySelectorAll('[data-mode]'))
  button.onclick = () => selectMode(button.dataset.mode)
$('reset').onclick = () => {
  $('search').value = ''
  $('group').value = ''
  $('filter').value = 'all'
  $('order').value = 'original'
  paint()
}
selectMode(location.hash.startsWith('#native-') ? 'native' : 'web')
const focus = rows.findIndex(r => location.hash === '#' + target + '-' + r.id)
if (focus >= 0) detail(focus)
