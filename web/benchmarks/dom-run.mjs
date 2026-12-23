const select = id => document.getElementById(id)
const choices = Array.from(document.querySelectorAll('#dom-controls select'))
const root = select('dom-results')
function show() {
  const key = choices
    .slice(0, 3)
    .map(el => el.value)
    .join('-')
  root.dataset.view = choices[3].value
  root.querySelectorAll('.domtable').forEach(el => {
    el.hidden = el.dataset.key !== key
  })
  if (!select('live-size').disabled) select('live-size').value = choices[1].value
}
for (const el of choices) el.addEventListener('change', show)
show()

const button = select('local-run'),
  status = select('local-status'),
  output = select('local-output')
const cancel = select('local-stop'),
  download = select('local-save')
let abort, record
const labels = {
  Veyra: 'Veyra JSX',
  Rows: 'Veyra Rows',
  React: 'React DOM',
  TypeScript: 'TypeScript',
  Previous: 'Veyra JSX 0.1.1',
  ClassicTS: 'TypeScript · insertBefore',
}
const format = values => {
  const v = values.slice().sort((a, b) => a - b)
  const n = (v[v.length >> 1] + v[(v.length - 1) >> 1]) / 2
  return n === 0 ? 'Too short' : n.toFixed(n < 1 ? 3 : 2) + ' ms'
}
const count = n => n.toLocaleString('en-US')
function display(data) {
  const task = data.results[0]
  const table = document.createElement('table')
  table.className = 'local-table'
  const caption = table.createCaption()
  caption.textContent = task.name + ' · ' + count(data.n) + ' rows · 6 timed rounds'
  const add = (line, header = false) => {
    const row = table.insertRow()
    for (const [i, s] of line.entries()) {
      const cell = document.createElement(header || !i ? 'th' : 'td')
      if (header || !i) cell.scope = header ? 'col' : 'row'
      cell.textContent = s
      row.append(cell)
    }
  }
  add(['Version', 'Commit', 'With layout', 'Moves'], true)
  for (const [name, title] of Object.entries(labels)) {
    const results = task.versions[name]
    add([title, format(results.commit), format(results.ms), count(results.moves)])
  }
  output.replaceChildren(table)
}
async function run() {
  if (abort) return
  abort = new AbortController()
  const n = Number(select('live-size').value)
  const task = Number(select('live-task').value)
  const stage = document.createElement('div')
  stage.setAttribute('aria-hidden', 'true')
  stage.style.cssText =
    'all:initial;position:fixed;left:0;top:0;width:1280px;height:800px;overflow:hidden;visibility:hidden;pointer-events:none;contain:strict'
  const target = stage.attachShadow({ mode: 'closed' })
  const style = document.createElement('style')
  style.textContent =
    'ul,li{margin:0;padding:0;list-style:none}ul{contain:layout style}li{font:14px/20px sans-serif}'
  target.appendChild(style)
  document.body.appendChild(stage)
  button.disabled = select('live-task').disabled = select('live-size').disabled = true
  cancel.hidden = false
  download.hidden = true
  output.replaceChildren()
  status.textContent = 'Loading the production builds…'
  try {
    await import('./dom-runner.js')
    if (abort.signal.aborted) throw new DOMException('Run cancelled', 'AbortError')
    const result = await window.runVeyraLists(n, 6, 0, {
      task,
      target,
      signal: abort.signal,
      progress(index, total) {
        status.textContent =
          index <= 4
            ? 'Warm-up ' + index + ' of 4'
            : 'Timed round ' + (index - 4) + ' of ' + (total - 4)
      },
    })
    record = { when: new Date().toISOString(), rounds: 6, unit: 'ms', ...result }
    display(record)
    status.textContent =
      'Checked order, labels, height and retained nodes in every batch. Short timings can round to zero.'
    download.hidden = false
  } catch (error) {
    status.textContent =
      error.name === 'AbortError'
        ? 'Run cancelled. No partial results saved.'
        : 'The test could not finish. ' + error.message
  } finally {
    stage.remove()
    button.disabled = select('live-task').disabled = select('live-size').disabled = false
    abort = null
    cancel.hidden = true
  }
}
cancel.addEventListener('click', () => abort?.abort())
document.addEventListener('keydown', event => {
  if (abort && event.key === 'Escape') abort.abort()
})
button.addEventListener('click', run)
download.addEventListener('click', () => {
  const link = document.createElement('a')
  link.download = 'veyra-dom-' + record.n + '.json'
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' }),
  )
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
})
for (const el of root.querySelectorAll('[data-try]'))
  el.addEventListener('click', () => {
    if (!abort) {
      select('live-task').value = el.dataset.try
      if (!select('live-size').disabled) select('live-size').value = choices[1].value
    }
    select('on-device').scrollIntoView()
    select('live-heading').focus({ preventScroll: true })
    run()
  })
