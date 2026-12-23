import {
  circle,
  gradient,
  line,
  rect,
  mono,
  txt,
  rng,
  shape,
  glow,
  surface,
  within,
  tau,
} from '../paint.mjs'
const ink = '#342f26',
  amber = '#ffba54',
  cream = '#ecdaab',
  jade = '#2b6259',
  russet = '#aa3b21'
const colors = [russet, jade, '#545097']
export default function make(app) {
  document.body.classList.add('radio')
  const { g, e, a, tr, get } = app
  let drag = false,
    px = 0,
    py = 0,
    scale = 1,
    phone = false,
    bg,
    last = -1,
    phase = -1,
    mouse = null
  const files = tr(
    ['Чайка', 'Орион', 'Соль', 'Эльба', 'Астер'],
    ['Kittiwake', 'Orion', 'Salt', 'Elbe', 'Aster'],
  )
  const cases = app.select(
    'case',
    files.map((v, i) => [i, '№ ' + (i + 1) + '   ' + v]),
    n => init(+n),
  )
  const dial = app.range(
    'dial',
    tr('Частота', 'Frequency'),
    400,
    800,
    486,
    1,
    e.tune,
    v => v + ' kHz',
  )
  app.button('minus', '− 1', () => tune(get('khz') - 1))
  app.button('plus', '+ 1', () => tune(get('khz') + 1))
  const fine = document.createElement('span')
  fine.className = 'fine'
  app.bar.append(fine)
  fine.append(app.$('minus'), app.$('plus'))
  const next = app.button(
    'file',
    tr('Следующее дело', 'Next case'),
    () => init((get('file') + 1) % 5),
    'action',
  )
  app.hint(
    tr(
      'Веди по спектру. Стрелки меняют частоту на 1 кГц.',
      'Drag the spectrum. Use the arrow keys to fine-tune.',
    ),
  )
  function tune(v) {
    e.tune(v)
    dial.update(get('khz'))
  }
  function init(i) {
    cases.value = String(i)
    e.init(i)
    dial.update(get('khz'))
    last = -1
    next.disabled = true
    bg = null
  }
  function screw(q, x, y, r) {
    circle(q, x, y + 1, r + 0.5, '#100d0b')
    circle(q, x, y, r, gradient(q, x - r, y - r, x + r, y + r, '#94826c', '#2b2621'))
    line(
      q,
      [
        [x - r * 0.6, y - r * 0.6],
        [x + r * 0.6, y + r * 0.6],
      ],
      '#201a16',
      r * 0.36,
    )
  }
  function chartBackground() {
    const ratio = app.ratio * scale
    const p = surface(Math.ceil(502 * ratio), Math.ceil(502 * ratio)),
      r = rng(937)
    p.scale(ratio, ratio)
    rect(p, 0, 0, 502, 502, gradient(p, 0, 0, 500, 500, '#e1c590', '#f4e3ba', '#d1b785'))
    for (let i = 0; i < 20000; i++)
      rect(p, r() * 502, r() * 502, r() * 2, 1.3, i % 2 ? '#72491812' : '#fff9e414')
    for (let i = 0; i < 16; i++) {
      const tag = i % 2 ? '#775f452b' : '#705b3e50'
      line(
        p,
        [
          [i * 31.25, 0],
          [i * 31.25, 500],
        ],
        tag,
        0.75,
      )
      line(
        p,
        [
          [0, i * 31.25],
          [500, i * 31.25],
        ],
        tag,
        0.75,
      )
    }
    for (const [x, y, w, h] of [
      [15, 112, 112, 123],
      [450, 441, 116, 94],
      [283, 14, 100, 75],
      [90, 460, 80, 74],
      [464, 80, 47, 45],
      [104, 375, 18, 19],
      [122, 356, 9, 11],
      [338, 155, 15, 12],
    ]) {
      const offset = r() * tau
      for (let j = 3; j >= 0; j--) {
        const ring = Array.from({ length: 140 }, (_, i) => {
          const a = (i / 140) * tau,
            k =
              0.85 +
              0.12 * Math.sin(a * 4 + offset) +
              0.09 * Math.sin(a * 9 + offset) +
              0.044 * Math.cos(a * 21) +
              0.026 * r()
          return [x + Math.cos(a) * (w * k + j * 9), y + Math.sin(a) * (h * k + j * 9)]
        })
        shape(p, ring, j === 0 ? '#adac76' : null, j === 0 ? '#706239' : '#3e69594b', j ? 1 : 1.75)
      }
    }
    for (let i = 0; i < 58; i++)
      mono(p, String(14 + Math.floor(82 * r())), r() * 468 + 14, r() * 449 + 10, 9, '#694f3380')
    p.save()
    p.translate(179, 284)
    p.rotate(-0.43)
    mono(p, 'F A L L O W   S O U N D', 0, 0, 15, '#89503180')
    p.restore()
    for (let i = 0; i < 64; i++) {
      const r = 28 + (i % 8 === 0 ? 9 : i % 4 === 0 ? 4 : 0)
      const u = Math.sin((i * tau) / 64),
        v = -Math.cos((i * tau) / 64)
      line(
        p,
        [
          [432 + u * 26, 226 + v * 26],
          [432 + u * r, 226 + v * r],
        ],
        ink,
        0.94,
      )
    }
    circle(p, 432, 226, 28, null, ink)
    shape(
      p,
      [
        [432, 199],
        [426, 233],
        [432, 226],
        [438, 233],
      ],
      ink,
    )
    mono(p, 'N', 432, 180, 13, ink, 'center')
    rect(p, 12, 12, 476, 476, null, 0, '#705a3da0', 1.8)
    for (let j = 0; j < 20; j++) {
      rect(p, 12 + j * 23.8, 12, 23.8, 4, j % 2 ? '#473721a0' : '#f3e5b3')
      rect(p, 12, 12 + j * 23.8, 4, 23.8, j % 2 ? '#473721a0' : '#f3e5b3')
    }
    return p.canvas
  }
  function chart() {
    if (!bg) bg = chartBackground()
    rect(g, -9, -9, 518, 518, '#281e15', 5)
    g.drawImage(bg, 0, 0, 500, 500)
    g.save()
    g.beginPath()
    g.rect(0, 0, 500, 500)
    g.clip()
    for (let j = 0; j < 3; j++) {
      const x = a['station.x'][j] * 500,
        y = a['station.y'][j] * 500,
        az = a['station.azimuth'][j]
      const on = a['station.decoded'][j],
        color = colors[j]
      if (on) {
        const u = Math.sin(az),
          v = -Math.cos(az)
        shape(
          g,
          [
            [x, y],
            [x + 690 * u - 13 * v, y + 690 * v + 13 * u],
            [x + 690 * u + 13 * v, y + 690 * v - 13 * u],
          ],
          color + '23',
        )
        line(
          g,
          [
            [x, y],
            [x + 700 * u, y + 700 * v],
          ],
          color,
          2.1,
        )
      }
      circle(g, x, y, 17, cream, color, 1.9)
      circle(g, x, y, 12, on ? color : null, color, 1.2)
      mono(g, 'ABC'[j], x, y, 15, on ? cream : color, 'center')
      const s = on ? (Math.round((az * 180) / Math.PI + 360) % 360) + '°' : '···'
      rect(g, x - 23, y + 19, 46, 22, cream, 3)
      mono(g, s, x, y + 30, 14, color, 'center')
    }
    for (let i = 0; i < get('attempts'); i++) {
      const x = a.result[i * 2] * 500,
        y = a.result[i * 2 + 1] * 500
      const color = get('rescued') && i === get('attempts') - 1 ? jade : russet
      circle(g, x, y, 19, null, color, 2)
      for (const d of [1, -1])
        line(
          g,
          [
            [x - 9, y - d * 9],
            [x + 9, y + d * 9],
          ],
          color,
          2,
        )
    }
    if (mouse && get('bearings') === 3) {
      circle(g, ...mouse, 20, null, ink)
      for (let k = 0; k < 4; k++)
        line(
          g,
          [
            [mouse[0] + Math.cos((k * tau) / 4) * 9, mouse[1] + Math.sin((k * tau) / 4) * 9],
            [mouse[0] + Math.cos((k * tau) / 4) * 25, mouse[1] + Math.sin((k * tau) / 4) * 25],
          ],
          ink,
        )
    }
    g.restore()
  }
  function receiver(t) {
    const freq = get('khz'),
      slot = get('active')
    rect(
      g,
      0,
      0,
      500,
      500,
      gradient(g, 0, 0, 0, 500, '#645644', '#322b24', '#443a2d'),
      17,
      '#17130e',
      4,
    )
    rect(g, 5, 5, 490, 490, null, 14, '#968365', 1)
    for (const x of [18, 482]) for (const y of [18, 482]) screw(g, x, y, 7)
    mono(g, 'V E Y R A     R X  –  3', 39, 35, 16, cream)
    mono(g, files[get('file')].toUpperCase(), 463, 35, 17, cream, 'right')
    rect(g, 31, 61, 438, 256, '#14110c', 15, '#867259', 2)
    rect(g, 42, 71, 416, 236, gradient(g, 42, 70, 42, 308, '#06171c', '#193a3e', '#081819'), 11)
    for (let i = 1; i < 20; i++)
      line(
        g,
        [
          [50 + i * 20, 77],
          [50 + i * 20, 283],
        ],
        '#6183794a',
        0.9,
      )
    for (let i = 0; i < 10; i++)
      line(
        g,
        [
          [45, 84 + i * 22],
          [455, 84 + i * 22],
        ],
        '#61837959',
        0.9,
      )
    const trace = [],
      spec = []
    for (let i = 0; i <= 400; i++) {
      trace.push([50 + i, 125 - a['sweep.trace'][i] * 54])
      spec.push([50 + i, 270 - a['sweep.strength'][i] * 90])
    }
    shape(g, [[50, 270], ...spec, [450, 270]], '#ffba5425')
    g.shadowColor = '#69ffcf'
    g.shadowBlur = 6
    line(g, trace, '#86ffdb', 1.48)
    g.shadowColor = amber
    line(g, spec, amber, 1.95)
    g.shadowBlur = 0
    for (let i = 0; i < 5; i++) mono(g, i + 4 + '00', 56 + 97 * i, 289, 12, '#ffc980', 'center')
    const px = 50 + freq - 400
    line(
      g,
      [
        [px, 81],
        [px, 275],
      ],
      '#ffe698',
      1.8,
    )
    shape(
      g,
      [
        [px - 6, 77],
        [px + 6, 77],
        [px, 88],
      ],
      amber,
    )
    for (let j = 0; j < 3; j++) {
      const k = a['station.khz'][j] - 350
      if (a['station.decoded'][j]) mono(g, 'ABC'[j], k, 197, 17, '#6cffdd', 'center')
    }
    for (let i = 0; i < 57; i++) rect(g, 47, 77 + i * 4, 406, 0.8, '#020a1420')
    const grip = slot < 0 ? 0 : a['station.lock'][slot]
    rect(g, 39, 348, 209, 71, '#201710', 4, '#aa8a5c', 2)
    glow(g, 140, 383, 95, '#ff912a29')
    mono(g, freq.toFixed(1), 56, 384, 42, amber)
    mono(g, 'kHz', 195, 389, 20, amber)
    const note =
      slot < 0
        ? tr('ПОИСК', 'SCAN')
        : grip < 1
          ? tr('ДЕРЖИ', 'HOLD')
          : 'ABC'[slot] + tr('  ГОТОВО', '  FIX')
    mono(g, note, 43, 451, 16, cream)
    rect(g, 142, 443, 106, 13, '#241b14', 2)
    rect(g, 142, 443, 106 * (slot < 0 ? get('power') : grip), 13, slot < 0 ? amber : '#6efdd1', 2)
    for (let j = 0; j < 3; j++) {
      const y = 359 + j * 42,
        active = a['station.decoded'][j]
      mono(g, 'ABC'[j], 279, y, 14, cream)
      circle(g, 307, y, 10, '#231808', '#9b7a56', 1.5)
      if (active) {
        glow(g, 307, y, 18, '#65ffc5a0')
        circle(g, 307, y, 5.9, '#7efdda')
      }
    }
    g.save()
    g.translate(395, 401)
    for (let i = 0; i < 41; i++) {
      const a = (i / 40) * 4.8 + 0.74
      line(
        g,
        [
          [68 * Math.cos(a), 68 * Math.sin(a)],
          [(i % 5 ? 73 : 78) * Math.cos(a), (i % 5 ? 73 : 78) * Math.sin(a)],
        ],
        cream,
        i % 5 ? 1 : 2,
      )
    }
    circle(g, 0, 4, 62, '#19130d')
    circle(g, 0, 0, 59, gradient(g, 0, -59, 0, 59, '#a39880', '#3a362d'))
    circle(g, 0, 0, 52, '#27251e', ink, 4)
    for (let i = 0; i < 48; i++) {
      g.rotate(tau / 48)
      line(
        g,
        [
          [0, 47],
          [0, 53],
        ],
        '#58534a',
        1.75,
      )
    }
    circle(g, 0, 0, 43, gradient(g, -24, -48, 32, 55, '#625f50', '#201f1d'))
    g.rotate(((freq - 400) / 400) * 4.8 - 2.4)
    line(
      g,
      [
        [0, -46],
        [0, -23],
      ],
      amber,
      4,
    )
    g.restore()
  }
  function draw(t) {
    const { w, h } = app
    phone = app.phone
    const width = phone ? 500 : 1070,
      height = phone ? 1100 : 568
    scale = Math.min((w - 26) / width, (h - 20) / height)
    px = (w - width * scale) / 2
    py = (h - height * scale) / 2
    rect(g, 0, 0, w, h, gradient(g, 0, 0, w, h, '#4e3426', '#281a13', '#422f23'))
    for (let i = 0; i < h; i += 5)
      line(
        g,
        [
          [0, i],
          [w, i - 2],
        ],
        '#0d090720',
        0.6 + (1 + Math.cos(i * 1.1)) * 1.6,
      )
    g.save()
    g.translate(px, py)
    g.scale(scale, scale)
    receiver(t)
    g.save()
    g.translate(phone ? 0 : 570, phone ? 540 : 0)
    chart()
    g.restore()
    let message = get('rescued')
      ? tr('Судно найдено. Спасатели в пути.', 'Vessel found. Rescue boat dispatched.')
      : get('attempts') >= 3
        ? tr('Три промаха. Начни заново.', 'Three misses. Reset to try again.')
        : get('bearings') === 3
          ? tr('Укажи на карте пересечение линий.', 'Mark the intersection on the chart.')
          : tr(
              'Найди три пика. Удерживай частоту.',
              'Tune each peak. Hold until the light turns green.',
            )
    if (get('bearings') < 3) message = get('bearings') + ' / 3    ' + message
    mono(g, message, width / 2, height - 16, phone ? 15 : 19, cream, 'center')
    g.restore()
  }
  function to(p) {
    return [(p.x - px) / scale, (p.y - py) / scale]
  }
  function move(p) {
    const [x, y] = to(p)
    if (drag === 1) tune(x + 350)
    if (drag === 2) tune(600 + (Math.atan2(x - 395, 401 - y) * 400) / 4.8)
    const pt = [x - (phone ? 0 : 570), y - (phone ? 540 : 0)]
    mouse = within({ x: pt[0], y: pt[1] }, 0, 0, 500, 500) ? pt : null
    app.c.style.cursor = mouse ? 'crosshair' : 'pointer'
  }
  function press(p) {
    const [x, y] = to(p)
    drag = within({ x, y }, 38, 68, 424, 241) ? 1 : Math.hypot(x - 395, y - 401) < 79 ? 2 : 0
    move(p)
    if (!mouse || get('rescued')) return
    if (get('bearings') !== 3) {
      app.say(tr('Сначала настрой три сигнала.', 'Find all three carriers first.'))
      return
    }
    const ok = e.mark(mouse[0] / 500, mouse[1] / 500)
    if (ok) next.disabled = false
    else app.say(tr('Промах. Осталось ', 'Miss. Attempts left ') + (3 - get('attempts')))
  }
  init(0)
  return {
    draw,
    press,
    move,
    release() {
      drag = 0
    },
    update(dt) {
      e.step(dt)
      if (last !== get('last')) {
        last = get('last')
        if (last >= 0)
          app.say(
            'ABC'[last] +
              '  /  ' +
              a['station.khz'][last] +
              ' kHz   ·   ' +
              tr('Пеленг нанесён', 'Bearing plotted'),
            1100,
          )
      }
    },
    reset() {
      init(get('file'))
    },
    wheel(p, d) {
      tune(get('khz') + Math.sign(d))
    },
    key(k) {
      if (k.startsWith('Arrow')) tune(get('khz') + (/Up|Right/.test(k) ? 1 : -1))
    },
  }
}
