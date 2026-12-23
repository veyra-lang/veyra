import { Flight } from './simulation.mjs'
import { world } from './world.mjs'
import { laboratory, saveFile } from './lab.mjs'
import { drawIcons, icon } from './icons.mjs'
import { supportsSIMD } from '../src/index.mjs'
import flight from './flight.vey'
import bridge from './bridge.vey'
import profile from './profile.vey'
import swarm from './swarm.vey'
import bot from './bot.vey'
import policy from './policy.vey'
import demonstrations from './demonstrations.vey'

const $ = id => document.getElementById(id)
const search = new URLSearchParams(location.search)
const fixed = search.has('capture')
const coarse = matchMedia('(pointer:coarse)').matches
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
const number = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
const pad = n => String(n).padStart(2, '0')
const clock = t =>
  pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t % 60)) + '.' + pad(Math.floor(t * 100) % 100)
const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem('veyra.v1.' + key) ?? 'null') ?? fallback
    } catch {
      return fallback
    }
  },
  set(key, val) {
    try {
      localStorage.setItem('veyra.v1.' + key, JSON.stringify(val))
    } catch {}
  },
}
let language =
  search.get('lang') || store.get('language', navigator.language.startsWith('ru') ? 'ru' : 'en')
const tr = (a, b) => (language === 'en' ? b : a)
const names = () =>
  tr(
    ['Бухта Ириды', 'Сумеречный пояс', 'Полярный разлом'],
    ['Iris Bay', 'Twilight Belt', 'Polar Rift'],
  )
