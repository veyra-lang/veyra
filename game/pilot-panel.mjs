import { brain } from './coach.mjs'
import { saveFile } from './lab.mjs'
import { load, loadWeights } from '../src/index.mjs'

const $ = id => document.getElementById(id)
const count = n => n.toLocaleString('en-US').replaceAll(',', ' ')
function network(weights) {
  const pos = (n, i) => (n === 1 ? 88 : (i + 0.5) * (n === 4 ? 36 : 10) + (n === 4 ? 16 : 8))
  const widths = [4, 16, 1],
    xs = [27, 162, 302]
  let paths = '',
    nodes = '',
    j = 0
  for (const [l, n] of widths.entries())
    for (let i = 0; i < n; i++) {
      const x = xs[l],
        y = pos(n, i)
      nodes += `<circle cx="${x}" cy="${y}" r="${n === 16 ? 3 : 6}" fill="${l === 0 ? '#99afff' : l === 1 ? '#8ce9e7' : '#ff865d'}"/>`
      if (l)
        for (let k = 0; k < widths[l - 1]; k++) {
          const w = weights ? weights[j++] : 0
          const color = weights ? (w < 0 ? '#ff8b67' : '#5cf5f6') : '#a0c9ff'
          const opacity = weights ? 0.11 + Math.min(0.83, Math.abs(w) * 0.86) : 0.24
          paths += `<path d="M${xs[l - 1]} ${pos(widths[l - 1], k)}L${x} ${y}" stroke="${color}" opacity="${opacity}" stroke-width="${0.64 + Math.min(Math.abs(w), 1)}"/>`
        }
    }
  $('graph').innerHTML =
    `<svg viewBox="0 0 328 176" preserveAspectRatio="xMidYMid meet">${paths}${nodes}</svg>`
}
function curve(losses, tr) {
  const fmt = n => n.toFixed(5).replace('.', tr(',', '.'))
  let body = ''
  for (let j = 0; j < 5; j++)
    body += `<path d="M12 ${12 + j * 37}h304" stroke="#88a8cd" stroke-opacity=".15"/>`
  if (losses.length) {
    const peak = Math.max(1e-8, ...losses)
    const points = losses.map((l, i) => [12 + i * (304 / 11), 157 - (l / peak) * 142])
    const line = points.map(p => p.join(',')).join(' ')
    body += `<polygon points="12,158 ${line} ${points.at(-1)[0]},158" fill="url(#fade)"/>
      <polyline points="${line}" fill="none" stroke="#6ef6ed" stroke-width="2.7" stroke-linejoin="round"/>`
    for (const [x, y] of points) body += `<circle cx="${x}" cy="${y}" r="3.1" fill="#6ef6ed"/>`
  }
  $('curve').innerHTML =
    `<svg viewBox="0 0 328 176"><defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#6ef6ed" stop-opacity=".36"/><stop offset="1" stop-color="#6ef6ed" stop-opacity="0"/></linearGradient></defs>${body}</svg>`
  $('loss').textContent = losses.length
    ? fmt(losses[0]) + '  →  ' + fmt(losses.at(-1))
    : tr('12 серий по 4 096 обновлений', '12 batches of 4,096 updates')
}
export function pilotPanel(sim, tr, url, deploy) {
  let report = null,
    worker = null,
    timeout = null,
    imported = null
  const out = $('training')
  function status(s, bad = false) {
    out.className = bad ? 'fail' : ''
    out.textContent = s
  }
  function buttons() {
    $('teach').disabled = !!worker
    $('deploy').disabled = $('modelSave').disabled = !!worker || !(imported || report)
    $('format').disabled = !!worker || !!imported
    $('modelLoad').disabled = !!worker
  }
  function stop() {
    worker?.terminate()
    worker = null
    clearTimeout(timeout)
    buttons()
  }
  function scores() {
    const table = $('grades')
    const row = (s, a, b, c) => `<div><span>${s}</span><b>${a}</b><b>${b}</b><b>${c}</b></div>`
    const title = row(
      tr('Пилот', 'Pilot'),
      tr('Кольца', 'Gates'),
      tr('В центр', 'Perfect'),
      tr('Финиши', 'Finishes'),
    )
    table.innerHTML =
      title +
      [
        ['before', 'До обучения', 'Untrained'],
        ['full', 'После · 32 бита', 'Trained · f32'],
        ['compact', 'После · 8 бит', 'Trained · int8'],
        ['teacher', 'Учитель', 'Teacher'],
      ]
        .map(([key, a, b]) => {
          const r = report?.[key]
          return r
            ? row(tr(a, b), r.hits + ' / ' + r.total, r.clean, r.wins + ' / ' + r.courses)
            : row(tr(a, b), '—', '—', '—')
        })
        .join('')
    table.hidden = !!imported
  }
  function refresh() {
    buttons()
    scores()
    const sources = sim.sources
    let weights
    if (imported || report) {
      const vm = load(sources.policy)
      const mode = loadWeights(vm, 'Pilot', imported?.bytes ?? report.weights.f32)
      if (mode === 'f32') weights = vm.arrays.Pilot_weights
      else {
        const a = vm.arrays
        const packed = new Int8Array(a.Pilot_packed.buffer, a.Pilot_packed.byteOffset, 80)
        weights = Array.from(packed, (v, i) => v * a.Pilot_scales[i < 64 ? i >>> 2 : 16])
      }
    }
    network(weights)
    curve(imported ? [] : (report?.history ?? []), tr)
    $('loss').parentElement.hidden = !!imported
    if (imported)
      status(
        tr('Открыта модель ', 'Loaded ') +
          imported.mode +
          '. ' +
          tr('Проверены формат и размеры.', 'Format and dimensions checked.'),
      )
    else if (report)
      status(
        `${count(report.samples)} ${tr('примеров', 'samples')} · ${count(report.updates)} ${tr('обновления', 'updates')}\n${tr('Обучение', 'Training')} ${report.trainMs.toFixed(1)} ${tr('мс', 'ms')}`,
      )
    else status(tr('Запусти обучение или открой веса .vyn.', 'Train a model or load a .vyn file.'))
  }
  function show() {
    const old = $('course').value || '101'
    $('course').replaceChildren()
    for (const n of [101, 102, 103, 104, 105, 106, 107, 108, 0])
      $('course').add(new Option(n ? tr('Трасса ', 'Course ') + n : tr('Основная', 'Original'), n))
    $('course').value = old
    refresh()
  }
  function ask() {
    if (worker) return
    if (
      !['menu', 'play'].includes($('stage').dataset.view) &&
      sim.state.clock > 0 &&
      !window.confirm(
        tr(
          'Полететь с нейросетью? Текущий заезд начнётся заново.',
          'Start a new run with this network? This replaces the current run.',
        ),
      )
    )
      return
    const bytes = imported?.bytes ?? report.weights[$('format').value]
    try {
      deploy(brain(sim.sources.policy, bytes), +$('course').value)
    } catch (e) {
      status(String(e), true)
    }
  }
  function train() {
    stop()
    worker = new Worker(url)
    buttons()
    status(tr('Собираю образцы полёта на 12 трассах…', 'Recording flights on 12 courses…'))
    const history = []
    const fail = text => {
      stop()
      status(text, true)
    }
    worker.onerror = e => fail(e.message)
    worker.onmessage = ({ data }) => {
      if (data.error) {
        fail(data.error)
        return
      }
      if (data.training) {
        history.push(data.training.loss)
        curve(history, tr)
        status(tr('Обучение · серия ', 'Training · batch ') + history.length + ' / 12')
        return
      }
      stop()
      report = data
      imported = null
      refresh()
    }
    timeout = setTimeout(() => fail(tr('Превышено время обучения', 'Training timeout')), 30000)
    const { flight, policy, bot, demonstrations } = sim.sources
    worker.postMessage({ job: 'train', sources: { flight, policy, bot, demonstrations } })
  }
  $('teach').onclick = train
  $('deploy').onclick = ask
  $('modelSave').onclick = () => {
    const mode = $('format').value
    saveFile(
      imported?.bytes ?? report.weights[mode],
      'pilot-' + mode + '.vyn',
      'application/octet-stream',
    )
  }
  $('modelLoad').onclick = () => $('modelFile').click()
  $('modelFile').onchange = async e => {
    const f = e.target.files[0]
    if (!f) return
    e.target.value = ''
    try {
      if (f.size !== 416 && f.size !== 244) throw Error('Size')
      const bytes = new Uint8Array(await f.arrayBuffer())
      const { mode, v } = brain(sim.sources.policy, bytes)
      // This UI accepts only the 4-16-1 policy and ordinary control magnitudes.
      for (const field of mode === 'int8' ? ['scales', 'frozenBias'] : ['weights', 'bias'])
        if (v.arrays['Pilot_' + field].some(x => Math.abs(x) > 1000)) throw Error('Magnitude')
      imported = { bytes, mode }
      $('format').value = mode
      refresh()
    } catch {
      status(
        tr(
          'Нужны совместимые веса пилота 4–16–1 в формате VYN1.',
          'Use a compatible 4–16–1 pilot in VYN1 format.',
        ),
        true,
      )
    }
  }
  return { show, stop }
}
