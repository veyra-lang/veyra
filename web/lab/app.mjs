import { download } from '../../gallery/paint.mjs'
import { highlight, veyraCode } from './highlight.mjs'
const $ = id => document.getElementById(id)
const samples = __SAMPLES__
const editor = $('editor'),
  list = $('example'),
  status = $('status')
let task,
  url,
  timeout,
  current = 0,
  pos = 0,
  mode = 'vey',
  runId = 0,
  activeLine = 0
const pretty = n => n.toLocaleString('en-US', { maximumFractionDigits: 6 })
function redraw() {
  $('syntax').innerHTML =
    (mode === 'ts' ? highlight(editor.value) : veyraCode(editor.value, { overlay: true })) + '\n'
  $('lines').textContent = editor.value
    .split('\n')
    .map((_, i) => i + 1)
    .join('\n')
  scroll()
}
function scroll() {
  const styles = getComputedStyle(editor)
  const dy = parseFloat(styles.lineHeight)
  const y = parseFloat(styles.paddingTop) + (activeLine - 1) * dy - editor.scrollTop
  $('syntax').style.background = activeLine
    ? 'linear-gradient(to bottom,transparent ' +
      y +
      'px,#ffbb5322 ' +
      y +
      'px,#ffbb5322 ' +
      (y + dy) +
      'px,transparent ' +
      (y + dy) +
      'px)'
    : ''
  $('syntax').scrollTop = editor.scrollTop
  $('syntax').scrollLeft = editor.scrollLeft
  $('lines').scrollTop = editor.scrollTop
}
function jump(line, col) {
  if (!line) return
  activeLine = line
  const lines = editor.value.split('\n')
  const start = lines.slice(0, line - 1).reduce((a, v) => a + v.length + 1, 0)
  editor.setSelectionRange(start, start + (lines[line - 1]?.length || 0))
  const h = parseFloat(getComputedStyle(editor).lineHeight)
  editor.scrollTop = Math.max(0, (line - 1) * h - editor.clientHeight * 0.36)
  $('location').textContent = 'Ln ' + line + ', Col ' + (col || 1)
  scroll()
}
function end() {
  clearTimeout(timeout)
  if (task) {
    task.terminate()
    task = null
  }
  if (url) {
    URL.revokeObjectURL(url)
    url = null
  }
  $('cancel').hidden = true
  $('execute').disabled = false
}
function resetSteps() {
  pos = 0
  activeLine = 0
  scroll()
  $('step').textContent = 'Step'
  $('back').disabled = true
  $('location').textContent = ''
}
function state(text, error = false) {
  status.textContent = text
  status.classList.toggle('error', error)
}
function render(v) {
  end()
  const details = $('out'),
    metrics = $('metrics')
  details.textContent = ''
  metrics.replaceChildren()
  if (v.error) {
    state('Stopped', true)
    details.textContent = v.error
    if (!v.steps && !v.checks) {
      jump(v.line, v.column)
      return
    }
  }
  if (v.type === 'format') {
    const changed = v.source !== editor.value
    if (changed) {
      editor.setRangeText(v.source, 0, editor.value.length, 'start')
      editor.scrollTop = editor.scrollLeft = 0
      resetSteps()
      redraw()
    }
    state(changed ? 'Formatted' : 'Already formatted')
    return
  }
  if (v.type === 'save') {
    download(v.bytes, 'main.wasm', 'application/wasm')
    state('Module downloaded')
    return
  }
  if (v.type === 'ts') {
    state(v.tokens + ' tokens · ' + v.erased + ' bytes erased')
    details.textContent = v.code
    return
  }
  if (v.type === 'step' && v.paused) {
    pos = v.steps
    $('step').textContent = 'Step ' + (pos + 1)
    $('back').disabled = pos <= 1
    state('Paused before statement ' + v.steps)
  } else if (!v.error) {
    if (v.type === 'test') state(v.checks.length + ' tests passed')
    else if (v.type === 'check') state('Types and module checked')
    else state($('entry').value + '() → ' + (v.result === undefined ? 'void' : String(v.result)))
  }
  if (v.line) jump(v.line, v.column)
  const rows = []
  if (v.locals)
    rows.push('Locals', ...Object.entries(v.locals).map(([k, val]) => '  ' + k + ' = ' + val), '')
  if (v.trace?.length)
    rows.push(
      'Trace',
      ...v.trace.map(r => `  ${r.step}  ${r.fn}:${r.line}  ${r.excerpt.trim()}`),
      '',
    )
  if (v.checks?.length) rows.push(...v.checks.map(v => (v.ok ? '✓ ' : '✗ ') + v.name), '')
  if (v.coverage?.total) {
    rows.push(
      `${v.coverage.covered} / ${v.coverage.total} statements reached`,
      ...v.coverage.missed.map(s => '  missed ' + s.fn + ' at ' + s.line + ':' + s.column),
      '',
    )
  }
  if (v.checks?.length) rows.push('Snapshot from ' + v.checks.at(-1).name)
  if (v.globals && Object.keys(v.globals).length)
    rows.push(
      'State',
      ...Object.entries(v.globals).map(([k, val]) => '  ' + k + ' = ' + pretty(val)),
      '',
    )
  if (v.collections?.length)
    rows.push(
      'Collections',
      ...v.collections.map(
        c => `  ${c.kind} ${c.name}   ${c.length}/${c.capacity}   ${JSON.stringify(c.sample)}`,
      ),
      '',
    )
  if (v.arrays?.length)
    rows.push(
      'Buffers · first six values',
      ...v.arrays.map(v => `  ${v.name}[${v.size}]   ${v.values.map(pretty).join(' ')}`),
      '',
    )
  if (v.ops?.length)
    rows.push(
      'Compiler decisions',
      ...v.ops.map(v => `  ${v.fn}   ${v.kind}${v.size ? ' × ' + v.size : ''}`),
      '',
    )
  if (v.functions) rows.push('Exports', v.functions.join(', '))
  if (v.footprint) {
    const summary = [
      ['Compile', v.compile.toFixed(2) + ' ms'],
      ['Execution', v.elapsed.toFixed(3) + ' ms'],
      ['Wasm module', pretty(v.bytes) + ' B'],
      ['Array payload', pretty(v.footprint.payload) + ' B'],
      ['Linear memory', pretty(v.footprint.pages * 64) + ' KiB'],
    ]
    for (const [k, val] of summary) {
      const dt = document.createElement('dt'),
        dd = document.createElement('dd')
      dt.textContent = k
      dd.textContent = val
      metrics.append(dt, dd)
    }
  }
  details.textContent += '\n' + rows.join('\n')
}
function run(job = 'run', step) {
  end()
  if (job !== 'step') resetSteps()
  if (editor.value.length > 65536) return state('Limit the source to 65,536 characters.', true)
  const values = $('args').value.trim().split(/[ ,]+/).filter(Boolean)
  const id = ++runId
  state('Compiling…')
  $('execute').disabled = true
  $('cancel').hidden = false
  try {
    url = URL.createObjectURL(new Blob([__WORKER__], { type: 'text/javascript' }))
    task = new Worker(url)
    task.onmessage = event => {
      if (id === runId) render(event.data)
    }
    task.onerror = () => {
      end()
      state('The compiler worker failed. Try a smaller program.', true)
    }
    timeout = setTimeout(() => {
      end()
      state('The worker exceeded the five-second limit.', true)
    }, 5000)
    task.postMessage({
      job,
      step,
      language: mode,
      source: editor.value,
      entry: $('entry').value.trim() || 'main',
      values,
    })
  } catch (e) {
    end()
    state(String(e), true)
  }
}
function choose(idx) {
  end()
  resetSteps()
  current = Math.max(0, idx)
  list.value = String(current)
  const sample = samples[current]
  mode = sample.language || 'vey'
  editor.value = sample.source
  editor.scrollTop = editor.scrollLeft = 0
  $('entry').value = sample.entry || 'main'
  $('args').value = sample.args || ''
  $('summary').textContent = sample.description
  $('execute').textContent = mode === 'ts' ? 'Check and erase' : 'Run'
  $('outtitle').textContent = mode === 'ts' ? 'JavaScript output' : 'Inspector'
  document.querySelectorAll('[data-vey]').forEach(n => (n.hidden = mode !== 'vey'))
  $('metrics').replaceChildren()
  $('out').textContent = ''
  redraw()
  state('Ready')
}
function fromURL() {
  const [id, ...args] = location.hash.slice(1).split('/')
  choose(samples.findIndex(v => v.id === id))
  // Only numeric inputs can arrive from the landing page. Code stays local.
  if (
    id === 'mill' &&
    args.length === 3 &&
    args.every(a => /^\d{1,2}$/.test(a) && +a <= 24) &&
    +args[2] >= 4 &&
    +args[2] <= 12
  )
    $('args').value = args.join(' ')
}
list.onchange = () => {
  const i = +list.value
  history.replaceState(null, '', '#' + samples[i].id)
  choose(i)
}
editor.onscroll = scroll
editor.oninput = () => {
  end()
  resetSteps()
  redraw()
  state('Edited')
  $('metrics').replaceChildren()
  $('out').textContent = ''
}
editor.onkeydown = e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
    e.preventDefault()
    run()
  }
}
$('execute').onclick = () => run()
$('check').onclick = () => run('check')
$('format').onclick = () => run('format')
$('step').onclick = () => run('step', pos + 1)
$('back').onclick = () => run('step', Math.max(1, pos - 1))
$('test').onclick = () => run('test')
$('restore').onclick = () => choose(current)
$('binary').onclick = () => run('save')
$('source').onclick = () => download(editor.value, 'main.' + mode, 'text/plain')
$('cancel').onclick = () => {
  runId++
  end()
  state('Cancelled')
}
addEventListener('hashchange', fromURL)
addEventListener('pagehide', end)
fromURL()
