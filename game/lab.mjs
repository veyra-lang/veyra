import { termHelp } from '../web/site/term-help.mjs'
import { veyraCode } from '../web/lab/highlight.mjs'
import { compile, supportsSIMD } from '../src/index.mjs'
import first from '../examples/hello.vey'
import stars from '../examples/stars.vey'
import bits from '../examples/masks.vey'
import fib from '../examples/fibonacci.vey'
import path from '../examples/route.vey'
import wave from '../examples/wave.vey'
import { pilotPanel } from './pilot-panel.mjs'
import xor from '../examples/xor.vey'
import attention from '../examples/attention.vey'
import classifier from '../examples/classifier.vey'

const $ = q => document.querySelector(q)
export function highlight(s) {
  return veyraCode(s, { overlay: true }) + '\n'
}
export function saveFile(data, name, mime = 'application/wasm') {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export function laboratory(sim, tr, notify, deploy) {
  termHelp()
  const src = $('#source'),
    pre = $('#highlight'),
    sel = $('#snippet')
  const result = $('#result'),
    status = $('#benchStatus'),
    measure = $('#measure'),
    run = $('#run')
  const drafts = new Map()
  let tab = 'profile',
    active = '',
    worker = null,
    timeout = null,
    bench = null
  const blobUrl = URL.createObjectURL(new Blob([__WORKER__], { type: 'text/javascript' }))
  const ai = pilotPanel(sim, tr, blobUrl, deploy)
  const codes = sim.sources
  const presets = [
    ['current', 'Текущая модель', 'Current model', () => sim.profile],
    [
      'comet',
      'Комета · скорость',
      'Comet · speed',
      () =>
        codes.profile
          .replace('114.0', '172.0')
          .replace('132.0', '190.0')
          .replace('149.0', '209.0')
          .replace('72.0', '115.0')
          .replace('64.0', '98.0')
          .replace('0.53', '0.057'),
    ],
    [
      'mint',
      'Мята · помощь в полёте',
      'Mint · flight assist',
      () =>
        codes.profile
          .replace('114.0', '87.0')
          .replace('132.0', '94.0')
          .replace('149.0', '106.0')
          .replace('0.48', '1.0')
          .replace('0.53', '0.405'),
    ],
  ]
  const examples = [
    ['hello', 'Сумма квадратов', 'Sum of squares', first],
    ['xor', 'Нейросеть · XOR', 'Learn XOR', xor],
    ['attention', 'Механизм внимания', 'Causal attention', attention],
    ['classifier', 'Классификация', 'Tensor classifier', classifier],
    ['fib', 'Числа Фибоначчи', 'Fibonacci', fib],
    ['particles', 'Движение звёзд', 'Particle motion', stars],
    ['masks', 'Миллион объектов', 'A million objects', bits],
    ['route', 'Кратчайший путь', 'Cheapest route', path],
    ['wave', 'Энергия волны', 'Wave energy', wave],
    [
      'track',
      'Гонка · полный код',
      'Full race simulation',
      codes.flight +
        '\n\n' +
        codes.profile +
        '\n\n' +
        codes.bridge +
        '\n\npub fn main() -> int {\n    reset()\n    while outcome == 0 { fly(0.0, 0.0, true, true) }\n    return points\n}\n',
    ],
    [
      'swarm',
      'Рой · полный код',
      'Full swarm simulation',
      'const MOTES = 65_536\n' +
        codes.swarm +
        '\n\npub fn main() -> int {\n    create()\n    repeat 30 { drift(16ms, 1.0, 0.0, 33.0, 0.0, 1.0) }\n    selectLights(true)\n    return lit\n}\n',
    ],
  ]
  const selection = { profile: 'current', examples: 'hello' }
  src.wrap = 'off'
  function sync() {
    pre.scrollTop = src.scrollTop
    pre.scrollLeft = src.scrollLeft
  }
  function refresh() {
    pre.innerHTML = highlight(src.value)
    sync()
  }
  function message(text, kind = '', field = result) {
    field.textContent = text
    field.className = kind
  }
  function stop() {
    if (worker) worker.terminate()
    clearTimeout(timeout)
    worker = null
    measure.disabled = run.disabled = $('#download').disabled = false
  }
  function showSource(reset = false) {
    stop()
    const entry = (tab === 'profile' ? presets : examples).find(a => a[0] === sel.value)
    active = selection[tab] = entry[0]
    if (reset) drafts.delete(active)
    const base =
      reset && active === 'current'
        ? codes.profile
        : typeof entry[3] === 'string'
          ? entry[3]
          : entry[3]()
    src.value = drafts.get(active) ?? base
    if (reset) drafts.set(active, src.value)
    src.scrollTop = src.scrollLeft = 0
    refresh()
    $('#undo').hidden = tab !== 'profile'
    $('#undo').disabled = !sim.live.canUndo
    $('#run span').textContent =
      tab === 'profile' ? tr('Применить', 'Apply') : tr('Запустить', 'Run')
    message(
      tab === 'profile'
        ? tr(
            'Собери новую модель. Позиция и счёт сохранятся.',
            'Rebuild the flight model without losing position or score.',
          )
        : tr(
            'Измени программу и вызови main(). Быстрый запуск — Ctrl + Enter.',
            'Edit the program and run main(). Shortcut: Ctrl + Enter.',
          ),
    )
  }
  function showTab(next) {
    stop()
    ai.stop()
    tab = next
    for (const btn of document.querySelectorAll('[data-tab]')) {
      const current = btn.dataset.tab === tab
      btn.classList.toggle('active', current)
      btn.setAttribute('aria-pressed', current)
    }
    $('#editorView').hidden = tab === 'bench' || tab === 'ai'
    $('#aiView').hidden = tab !== 'ai'
    $('#benchView').hidden = tab !== 'bench'
    if (tab === 'bench') {
      chart(bench)
      return
    }
    if (tab === 'ai') {
      ai.show()
      return
    }
    sel.replaceChildren()
    for (const [key, ru, en] of tab === 'profile' ? presets : examples)
      sel.add(new Option(tr(ru, en), key))
    sel.value = selection[tab]
    showSource()
  }
  function chart(report) {
    const results = $('#benchResults')
    results.replaceChildren()
    const unit = tr('мкс', 'µs')
    const tasks = [
      ['scan', tr('Отбор 1 048 576 объектов', 'Filter 1,048,576 objects')],
      ['move', tr('Движение 262 144 частиц', 'Move 262,144 particles')],
      ['route', tr('Путь по сетке 512 × 512', 'Route on a 512 × 512 grid')],
    ]
    for (const [id, title] of tasks) {
      const section = document.createElement('div')
      section.className = 'chart'
      const labels = {
        byte: tr('байты', 'bytes'),
        packed: tr('биты', 'bits'),
        manual: tr('биты вручную', 'manual SIMD'),
      }
      const names =
        id === 'scan'
          ? [
              ['Veyra', 'packed'],
              ['Rust', 'byte'],
              ['Rust', 'packed'],
              ['Rust', 'manual'],
              ['C++', 'byte'],
              ['C++', 'packed'],
            ]
          : [['Veyra'], ['Rust'], ['C++']]
      const rows = names.map(([key, layout]) => {
        const info = report?.rows.find(
          r => r.task === id && r.key === key && (!layout || r.layout === layout),
        )
        return { key, title: key + (layout ? ' · ' + labels[layout] : ''), us: info?.median }
      })
      const max = report ? Math.max(...rows.map(r => r.us)) : 1
      section.innerHTML =
        '<h4>' +
        title +
        '</h4>' +
        rows
          .map(r => {
            const width = report ? Math.max(0.5, (r.us / max) * 100) : 0
            return `<div class="chartRow ${r.key === 'Veyra' ? 'top' : ''} ${report ? '' : 'before'}"><span>${r.title}</span><div><b style="width:${width}%"></b></div><em>${report ? r.us.toFixed(2) + ' ' + unit : '—'}</em></div>`
          })
          .join('')
      results.append(section)
    }
    const note = report
      ? tr(
          'Медиана 13 серий после прогрева. Упаковка данных и отрисовка не входят в замер. Сверены все выходные байты.',
          'Median of 13 warmed batches. Input packing and rendering are excluded. All output bytes matched.',
        )
      : tr(
          'Приостанови тяжёлые задачи и оставь эту вкладку активной.',
          'Keep this tab active and pause other intensive tasks.',
        )
    message(note, report ? 'ok' : '', status)
  }
  function start(job) {
    stop()
    const isBench = job === 'bench',
      field = isBench ? status : result
    const code = src.value
    if (!isBench && code.length > 65536) {
      message(
        tr(
          'Слишком длинная программа. Лимит редактора — 65 536 символов.',
          'Editor limit: 65,536 characters.',
        ),
        'fail',
      )
      return
    }
    if (tab === 'profile' && !isBench) {
      try {
        const t = performance.now()
        if (job === 'download') {
          const build = compile(sim.program(code), { simd: supportsSIMD(), maxBytes: 131072 })
          saveFile(build.bytes, 'flight.wasm')
          message(tr('Сохранён полный модуль полёта.', 'Saved the full flight module.'), 'ok')
        } else {
          sim.replace(code)
          drafts.delete('current')
          const ms = (performance.now() - t).toFixed(1),
            size = sim.live.bytes.length
          message(
            tr(
              `Модель применена за ${ms} мс · ${size} байт. Закрой редактор, чтобы продолжить.`,
              `Applied in ${ms} ms · ${size} bytes. Close the editor to resume.`,
            ),
            'ok',
          )
          $('#undo').disabled = false
        }
      } catch (e) {
        message(
          e instanceof WebAssembly.RuntimeError
            ? tr(
                'Код вызвал ошибку или превысил лимит выполнения. Модель не изменена.',
                'Trap or execution budget exceeded. Flight model unchanged.',
              )
            : String(e),
          'fail',
        )
      }
      return
    }
    measure.disabled = run.disabled = $('#download').disabled = true
    message(
      isBench ? tr('Проверяю результаты…', 'Checking results…') : tr('Компиляция…', 'Compiling…'),
      '',
      field,
    )
    worker = new Worker(blobUrl)
    const fail = text => {
      stop()
      message(text, 'fail', field)
    }
    worker.onerror = e => fail(e.message || tr('Ошибка в отдельном потоке', 'Worker error'))
    worker.onmessage = ({ data }) => {
      if (data.progress) {
        message(tr('Серия ', 'Batch ') + data.progress + ' / ' + data.total, '', field)
        return
      }
      if (data.error) {
        fail(data.error)
        return
      }
      stop()
      if (isBench) {
        bench = data
        chart(data)
        return
      }
      if (job === 'download') {
        saveFile(data.bytes, active + '.wasm')
        message(tr('Модуль сохранён.', 'Module downloaded.'), 'ok')
        return
      }
      message(
        tr(
          `Результат main() — ${data.result} · ${data.size} байт\nСборка ${data.compile.toFixed(2)} мс · Запуск ${data.run.toFixed(2)} мс`,
          `main() → ${data.result} · ${data.size} bytes\nCompile ${data.compile.toFixed(2)} ms · Run ${data.run.toFixed(2)} ms`,
        ),
        'ok',
      )
    }
    timeout = setTimeout(
      () => fail(tr('Программа остановлена по лимиту времени.', 'Stopped at the time limit.')),
      isBench ? 45000 : 3500,
    )
    worker.postMessage({ job, source: code, language: document.documentElement.lang })
  }
  for (const btn of document.querySelectorAll('[data-tab]'))
    btn.onclick = () => showTab(btn.dataset.tab)
  sel.onchange = () => showSource()
  $('#restore').onclick = () => showSource(true)
  $('#undo').onclick = () => {
    if (!sim.undo()) return
    drafts.delete('current')
    sel.value = 'current'
    showSource()
    message(
      tr(
        'Возвращена предыдущая версия. Положение корабля сохранено.',
        'Previous version restored. Ship position retained.',
      ),
      'ok',
    )
  }
  src.oninput = () => {
    drafts.set(active, src.value)
    if (worker) stop()
    refresh()
    message(tr('Есть изменения.', 'Edited.'))
  }
  src.onscroll = sync
  src.onkeydown = e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      start('run')
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      src.setRangeText('    ', src.selectionStart, src.selectionEnd, 'end')
      src.oninput()
    }
  }
  run.onclick = () => start('run')
  $('#download').onclick = () => start('download')
  measure.onclick = () => start('bench')
  return {
    show: showTab,
    close() {
      stop()
      ai.stop()
    },
    failed() {
      drafts.delete('current')
      selection.profile = 'current'
      notify(
        tr(
          'Ошибка модели. Вернул предыдущий код и сохранил прогресс.',
          'The model failed. Restored the previous code and kept your progress.',
        ),
      )
    },
  }
}
