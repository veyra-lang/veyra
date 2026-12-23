import mountain from './summit.png'
import { picture, pictureTypes } from '../photos.mjs'
import {
  rect,
  circle,
  line,
  txt,
  mono,
  title,
  clamp,
  surface,
  saveCanvas,
  within,
} from '../paint.mjs'
const W = 720,
  H = 405,
  N = W * H * 4,
  cream = '#f2effc',
  mauve = '#d6c3ff',
  grey = '#b1abc2'
export default async function make(app) {
  document.body.classList.add('stack')
  const { g, e, a, get, tr } = app
  let split = 0.405,
    align = true,
    n = 8,
    noise = 23,
    bounds,
    drag = false,
    dirty = true,
    baseError = 0,
    era = 0,
    focus = 0,
    version = 0
  const frames = [],
    product = surface(W, H)
  const data = (v, start = 0) =>
    new ImageData(new Uint8ClampedArray(v.buffer, v.byteOffset + start, N), W, H)
  function render() {
    e.stack(n, align)
    product.putImageData(data(a.composite), 0, 0)
    dirty = true
  }
  function prepare(total, custom) {
    e.register(total, custom)
    n = total
    amount.max = n
    amount.update(n)
    frames.length = total
    for (let i = 0; i < total; i++) {
      const p = surface(W, H)
      p.putImageData(data(a.shots, i * N), 0, 0)
      frames[i] = p.canvas
    }
    focus = 0
    align = true
    toggle(true)
    e.stack(1, 1)
    baseError = get('rms')
    gain.disabled = custom
    render()
  }
  function simulate() {
    e.synth(noise)
    prepare(8, false)
  }
  async function load(files) {
    if (files.length < 2 || files.length > 8)
      throw Error(tr('Отметь 2–8 кадров.', 'Select 2–8 images from one burst.'))
    const id = ++era,
      stack = []
    for (const src of files) {
      const p = await picture(src, W, H)
      if (id !== era) return
      stack.push(p.getImageData(0, 0, W, H).data)
    }
    stack.forEach((v, i) => a.shots.set(v, i * N))
    prepare(files.length, true)
  }
  function toggle(value) {
    align = value
    alignButton.classList.toggle('active', value)
    alignButton.setAttribute('aria-pressed', String(value))
    alignButton.textContent = value ? tr('Совмещено', 'Aligned') : tr('Без сдвига', 'No alignment')
  }
  app.upload('burst', tr('Серия · ±8 px', 'Burst · ±8 px'), pictureTypes, load, true)
  const amount = app.range('frames', tr('Кадры', 'Frames'), 1, 8, 8, 1, v => {
    n = v
    render()
  })
  const gain = app.range('grain', tr('Шум', 'Noise'), 5, 44, noise, 1, v => {
    noise = v
    const id = ++version
    requestAnimationFrame(() => {
      if (id === version && !gain.disabled) simulate()
    })
  })
  const alignButton = app.button('align', '', () => {
    toggle(!align)
    render()
  })
  app.button(
    'save',
    tr('Скачать PNG ↓', 'Save PNG ↓'),
    () => saveCanvas(product.canvas, 'night-stack'),
    'action',
  )
  app.hint(tr('Веди по снимку для сравнения.', 'Drag the divider. Select a frame below.'))
  const sample = await picture(mountain, W, H)
  a.reference.set(sample.getImageData(0, 0, W, H).data)
  function reset() {
    era++
    version++
    split = 0.405
    noise = 23
    gain.update(noise)
    simulate()
  }
  function draw() {
    if (!dirty) return
    dirty = false
    const { w, h, phone } = app
    const sw = phone ? w - 42 : Math.min(w - 100, ((h - 224) * 16) / 9),
      sh = (sw * H) / W
    const x = (w - sw) / 2,
      y = phone ? (h - sh - 238) * 0.5 + 70 : (h - sh - 60) / 2
    const u = x + sw * split,
      total = get('total')
    rect(g, 0, 0, w, h, '#101019')
    title(g, tr('Ночная серия', 'Night Stack'), x, y - 58, phone ? 23 : 33, cream)
    mono(
      g,
      get('simulated')
        ? tr('СИНТЕТИЧЕСКАЯ СЕРИЯ', 'SIMULATED BURST')
        : tr('ЛОКАЛЬНЫЕ КАДРЫ', 'LOCAL BURST'),
      x + sw,
      y - 56,
      phone ? 11 : 14,
      mauve,
      'right',
    )
    const summary = get('simulated')
      ? tr('Ошибка яркости', 'RGB error') +
        '   ' +
        baseError.toFixed(2) +
        ' → ' +
        get('rms').toFixed(2) +
        '  RMSE'
      : '720 × 405   /   ' + total + ' × RGBA'
    mono(g, summary, x, y - 22, phone ? 11 : 14, grey)
    mono(
      g,
      (align ? tr('Со сдвигом', 'Aligned') : tr('Без сдвига', 'Unaligned')) + '   ×' + n,
      x + sw,
      y - 22,
      phone ? 11 : 14,
      mauve,
      'right',
    )
    g.drawImage(product.canvas, x, y, sw, sh)
    g.save()
    g.beginPath()
    g.rect(x, y, split * sw, sh)
    g.clip()
    g.drawImage(frames[focus], x, y, sw, sh)
    g.restore()
    for (const side of [0, 1]) {
      const label = side ? tr('СУММА', 'STACK') : tr('ИСХ.', 'RAW') + ' ' + (focus + 1)
      const width = label.length * 8.6 + 20
      const bx = side ? x + sw - width - 13 : x + 13
      rect(g, bx, y + 12, width, 26, '#101019d1', 2)
      mono(g, label, bx + width / 2, y + 25, 12, cream, 'center')
    }
    line(
      g,
      [
        [u, y],
        [u, y + sh],
      ],
      cream,
      1.5,
    )
    circle(g, u, y + sh * 0.5, 15, cream)
    mono(g, '↔', u, y + sh * 0.5, 18, '#211334', 'center')
    const columns = phone ? 4 : 8,
      tw = (sw - (columns - 1) * 9) / columns,
      th = (tw * H) / W
    const ty = y + sh + 25
    const coords = []
    for (let i = 0; i < total; i++) {
      const tx = x + (i % columns) * (tw + 9),
        top = ty + Math.floor(i / columns) * (th + 37)
      coords.push([tx, top])
      g.globalAlpha = i >= n ? 0.4 : 1
      g.drawImage(frames[i], tx, top, tw, th)
      g.globalAlpha = 1
      if (focus === i) rect(g, tx - 2, top - 2, tw + 4, th + 4, null, 0, mauve, 2)
      const fmt = k => (k > 0 ? '+' + k : String(k))
      mono(
        g,
        fmt(a['move.dx'][i]) + '  ' + fmt(a['move.dy'][i]) + ' px',
        tx + tw / 2,
        top + th + 17,
        phone ? 11 : 12,
        i === focus ? mauve : grey,
        'center',
      )
    }
    if (phone)
      txt(
        g,
        tr(
          'Веди по снимку. Выбери кадр для сравнения.',
          'Drag on the image. Pick a frame to compare.',
        ),
        w / 2,
        ty + 2 * (th + 37) + 20,
        13,
        grey,
        'center',
      )
    bounds = { x, y, sw, sh, tw, th, coords }
  }
  function move(p) {
    if (drag) {
      split = clamp((p.x - bounds.x) / bounds.sw, 0.03, 0.97)
      dirty = true
    }
  }
  reset()
  return {
    draw,
    reset,
    resize() {
      dirty = true
    },
    press(p) {
      const { x, y, sw, sh, tw, th, coords } = bounds
      for (const [i, [tx, ty]] of coords.entries())
        if (within(p, tx, ty, tw, th + 24)) {
          focus = i
          dirty = true
          return
        }
      if (within(p, x, y, sw, sh)) {
        drag = true
        move(p)
      }
    },
    move,
    release() {
      drag = false
    },
    key(k) {
      if (k.startsWith('Arrow')) {
        split = clamp(split + (k === 'ArrowLeft' ? -0.05 : 0.05))
        dirty = true
      }
    },
  }
}