function label(id, text) {
  $(id).setAttribute('aria-label', text)
  $(id).title = text
}
function translate() {
  document.documentElement.lang = language
  document.title = tr('Предел неба', 'Skyline Rush') + ' · Veyra'
  for (const el of document.querySelectorAll('[data-en]')) {
    el.dataset.ru ??= el.textContent
    el.textContent = tr(el.dataset.ru, el.dataset.en)
  }
  $('language').textContent = tr('EN', 'RU')
  label('language', tr('English', 'Русский'))
  label('code', tr('Редактор Veyra · C', 'Veyra lab · C'))
  label('ai', tr('Обучить нейропилота · N', 'Train a neural pilot · N'))
  label('modelSave', tr('Сохранить веса', 'Save weights'))
  label('modelLoad', tr('Открыть веса', 'Load weights'))
  label('benchmark', tr('Сравнить с Rust и C++', 'Compare with Rust and C++'))
  label('pause', tr('Пауза · Esc', 'Pause · Esc'))
  label('fullscreen', tr('На весь экран · F', 'Full screen · F'))
  label('settings', tr('Настройки роя и графики', 'Swarm and graphics settings'))
  label('snippet', tr('Программа', 'Program'))
  label('touchBoost', tr('Ускорение', 'Boost'))
  label('touchRewind', tr('Отмотка', 'Rewind'))
  for (const k of ['closeSettings', 'closeLab', 'leavePhoto']) label(k, tr('Закрыть', 'Close'))
}
let toastId = 0
function notify(text) {
  $('toast').textContent = text
  $('toast').hidden = false
  clearTimeout(toastId)
  toastId = setTimeout(() => ($('toast').hidden = true), 3600)
}
function fatal(e) {
  console.error(e)
  $('loading').hidden = false
  document.querySelector('.loader').hidden = true
  $('waitText').textContent =
    tr(
      'Не удалось запустить игру. Нужен браузер с WebGL 2 и WebAssembly. ',
      'This game requires WebGL 2 and WebAssembly. ',
    ) + String(e)
}
function launch() {
  drawIcons()
  translate()
  const canvas = $('flight')
  const stored = store.get('density', 65536)
  const density = [16384, 65536, 262144, 1048576].includes(stored) ? stored : 65536
  let lab
  const sim = new Flight(
    { flight, bridge, profile, swarm, bot, policy, demonstrations },
    { density, onError: () => lab?.failed() },
  )
  let quality = store.get('quality', 'auto')
  let level = quality === 'auto' ? (coarse ? 'medium' : 'high') : quality
  let telemetry = store.get('telemetry', false)
  const view = world(canvas, sim.arrays, { quality: level })
  let neural = null
  lab = laboratory(sim, tr, notify, (brain, course) => start(false, false, brain, course))
  const track = Array.from({ length: 24 }, () =>
    $('track').appendChild(document.createElement('i')),
  )
  const segments = [...$('shield').querySelectorAll('i:not(:first-child)')]
  const hit = $('event').firstElementChild,
    receipt = $('event').lastElementChild
  const charge = $('battery').firstElementChild
  const keys = new Set()
  let mode = 'menu',
    from = 'menu',
    photoFrom = 'pause',
    auto = false,
    assisted = false
  let previousGate = 0,
    orbit = null,
    drag = null,
    thumbX = 0,
    thumbY = 0,
    touchFire = false,
    touchBack = false
  let highScore = store.get('record', 0),
    validRun = false,
    wasRecord = false
  let last = 0,
    frames = 0,
    spent = 0,
    simCost = 0,
    fps = 0,
    lastCost = 0,
    lowFrames = 0,
    calibration = 0
  let contextLost = false,
    needsDraw = true
  function setAuto(enabled) {
    auto = enabled
    neural = null
    $('auto').querySelector('span').textContent = tr('Автопилот', 'Autopilot')
    assisted ||= enabled
    $('auto').classList.toggle('on', auto)
    $('auto').setAttribute('aria-pressed', String(auto))
  }
  function resetInput() {
    keys.clear()
    thumbX = thumbY = 0
    touchFire = touchBack = false
    drag = null
    $('stick').hidden = true
  }
  function updateMenu() {
    $('particleLabel').textContent = number(sim.density) + tr(' частиц', ' particles')
    $('record').hidden = !highScore
    $('record').textContent = tr('Личный рекорд · ', 'Best · ') + number(highScore)
  }
  function change(next) {
    if (mode === 'lab') lab.close()
    mode = next
    resetInput()
    const dialog = ['pause', 'finish', 'options', 'lab'].includes(mode)
    document.body.dataset.mode = dialog ? 'dialog' : mode
    $('stage').dataset.view = mode
    $('dialogLayer').hidden = !dialog
    $('pauseMenu').hidden = !['pause', 'finish'].includes(mode)
    $('options').hidden = mode !== 'options'
    $('lab').hidden = mode !== 'lab'
    $('photoUi').hidden = mode !== 'photo'
    $('impact').style.opacity = 0
    $('auto').hidden = !!sim.playback
    $('touchBoost').hidden = $('touchRewind').hidden = !!sim.playback
    if (mode === 'menu') updateMenu()
    if (mode === 'photo' || mode === 'play' || mode === 'menu') document.activeElement?.blur()
    if (mode === 'lab') $('closeLab').focus()
    if (mode === 'options') $('density').focus()
    last = 0
    spent = frames = simCost = 0
    needsDraw = true
  }
  function menu() {
    sim.reset()
    auto = assisted = false
    previousGate = 0
    orbit = null
    setAuto(false)
    change('menu')
  }
  function start(pilot = false, replay = false, brain = null, course = 0) {
    if (replay) {
      if (!sim.replay()) return
    } else sim.reset(course)
    assisted = false
    setAuto(pilot)
    previousGate = 0
    wasRecord = false
    if (brain) {
      neural = brain
      assisted = true
      $('auto').querySelector('span').textContent =
        tr('Нейропилот', 'Neural pilot') + ' · ' + brain.mode
      $('auto').classList.add('on')
      $('auto').setAttribute('aria-pressed', 'true')
    }
    validRun = !replay && sim.profile === profile
    orbit = null
    change('play')
  }
  function stop(finish = false) {
    const s = sim.state,
      win = s.outcome > 0
    const end = finish ? 'finish' : 'pause'
    const replay = !!sim.playback
    $('modalSub').textContent = replay
      ? tr('Повтор полёта', 'Replay')
      : names()[s.stage] + ' · ' + tr('Сектор ', 'Sector ') + pad(s.stage + 1)
    $('modalHeading').textContent = finish
      ? win
        ? tr('Финиш', 'Finish')
        : tr('Щит разбит', 'Shield lost')
      : tr('Пауза', 'Paused')
    if (finish && validRun && !assisted && !replay && s.score > highScore) {
      highScore = s.score
      wasRecord = true
      store.set('record', highScore)
    }
    const parts = [
      number(s.score) + ' ' + tr('очк.', 'pts'),
      s.hits + ' / 24 ' + tr('колец', 'gates'),
      clock(s.clock),
    ]
    $('summary').replaceChildren()
    const item = document.createElement('b')
    item.textContent = parts.join('   ·   ')
    $('summary').append(item, document.createElement('br'))
    $('summary').append(
      finish
        ? tr(
            `Точно в центр — ${s.clean}. Лучшая серия — ${s.best}.`,
            `Perfect hits: ${s.clean}. Longest streak: ${s.best}.`,
          )
        : tr(
            'Промах снимает одну единицу щита. Шесть колец подряд восстанавливают одну. Зажми R для отмотки.',
            'A miss costs one shield. Six gates in a row restore one. Hold R to rewind.',
          ),
    )
    if (finish) {
      const status = document.createElement('small')
      status.textContent = wasRecord
        ? tr('Новый рекорд', 'New personal best')
        : replay
          ? tr('Повтор', 'Replay')
          : neural
            ? tr('Нейропилот', 'Neural pilot') + ' · ' + neural.mode
            : assisted
              ? tr('Полёт с автопилотом', 'Autopilot used')
              : !validRun
                ? tr('Тренировка', 'Practice run')
                : tr('Ручной полёт', 'Manual flight')
      $('summary').append(status)
    }
    $('resume').hidden = finish
    $('retry').classList.toggle('primary', finish)
    $('retry').classList.toggle('secondary', !finish)
    $('replay').hidden = !finish || !sim.recordable || sim.profile !== profile
    $('openTune').hidden = finish
    change(end)
    $(finish ? 'retry' : 'resume').focus()
  }
  function pause() {
    if (mode === 'play') stop(false)
  }
  function showLab(tab = 'profile') {
    if (!['play', 'menu'].includes(mode)) return
    from = mode
    change('lab')
    lab.show(tab)
  }
  function settings() {
    from = mode
    $('density').value = sim.density
    $('quality').value = quality
    $('telemetry').checked = telemetry
    change('options')
  }
  function resize() {
    view.resize(innerWidth, innerHeight, level)
    needsDraw = true
  }
  function applySettings() {
    const n = +$('density').value
    try {
      if (sim.density !== n) sim.resize(n)
      quality = $('quality').value
      level = quality === 'auto' ? (coarse ? 'medium' : 'high') : quality
      telemetry = $('telemetry').checked
      lowFrames = calibration = 0
      store.set('density', n)
      store.set('quality', quality)
      store.set('telemetry', telemetry)
      resize()
      change(from)
    } catch (e) {
      notify(String(e))
    }
  }
  function photo() {
    photoFrom = mode
    orbit = { pitch: 0.32, yaw: 0.46, zoom: 17.2 }
    change('photo')
  }
  function leavePhoto() {
    orbit = null
    change(photoFrom)
  }
  function takeShot() {
    draw()
    canvas.toBlob(file => {
      if (file) saveFile(file, 'Veyra-' + Date.now() + '.png')
    }, 'image/png')
  }
  function escape() {
    if (mode === 'play') pause()
    else if (mode === 'pause') change('play')
    else if (mode === 'finish') menu()
    else if (mode === 'lab' || mode === 'options') change(from)
    else if (mode === 'photo') leavePhoto()
  }
  async function full() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notify(tr('Этот браузер не разрешил полноэкранный режим.', 'Full screen is unavailable.'))
    }
  }
  function keyboard(e) {
    if (e.code === 'Escape') {
      e.preventDefault()
      escape()
      return
    }
    if (mode === 'lab' || mode === 'options' || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.code === 'Enter' && document.activeElement?.matches('button')) return
    const one = !e.repeat
    if (one && e.code === 'KeyF') full()
    else if (one && e.code === 'KeyC') showLab()
    else if (one && e.code === 'KeyN') showLab('ai')
    else if (one && mode === 'menu' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault()
      start(false)
    } else if (one && mode === 'menu' && e.code === 'KeyP') start(true)
    else if (mode === 'play') {
      if (e.code === 'KeyP' && one && !sim.playback) setAuto(!auto && !neural)
      if (
        [
          'KeyW',
          'KeyS',
          'KeyA',
          'KeyD',
          'ArrowLeft',
          'ArrowUp',
          'ArrowDown',
          'ArrowRight',
          'Space',
          'ShiftLeft',
          'ShiftRight',
          'KeyR',
        ].includes(e.code)
      ) {
        e.preventDefault()
        if (one && !sim.playback && !['Space', 'KeyR', 'ShiftLeft', 'ShiftRight'].includes(e.code))
          setAuto(false)
        keys.add(e.code)
      }
    }
  }
  function point(e) {
    if ((mode !== 'play' && mode !== 'photo') || drag || (sim.playback && mode === 'play')) return
    if (mode === 'play' && e.pointerType === 'mouse' && e.button !== 0) return
    if (mode === 'play') setAuto(false)
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: orbit?.yaw, pitch: orbit?.pitch }
    if (mode === 'play') {
      $('stick').hidden = false
      $('stick').style.left = e.clientX - 51 + 'px'
      $('stick').style.top = e.clientY - 51 + 'px'
    }
  }
  function move(e) {
    if (e.pointerId !== drag?.id) return
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y
    if (mode === 'photo') {
      orbit.yaw = drag.yaw - x * 0.009
      orbit.pitch = clamp(drag.pitch + y * 0.007, -0.3, 1.35)
      needsDraw = true
    } else {
      thumbX = clamp(x / 50, -1, 1)
      thumbY = clamp(-y / 50, -1, 1)
      $('stick').firstElementChild.style.transform = `translate(${thumbX * 32}px,${-thumbY * 32}px)`
    }
  }
  function release(e) {
    if (e.pointerId !== drag?.id) return
    drag = null
    thumbX = thumbY = 0
    $('stick').hidden = true
    $('stick').firstElementChild.style.transform = ''
  }
  const commands = {
    play: () => start(),
    demo: () => start(true),
    auto: () => {
      setAuto(!auto && !neural)
      $('auto').blur()
    },
    retry: () => start(auto, false, neural, neural ? sim.course : 0),
    menu,
    pause,
    ai: () => showLab('ai'),
    resume: () => change('play'),
    replay: () => start(false, true),
    code: () => showLab(),
    benchmark: () => showLab('bench'),
    fullscreen: full,
    settings,
    openTune: settings,
    applySettings,
    closeLab: () => change(from),
    closeSettings: () => change(from),
    photo,
    leavePhoto,
    shot: takeShot,
    language: () => {
      language = tr('en', 'ru')
      store.set('language', language)
      translate()
      updateMenu()
    },
  }
  for (const [id, action] of Object.entries(commands)) $(id).onclick = action
  for (const [id, fn] of [
    ['touchBoost', v => (touchFire = v)],
    ['touchRewind', v => (touchBack = v)],
  ]) {
    const el = $(id)
    el.onpointerdown = e => {
      el.setPointerCapture(e.pointerId)
      fn(true)
    }
    el.onpointerup = el.onlostpointercapture = el.onpointercancel = () => fn(false)
  }
  canvas.onpointerdown = point
  canvas.onpointermove = move
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release
  canvas.addEventListener(
    'wheel',
    e => {
      if (orbit) {
        e.preventDefault()
        orbit.zoom = clamp(orbit.zoom + e.deltaY * 0.023, 10, 48)
        needsDraw = true
      }
    },
    { passive: false },
  )
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault()
    contextLost = true
    pause()
    notify(
      tr(
        'Графика приостановлена. Жду восстановления.',
        'Graphics paused. Waiting for the context to recover.',
      ),
    )
  })
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false
    resize()
    notify(tr('Графика восстановлена.', 'Graphics restored.'))
  })
  if (!document.fullscreenEnabled) $('fullscreen').hidden = true
  document.addEventListener('fullscreenchange', () => {
    $('fullscreen').innerHTML = icon(document.fullscreenElement ? 'exit' : 'full')
    resize()
  })
  window.addEventListener('resize', resize)
  window.addEventListener('keydown', keyboard)
  window.addEventListener('keyup', e => keys.delete(e.code))
  window.addEventListener('blur', () => {
    resetInput()
    if (!fixed) pause()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !fixed) pause()
    last = 0
  })
  function inputs() {
    const down = (a, b) => +(keys.has(a) || keys.has(b))
    const { clock, energy } = sim.state
    return {
      x: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + thumbX,
      y: down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + thumbY,
      boost:
        touchFire ||
        keys.has('Space') ||
        keys.has('ShiftLeft') ||
        keys.has('ShiftRight') ||
        (auto && energy > 0.09 && clock % 5.35 > 3.1),
      rewind: keys.has('KeyR') || touchBack,
      auto,
      brain: neural,
    }
  }
  function hud(s, aim) {
    $('sector').textContent =
      (sim.playback ? tr('ПОВТОР · ', 'REPLAY · ') : '') +
      tr('СЕКТОР ', 'SECTOR ') +
      pad(s.stage + 1) +
      ' / 03'
    $('zone').textContent = names()[s.stage]
    $('gateN').textContent = tr('Кольцо ', 'Gate ') + pad(Math.min(24, s.gate + 1)) + ' / 24'
    $('elapsed').textContent = clock(s.clock)
    $('speed').textContent = Math.round(3.6 * s.speed)
    charge.style.transform = 'scaleX(' + s.energy + ')'
    $('battery').classList.toggle('alert', s.locked)
    $('score').textContent = number(s.score)
    $('mult').textContent = '×' + s.multiplier
    for (const [i, el] of segments.entries()) el.className = i < s.shield ? 'hit' : 'miss'
    for (const [i, el] of track.entries()) {
      const type =
        i === s.gate
          ? 'current'
          : i < s.gate
            ? sim.arrays['ring.result'][i] < 0
              ? 'miss'
              : 'hit'
            : ''
      if (el.className !== type) el.className = type
    }
    const back = keys.has('KeyR') || touchBack
    $('event').style.opacity = back ? 1 : Math.min(1, s.flash * 3)
    hit.textContent = back
      ? tr('Отмотка', 'Rewind')
      : s.lastEvent === 2
        ? tr('В центр', 'Perfect')
        : s.lastEvent === 1
          ? tr('Пролёт', 'Clear')
          : tr('Промах', 'Miss')
    receipt.textContent = back
      ? (sim.history.length / 120).toFixed(1) + tr(' с', ' s')
      : s.award
        ? '+' + number(s.award)
        : tr('−1 щит', '−1 shield')
    $('impact').style.setProperty('--hit', s.lastEvent < 0 ? '#ff3e1a' : '#48fffb')
    $('impact').style.opacity = back ? 0.27 : s.flash * s.flash * (s.lastEvent < 0 ? 0.85 : 0.43)
    const w = innerWidth,
      h = innerHeight,
      x = clamp(aim.tx, 39, w - 39),
      y = clamp(aim.ty, 99, h - 108)
    const off = x !== aim.tx || y !== aim.ty
    $('target').hidden = !aim.visible || s.remaining < 9
    $('target').classList.toggle('off', off)
    $('target').style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)'
    $('target').firstElementChild.style.transform =
      'rotate(' + Math.atan2(aim.ty - h / 2, aim.tx - w / 2) + 'rad)'
    $('target').lastElementChild.textContent = Math.max(0, Math.round(s.remaining)) + tr(' м', ' m')
    $('metrics').hidden = !telemetry
    if (telemetry)
      $('metrics').textContent =
        `${Math.round(fps)} FPS  ·  ${supportsSIMD() ? 'SIMD' : 'scalar'}\n${number(sim.density)} ${tr('частиц', 'particles')}\n${tr('Симуляция', 'Simulation')} ${lastCost.toFixed(2)} ${tr('мс', 'ms')}\n${tr('Память роя', 'Swarm memory')} ${(sim.motes.manifest.memory / 1048576).toFixed(1)} MiB`
  }
  function draw() {
    const s = sim.state
    s.orbit = orbit
    const aim = view.draw(s, sim.motes, sim.lightChange)
    if (mode === 'play') hud(s, aim)
    needsDraw = false
  }
  function advance(dt, override) {
    if (contextLost) return
    if (!['menu', 'play'].includes(mode)) {
      if (needsDraw) draw()
      return
    }
    const begin = performance.now(),
      input = mode === 'play' ? override || inputs() : null
    if (input?.rewind || sim.profile !== profile) validRun = false
    const s = sim.advance(dt, input)
    simCost += performance.now() - begin
    if (mode === 'play') {
      previousGate = s.gate
    }
    draw()
    if (s.outcome && mode === 'play') stop(true)
  }
  function frame(t) {
    try {
      const dt = last ? Math.max(0, (t - last) * 0.001) : 0
      last = t
      if (dt && (mode === 'play' || mode === 'menu')) {
        spent += dt
        frames++
        if (spent > 0.79) {
          fps = frames / spent
          lastCost = simCost / frames
          calibration++
          if (quality === 'auto' && calibration > 1 && level !== 'low') {
            lowFrames = fps < (coarse ? 29 : 39) ? lowFrames + 1 : 0
            if (lowFrames >= 2) {
              level = level === 'high' ? 'medium' : 'low'
              resize()
              lowFrames = 0
            }
          }
          spent = frames = simCost = 0
        }
      }
      if (!document.hidden) advance(dt)
      requestAnimationFrame(frame)
    } catch (e) {
      fatal(e)
    }
  }
  menu()
  resize()
  advance(0)
  $('loading').hidden = true
  if (search.get('lab'))
    showLab(['bench', 'ai', 'examples'].includes(search.get('lab')) ? search.get('lab') : 'profile')
  if (fixed || search.has('test')) {
    window.demo = {
      sim,
      view,
      advance,
      draw,
      start,
      stop,
      menu,
      showLab,
      change,
      photo,
      settings,
      get mode() {
        return mode
      },
      get fps() {
        return fps
      },
      setOrbit(yaw, pitch, zoom) {
        orbit = yaw == null ? null : { yaw, pitch, zoom }
        draw()
      },
    }
  }
  if (!fixed) requestAnimationFrame(frame)
}
try {
  launch()
} catch (e) {
  fatal(e)
}
