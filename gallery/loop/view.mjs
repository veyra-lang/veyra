import {
  rect,
  circle,
  line,
  txt,
  title,
  mono,
  clamp,
  tau,
  pad,
  gradient,
  waveFile,
  download,
} from '../paint.mjs'
const cream = '#ede8d3',
  dark = '#20221f',
  orange = '#fa5933',
  inks = ['#ff6441', '#f5a23e', '#ffdb68', '#eae3c6', '#83dcca', '#7aaadf']
export default function make(app) {
  const { g, a, e, tr, get } = app
  let ctx,
    src = null,
    began = 0,
    pos = 0,
    style = 0,
    geom,
    painting = false,
    last = -1,
    mode = 0
  const tracks = tr(
    ['БОЧКА', 'МАЛЫЙ', 'ХЭТ', 'ОБОД', 'БАС', 'ЗВОН'],
    ['KICK', 'SNARE', 'HAT', 'RIM', 'BASS', 'BELL'],
  )
  const play = app.button(
    'play',
    '▶ ' + tr('Играть', 'Play'),
    () => (src ? stop() : start()),
    'action',
  )
  const preset = app.select(
    'pattern',
    [
      [0, '01 · Copper'],
      [1, '02 · Metro'],
      [2, '03 · Haze'],
    ],
    val => {
      style = +val
      reset()
    },
  )
  app.range('tempo', 'BPM', 65, 188, 112, 1, v => {
    e.bpm.value = v
    render()
  })
  app.range(
    'swing',
    tr('Свинг', 'Swing'),
    0,
    48,
    8,
    1,
    v => {
      e.swing.value = v / 100
      render()
    },
    v => v + '%',
  )
  app.range(
    'tone',
    tr('Тембр', 'Tone'),
    0,
    100,
    53,
    1,
    v => {
      e.tone.value = v / 100
      render()
    },
    v => v + '%',
  )
  app.button('clear', tr('Очистить', 'Clear'), () => {
    e.empty()
    render()
  })
  app.button('export', 'WAV ↓', () =>
    download(waveFile(a.pcm.subarray(0, get('frames')), 24000), 'pocket-circuit.wav', 'audio/wav'),
  )
  function stop() {
    if (src) {
      src.stop()
      src.disconnect()
      src = null
    }
    play.textContent = '▶ ' + tr('Играть', 'Play')
  }
  async function start() {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') await ctx.resume()
    if (!src) launch(0)
  }
  function launch(phase) {
    const n = get('frames'),
      sample = ctx.createBuffer(1, n, 24000)
    sample.copyToChannel(a.pcm.subarray(0, n), 0)
    const voice = ctx.createBufferSource(),
      gain = ctx.createGain()
    gain.gain.value = 0.78
    voice.buffer = sample
    voice.loop = true
    voice.connect(gain).connect(ctx.destination)
    began = ctx.currentTime - (phase * n) / 24000
    voice.start(ctx.currentTime, (phase * n) / 24000)
    src = voice
    play.textContent = '■ ' + tr('Стоп', 'Stop')
  }
  function render() {
    const playing = !!src,
      phase = playing ? (((ctx.currentTime - began) * 24000) / get('frames')) % 1 : 0
    e.render()
    if (playing) {
      stop()
      launch(phase)
    }
  }
  function reset() {
    e.preset(style)
    render()
  }
  reset()
  function draw() {
    const { w, h, phone } = app
    const width = Math.min(w - (phone ? 18 : 70), 1360),
      left = (w - width) / 2,
      height = Math.min(h - 32, phone ? 850 : 680),
      top = (h - height) / 2
    rect(g, 0, 0, w, h, '#10100f')
    g.shadowColor = '#0009'
    g.shadowBlur = 27
    g.shadowOffsetY = 16
    rect(
      g,
      left,
      top,
      width,
      height,
      gradient(g, 0, top, 0, top + height, '#464640', '#242623'),
      22,
      '#686860',
      2,
    )
    g.shadowBlur = 0
    g.shadowOffsetY = 0
    for (const sx of [left + 14, left + width - 14])
      for (const sy of [top + 14, top + height - 14]) {
        circle(g, sx, sy, 5, '#141512', '#616258', 1.2)
        line(
          g,
          [
            [sx - 2, sy + 2],
            [sx + 2, sy - 2],
          ],
          '#7c7c75',
          1,
        )
      }
    const padX = phone ? 17 : 36
    const x0 = left + padX,
      y0 = top + (phone ? 102 : 105)
    title(g, 'POCKET CIRCUIT', x0, top + (phone ? 45 : 44), phone ? 25 : 32, cream)
    mono(g, 'PC–16  /  ' + tr('СИНТЕЗАТОР', 'DRUM SYNTH'), x0, top + 76, phone ? 10 : 12, '#c4c6b8')
    rect(
      g,
      left + width - padX - (phone ? 127 : 171),
      top + 22,
      phone ? 127 : 171,
      62,
      '#191a16',
      6,
      '#626255',
    )
    mono(
      g,
      get('bpm') + ' BPM',
      left + width - padX - 14,
      top + 54,
      phone ? 19 : 24,
      '#ffb869',
      'right',
    )
    if (!phone) {
      const params = [get('tone'), get('swing') / 0.48, get('bpm') / 188]
      for (const [i, t] of params.entries()) {
        const x = left + width - 460 + 92 * i,
          y = top + 52
        for (let j = 0; j < 20; j++) {
          const a0 = (0.63 + (1.73 * j) / 19) * Math.PI
          circle(
            g,
            x + 34 * Math.cos(a0),
            y + 34 * Math.sin(a0),
            1.6,
            j / 19 < t ? inks[i] : '#181a16',
          )
        }
        circle(g, x, y + 3, 28, '#171816')
        circle(g, x, y, 26, gradient(g, 0, y - 24, 0, y + 29, '#686862', '#151613'), '#181916', 2)
        const angle = (0.63 + 1.73 * t) * Math.PI
        line(
          g,
          [
            [x, y],
            [x + 23 * Math.cos(angle), y + 23 * Math.sin(angle)],
          ],
          inks[i],
          3,
        )
      }
    }
    const waveW = width - padX * 2,
      wh = phone ? 70 : 82
    rect(g, x0, y0, waveW, wh, '#111a17', 7, '#52584d', 1.3)
    const n = get('frames')
    if (src) pos = ((ctx.currentTime - began) * 24000) % n
    const active = src ? a.starts.findLastIndex(i => i <= pos) : -1
    for (let i = 1; i < 16; i++) rect(g, x0 + (i * waveW) / 16, y0 + 4, 1, wh - 8, '#46564985')
    g.beginPath()
    for (let j = 0; j < waveW - 12; j++) {
      const s = Math.floor((n * j) / (waveW - 12)),
        u = Math.floor((n * (j + 1)) / (waveW - 12))
      let low = 0,
        high = 0
      for (let i = s; i < u; i += 3) {
        low = Math.min(low, a.pcm[i])
        high = Math.max(high, a.pcm[i])
      }
      g.moveTo(x0 + j + 6, y0 + wh / 2 - wh * 0.46 * high)
      g.lineTo(x0 + j + 6, y0 + wh / 2 - wh * 0.46 * low + 0.7)
    }
    g.strokeStyle = '#a5eac0'
    g.lineWidth = 0.9
    g.stroke()
    if (src) rect(g, x0 + 6 + ((waveW - 12) * pos) / n, y0 + 3, 2, wh - 6, cream)
    const labels = phone ? 52 : 80,
      cols = phone ? 8 : 16,
      rows = phone ? 12 : 6
    const pitch = (waveW - labels) / cols,
      dy = (top + height - y0 - wh - (phone ? 85 : 63)) / rows
    const sy = y0 + wh + 36
    geom = []
    for (let j = 0; j < 16; j++) {
      const col = j % cols,
        bank = Math.floor(j / cols),
        x = x0 + labels + col * pitch,
        y = sy + bank * (6 * dy + 29)
      mono(
        g,
        pad(j + 1),
        x + pitch / 2,
        y - 17,
        phone ? 10 : 12,
        j === active ? orange : cream,
        'center',
      )
      if (active === j) circle(g, x + pitch / 2 - 14, y - 17, 3.8, orange)
      for (let i = 0; i < 6; i++) {
        const yy = y + i * dy,
          spacing = phone ? 3 : 6,
          bw = pitch - spacing,
          bh = dy - spacing
        if (!col) mono(g, tracks[i], x0, yy + bh / 2, phone ? 11 : 14, inks[i])
        const k = i * 16 + j,
          v = a.grid[k]
        const lit = v !== 0
        const base = (j >> 2) % 2 ? '#585a50' : '#757369'
        rect(g, x, yy + 3, bw, bh, '#141511', 5)
        g.shadowBlur = active === j && lit ? 17 : 0
        g.shadowColor = inks[i]
        rect(
          g,
          x,
          yy,
          bw,
          bh,
          lit ? inks[i] : base,
          5,
          active === j ? cream : '#181913',
          active === j ? 2 : 1,
        )
        g.shadowBlur = 0
        if (v === 1) rect(g, x + 1, yy + 1, bw - 2, bh - 2, '#191b1d50', 4)
        rect(g, x + 4, yy + 4, bw - 8, 2, '#ffffff3f', 1)
        if (lit)
          for (let p = 0; p < v; p++)
            circle(g, x + bw / 2 + (p - (v - 1) / 2) * 8, yy + bh * 0.58, 2.4, dark)
        geom.push({ x, y: yy, w: pitch, h: dy, i, j, k })
      }
    }
  }
  function dab(p, first) {
    const target = geom?.find(z => p.x >= z.x && p.x < z.x + z.w && p.y >= z.y && p.y < z.y + z.h)
    if (!target || target.k === last) return
    if (first) {
      e.edit(target.i, target.j)
      mode = a.grid[target.k]
    } else a.grid[target.k] = mode
    last = target.k
    render()
  }
  return {
    draw,
    reset,
    press(p) {
      last = -1
      painting = true
      dab(p, true)
    },
    move(p) {
      if (painting) dab(p, false)
    },
    release() {
      painting = false
    },
    key(k) {
      if (k === 'Space') src ? stop() : start()
    },
    pause(b) {
      if (b) stop()
    },
  }
}
