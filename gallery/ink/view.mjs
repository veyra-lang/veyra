import { picture, pictureTypes } from '../photos.mjs'
import crane from './crane.png'
import { rect, line, mono, title, txt, clamp, number, download } from '../paint.mjs'
const paper = '#fffdf5',
  black = '#24241f',
  red = '#bc3b21'
const palettes = [
  ['#14223d', '#cf3426'],
  ['#111211', '#111211'],
  ['#003ac9', '#003ac9'],
  ['#6d3522', '#e16726'],
]
export default async function make(app) {
  document.body.classList.add('ink')
  const { a, e, get, tr, g } = app
  let src,
    mode = 0,
    space = 5,
    exposure = 0,
    style = 0,
    commands = [],
    paths = [],
    split = 0.27,
    drag = false,
    dirty = true,
    pos,
    compare = false,
    thick = 1.55,
    token = 0
  async function load(input) {
    const id = ++token
    const pic = await picture(input, 1200, 1200)
    if (id !== token) return
    src = pic.canvas
    const reduced = await picture(input, 600, 600)
    if (id !== token) return
    a.rgba.set(reduced.getImageData(0, 0, 600, 600).data)
    e.prepare()
    render()
  }
  function render() {
    e.render(space, exposure, mode, style === 0 || style === 3)
    const parts = [[], []]
    for (let i = 0; i < get('strokes'); i++)
      parts[a['pen.spot'][i] - 1].push(
        `M${a['pen.x'][i]} ${a['pen.y'][i]}L${a['pen.u'][i]} ${a['pen.v'][i]}`,
      )
    commands = parts.map(list => list.join(''))
    paths = commands.map(d => new Path2D(d))
    dirty = true
    if (get('clipped'))
      app.say(
        tr('Достигнут предел штрихов. Увеличь шаг.', 'Stroke limit reached. Increase the spacing.'),
      )
  }
  function svg() {
    const body = commands
      .map((d, i) => (d ? `<path stroke="${palettes[style][i]}" d="${d}"/>` : ''))
      .join('')
    download(
      `<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="150mm" viewBox="0 0 600 600" fill="none" stroke-width="${thick}" stroke-linecap="round">${body}</svg>`,
      'ink-engine.svg',
      'image/svg+xml',
    )
  }
  app.upload('open', tr('Снимок…', 'Open image'), pictureTypes, load)
  const kind = app.select(
    'hatch',
    [
      [0, tr('Штриховка', 'Crosshatch')],
      [1, tr('Полутон', 'Halftone')],
      [2, tr('Перо', 'Single angle')],
    ],
    v => {
      mode = +v
      render()
    },
  )
  const ink = app.select(
    'pen',
    [
      [0, tr('Киноварь', 'Vermilion')],
      [1, tr('Тушь', 'Sumi')],
      [2, tr('Кобальт', 'Cobalt')],
      [3, tr('Сепия', 'Sepia')],
    ],
    v => {
      style = +v
      render()
    },
  )
  const pitch = app.range('pitch', tr('Шаг', 'Spacing'), 3, 12, space, 1, v => {
    space = v
    render()
  })
  const gain = app.range('gain', tr('Тон', 'Tone'), -80, 55, 0, 1, v => {
    exposure = v
    render()
  })
  const weight = app.range(
    'weight',
    tr('Перо', 'Nib'),
    0.55,
    2.4,
    1.55,
    0.05,
    v => {
      thick = v
      dirty = true
    },
    v => (v / 4).toFixed(2) + ' mm',
  )
  const toggle = app.button('compare', tr('Сравнить', 'Compare'), b => {
    compare = !compare
    dirty = true
    b.classList.toggle('active', compare)
  })
  app.button('svg', 'SVG ↓', svg, 'action')
  function plate(x, y, size, showOriginal = false, divider = false) {
    g.save()
    g.shadowColor = '#44391c30'
    g.shadowBlur = 15
    g.shadowOffsetY = 5
    rect(g, x - 15, y - 15, size + 30, size + 30, paper)
    g.restore()
    g.save()
    g.translate(x, y)
    g.scale(size / 600, size / 600)
    if (showOriginal) g.drawImage(src, 0, 0, 600, 600)
    else {
      g.lineWidth = thick
      g.lineCap = 'round'
      paths.forEach((p, i) => {
        g.strokeStyle = palettes[style][i]
        g.stroke(p)
      })
      if (divider) {
        g.save()
        g.beginPath()
        g.rect(0, 0, split * 600, 600)
        g.clip()
        g.drawImage(src, 0, 0, 600, 600)
        g.restore()
        line(
          g,
          [
            [split * 600, -7],
            [split * 600, 607],
          ],
          red,
          2,
        )
      }
    }
    g.restore()
    for (const dx of [-1, 1])
      for (const dy of [-1, 1]) {
        const u = dx > 0 ? x + size : x,
          v = dy > 0 ? y + size : y
        line(
          g,
          [
            [u + dx * 4, v],
            [u + dx * 12, v],
          ],
          '#28221599',
          0.7,
        )
        line(
          g,
          [
            [u, v + dy * 4],
            [u, v + dy * 12],
          ],
          '#28221599',
          0.7,
        )
      }
  }
  function draw() {
    if (!dirty) return
    dirty = false
    const { w, h, phone } = app,
      dual = !phone && !compare
    const size = dual ? Math.min(h - 151, (w - 174) / 2) : Math.min(h - 188, w - 64)
    const x = dual ? w / 2 - size - 31 : (w - size) / 2,
      y = (h - size) / 2 + 7
    rect(g, 0, 0, w, h, '#dedbd0')
    title(g, tr('Мастерская туши', 'Ink Engine'), x - 14, y - 58, phone ? 23 : 29, black)
    mono(
      g,
      tr('ОТТИСК', 'PLATE') + '   150 × 150 mm',
      w - x + 14,
      y - 58,
      phone ? 11 : 14,
      black,
      'right',
    )
    if (dual) {
      plate(x, y, size, true)
      plate(w / 2 + 31, y, size)
    } else plate(x, y, size, false, true)
    pos = { x, y, size, dual }
    const len = (get('length') / 4000).toFixed(1) + ' m'
    if (phone) {
      mono(
        g,
        number(get('strokes')) + tr(' штрихов', ' strokes') + '   /   ' + len,
        w / 2,
        y + size + 51,
        14,
        black,
        'center',
      )
      txt(
        g,
        tr('Веди по листу для сравнения', 'Drag across the print to compare'),
        w / 2,
        y + size + 79,
        14,
        black,
        'center',
      )
      toggle.hidden = true
    } else {
      toggle.hidden = false
      mono(
        g,
        dual ? tr('01   ОРИГИНАЛ', '01   ORIGINAL') : tr('ВЕДИ ДЛЯ СРАВНЕНИЯ', 'DRAG TO COMPARE'),
        x - 14,
        y + size + 46,
        14,
        black,
      )
      mono(
        g,
        number(get('strokes')) + tr(' штрихов', ' strokes') + '   /   ' + len,
        w - x + 14,
        y + size + 46,
        14,
        red,
        'right',
      )
    }
  }
  function move(p) {
    if (drag) {
      split = clamp((p.x - pos.x) / pos.size)
      dirty = true
    }
  }
  await load(crane)
  return {
    draw,
    resize() {
      dirty = true
    },
    press(p) {
      if (!pos.dual) {
        drag = true
        move(p)
      } else toggle.click()
    },
    move,
    release() {
      drag = false
    },
    reset() {
      mode = style = exposure = 0
      space = 5
      thick = 1.55
      compare = false
      split = 0.27
      kind.value = ink.value = '0'
      pitch.update(5)
      gain.update(0)
      weight.update(thick)
      toggle.classList.remove('active')
      load(crane).catch(e => app.say(String(e)))
    },
  }
}
