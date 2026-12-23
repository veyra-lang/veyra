import { ocean } from './ocean.mjs'
import { clamp, surface, saveCanvas } from '../paint.mjs'
export default function make(app) {
  const { extra, tr, get, e, c, a, $, keys } = app
  document.body.classList.add('deep')
  const water = ocean(app)
  const names = tr(['Луна', 'Коралл', 'Фантом'], ['Moon veil', 'Coral bell', 'Phantom'])
  const palette = ['#66effc', '#ff946e', '#cca7ff']
  let photos = [],
    drag = null,
    reveal = 0,
    last = ''
  extra.innerHTML = `<div class="scope"></div><div id="expedition">
    <strong>${tr('Ниже света', 'Below the Blue')}</strong>
    <div id="filmMeter"></div></div><div id="contact"></div><div class="deepGuide"></div>
    <div class="exposure"><span></span><i></i></div><div id="flash"></div>`
  const hint = extra.querySelector('.deepGuide')
  const badges = names.map((n, i) => {
    const b = document.createElement('button')
    b.style.setProperty('--ink', palette[i])
    b.innerHTML = '<i></i><span>' + n + '</span><b>—</b>'
    b.disabled = true
    b.id = 'subject' + i
    b.onclick = () => photos[i] && saveCanvas(photos[i], 'below-' + ['moon', 'coral', 'phantom'][i])
    $('contact').append(b)
    return b
  })
  const focus = extra.querySelector('.exposure'),
    gauge = focus.querySelector('i')
  const shutter = app.button('shoot', tr('Снять', 'Shutter'), snap, 'action')
  const lamp = app.button('lamp', '', light)
  const zoom = app.range(
    'lens',
    tr('Зум', 'Lens'),
    1,
    3,
    1,
    0.05,
    v => e.lens(v),
    v => Number(v).toFixed(2) + '×',
  )
  const save = app.button('contactsheet', tr('Альбом ↓', 'Contact sheet ↓'), album)
  app.hint(
    tr(
      'Веди для прицеливания. L — свет. Пробел — снять.',
      'Drag to frame. L for lamp. Space to shoot.',
    ),
  )
  function album() {
    const g = surface(1800, 850)
    g.fillStyle = '#06131f'
    g.fillRect(0, 0, 1800, 850)
    g.textBaseline = 'middle'
    g.fillStyle = '#f6faf8'
    g.font = '700 45px Title'
    g.fillText('Below the Blue', 54, 85)
    g.font = '500 24px Plex'
    g.fillStyle = '#86bac8'
    g.fillText('VEYRA  /  FIELD LOG     ' + get('score') + ' / 300', 1210, 85)
    for (let i = 0; i < 3; i++) {
      const x = 52 + i * 575
      g.fillStyle = '#193546'
      g.fillRect(x, 165, 545, 545)
      if (photos[i]) g.drawImage(photos[i], x, 165, 545, 545)
      g.font = '700 27px Title'
      g.fillStyle = palette[i]
      g.fillText(names[i], x, 763)
      g.textAlign = 'right'
      g.font = '500 26px Plex'
      g.fillText((a['album.best'][i] || '—') + ' / 100', x + 544, 763)
      g.textAlign = 'left'
    }
    saveCanvas(g.canvas, 'below-the-blue')
  }
  function snap() {
    const score = e.shoot()
    if (score === -3) return
    if (score < 0) {
      app.say(
        score === -2
          ? tr(
              'Нужно 55 баллов. Держи цель в центре и замри.',
              'Aim for 55. Centre the bell and hold still.',
            )
          : tr('Приблизь объект к центру', 'Bring a bell into the frame'),
        1700,
      )
      return
    }
    water.draw()
    const saved = get('saved')
    if (saved >= 0) {
      const size = Math.min(c.width, c.height)
      const g = surface(1080, 1080)
      g.drawImage(c, (c.width - size) / 2, (c.height - size) / 2, size, size, 0, 0, 1080, 1080)
      photos[saved] = g.canvas
      const b = badges[saved]
      b.disabled = false
      const chip = surface(100, 100)
      chip.drawImage(g.canvas, 0, 0, 100, 100)
      b.firstChild.replaceChildren(chip.canvas)
      b.lastChild.textContent = score
      b.title = tr('Скачать снимок', 'Download photograph')
      reveal = 2.2
    }
    $('flash').animate([{ opacity: 0.43 }, { opacity: 0 }], { duration: 270 })
    app.say(
      (saved >= 0
        ? names[saved] + '  +'
        : tr('Сохранил прошлый кадр · ', 'Previous photo kept · ')) + score,
      1320,
    )
    sync()
  }
  function light() {
    e.switchLight()
    sync()
  }
  function setZoom(z) {
    const v = clamp(z, 1, 3)
    zoom.update(v)
    e.lens(v)
  }
  function reset() {
    e.init()
    setZoom(1)
    photos = []
    drag = null
    badges.forEach(b => {
      b.disabled = true
      b.lastChild.textContent = '—'
      b.firstChild.replaceChildren()
    })
    last = ''
    sync()
  }
  function sync() {
    const on = get('lamp'),
      quality = Math.round(100 * get('quality')),
      idx = get('selected')
    const phase = get('dark') > 0.81,
      found = get('found')
    const signature = [
      quality,
      idx,
      on,
      phase,
      found,
      get('score'),
      get('cooldown') > 0,
      get('shots'),
      reveal > 0,
    ].join()
    if (signature === last) return
    last = signature
    lamp.setAttribute('aria-pressed', String(!!on))
    lamp.textContent = on ? tr('Свет вкл.', 'Lamp on') : tr('Свет выкл.', 'Lamp off')
    save.disabled = !found
    shutter.disabled = !!get('cooldown')
    $('filmMeter').textContent =
      found +
      ' / 3  ·  ' +
      get('score') +
      ' PT   /   ' +
      String(get('shots')).padStart(2, '0') +
      tr(' КАДР', ' SHOTS')
    focus.querySelector('span').textContent =
      (idx < 0 ? '——' : names[a['bell.species'][idx]]) + '   ' + quality
    gauge.style.setProperty('--level', quality + '%')
    focus.classList.toggle('sharp', quality >= 55)
    hint.textContent =
      found === 3
        ? tr(
            'Коллекция собрана. Улучши три снимка или сохрани альбом.',
            'Collection complete. Improve a shot or save the contact sheet.',
          )
        : !on && !phase
          ? tr('Дай глазам привыкнуть…', 'Let your eyes adjust…')
          : !on && !a['album.best'][2]
            ? tr('Ищи фиолетовое свечение слева.', 'Look left for violet light.')
            : !on
              ? tr('Включи фонарь для светлых медуз.', 'Turn on the lamp for the daylight species.')
              : !a['album.best'][0]
                ? tr(
                    'Зажми и веди. Сними три вида с оценкой от 55.',
                    'Drag to frame. Photograph three species at 55 or higher.',
                  )
                : !a['album.best'][1]
                  ? tr('Коралл дрейфует справа.', 'The coral bell drifts to your right.')
                  : tr(
                      'Выключи фонарь. Третий вид светится в темноте.',
                      'Switch the lamp off. The last species glows in the dark.',
                    )
  }
  function update(dt) {
    if (!drag)
      e.aim(
        (keys.has('ArrowRight') - keys.has('ArrowLeft')) * dt * 0.55,
        (keys.has('ArrowUp') - keys.has('ArrowDown')) * dt * 0.43,
      )
    e.step(dt, app.w / app.h, water.focal)
    reveal -= dt
    sync()
  }
  reset()
  return {
    draw: water.draw,
    update,
    resize: water.resize,
    reset,
    press(p) {
      drag = p
    },
    release() {
      drag = null
    },
    move(p) {
      if (!drag) return
      e.aim(((drag.x - p.x) * 2) / app.h / water.focal, ((p.y - drag.y) * 2) / app.h / water.focal)
      drag = p
    },
    wheel(p, dy) {
      setZoom(get('zoom') * Math.exp(-dy * 0.0011))
    },
    key(k) {
      if (k === 'Space') snap()
      if (k === 'KeyL') light()
      if (k === 'Equal') setZoom(get('zoom') + 0.2)
      if (k === 'Minus') setZoom(get('zoom') - 0.2)
    },
  }
}
