import {
  rect,
  circle,
  line,
  txt,
  title,
  mono,
  clamp,
  shape,
  download,
  waveFile,
} from '../paint.mjs'
const dark = '#10131b',
  white = '#eaf2fe',
  dim = '#9aa8be',
  purple = '#bea6ff',
  coral = '#f39b66'
const rate = 24000
export default function make(app) {
  document.body.classList.add('sound')
  const { a, e, get, tr, g } = app
  let center = 60,
    band = 4,
    mode = 'clean',
    harmonics = 3,
    bounds,
    drag = false,
    ctx,
    source,
    gain,
    start = 0,
    pending = 0,
    stamp = 0,
    local = false,
    dirty = true
  function stop() {
    ++pending
    dirty = true
    if (source) {
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0, now, 0.004)
      source.onended = null
      source.stop(now + 0.026)
      source = null
    }
    play.textContent = '▶ ' + tr('Слушать', 'Listen')
  }
  async function listen() {
    const id = ++pending
    try {
      ctx ??= new AudioContext()
      await ctx.resume()
      if (id !== pending) return
      const n = get('length')
      const buffer = ctx.createBuffer(1, n, rate)
      buffer.copyToChannel(a[mode].subarray(0, n), 0)
      gain = ctx.createGain()
      source = ctx.createBufferSource()
      const v = 0.63 / Math.max(1, get('peak'))
      start = ctx.currentTime
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(v, start + 0.013)
      gain.gain.setValueAtTime(v, start + n / rate - 0.025)
      gain.gain.linearRampToValueAtTime(0, start + n / rate)
      source.buffer = buffer
      source.connect(gain).connect(ctx.destination)
      source.onended = () => {
        source = null
        stop()
      }
      source.start()
      play.textContent = '■ ' + tr('Стоп', 'Stop')
    } catch (error) {
      stop()
      app.say(String(error))
    }
  }
  function filter() {
    stop()
    e.filter(center, band, harmonics)
    dirty = true
  }
  async function load(f) {
    if (f.size > 16 * 1024 * 1024) throw Error('Use an uncompressed WAV up to 16 MiB.')
    const id = ++stamp
    const bytes = await f.arrayBuffer()
    const v = new DataView(bytes)
    if (
      v.byteLength < 44 ||
      v.getUint32(0) !== 0x52494646 ||
      v.getUint32(8) !== 0x57415645 ||
      v.getUint32(12) !== 0x666d7420 ||
      ![1, 3].includes(v.getUint16(20, true)) ||
      v.getUint16(22, true) > 2 ||
      v.getUint32(24, true) < 16000 ||
      v.getUint32(24, true) > 96000
    )
      throw Error('Expected mono or stereo PCM WAV, 16–96 kHz.')
    const offline = new OfflineAudioContext(1, rate, rate)
    const decoded = await offline.decodeAudioData(bytes)
    if (id !== stamp) return
    if (decoded.duration < 1) throw Error('The spectrum needs at least one second.')
    const n = Math.min(a.input.length, decoded.length),
      l = decoded.getChannelData(0),
      r = decoded.getChannelData(decoded.numberOfChannels - 1)
    for (let i = 0; i < n; i++)
      if (!Number.isFinite(l[i]) || !Number.isFinite(r[i])) throw Error('Non-finite audio sample')
    for (let i = 0; i < n; i++) a.input[i] = clamp((l[i] + r[i]) * 0.5, -1, 1)
    e.analyse(n)
    local = true
    filter()
    if (decoded.duration > 12) app.say(tr('Открыты первые 12 секунд', 'Using the first 12 seconds'))
  }
  const play = app.button('listen', '', () => (source ? stop() : listen()), 'action')
  const which = app.select(
    'audition',
    [
      ['clean', tr('Очищено', 'Filtered')],
      ['input', tr('Оригинал', 'Original')],
      ['removed', tr('Удалено', 'Removed signal')],
    ],
    v => {
      const on = source
      stop()
      mode = v
      if (on) listen()
    },
  )
  app.upload('track', tr('WAV · 12 с моно', 'WAV · 12 s mono'), '.wav,audio/wav', load)
  const hz = app.range('hz', tr('Центр', 'Notch'), 20, 360, 60, 1, tune, v => v + ' Hz')
  const quality = app.range(
    'width',
    tr('Ширина', 'Width'),
    0.5,
    20,
    4,
    0.5,
    v => {
      band = v
      filter()
    },
    v => v + ' Hz',
  )
  const count = app.select(
    'harmonics',
    [
      [3, tr('3 частоты', '3 harmonics')],
      [2, tr('2 частоты', '2 harmonics')],
      [1, tr('1 частота', 'Fundamental')],
    ],
    v => {
      harmonics = +v
      filter()
    },
  )
  app.button('save', 'WAV ↓', () => {
    const track = a.clean.slice(0, get('length')),
      peak = get('peak')
    if (peak > 1) for (let i = 0; i < track.length; i++) track[i] /= peak
    download(waveFile(track, rate), 'filtered.wav', 'audio/wav')
  })
  function tune(v) {
    v = clamp(Math.round(v), 20, 360)
    if (v !== center) {
      center = v
      hz.update(v)
      filter()
    }
  }
  function reset() {
    stamp++
    local = false
    mode = which.value = 'clean'
    harmonics = 3
    count.value = '3'
    center = 60
    band = 4
    hz.update(center)
    quality.update(band)
    e.sample()
    e.analyse(get('length'))
    filter()
  }
  function draw() {
    if (!source && !dirty) return
    dirty = false
    const { w, h, phone } = app
    const m = phone ? 26 : 76,
      r = w - m,
      x = m + (phone ? 30 : 37),
      span = r - x,
      top = phone ? 174 : 149,
      bottom = h - (phone ? 197 : 216)
    bounds = { x, span, top, bottom }
    rect(g, 0, 0, w, h, dark)
    title(g, tr('Чистая частота', 'Deep Frequency'), m, phone ? 45 : 50, phone ? 22 : 34, white)
    const diff = get('difference')
    mono(
      g,
      (diff < 0 ? '+' : '−') + Math.abs(diff).toFixed(1) + ' dB',
      r,
      phone ? 44 : 49,
      phone ? 16 : 31,
      purple,
      'right',
    )
    mono(
      g,
      (local ? tr('ФАЙЛ', 'LOCAL FILE') : tr('ПРИМЕР', 'SAMPLE')) +
        '  /  24 kHz   ' +
        (get('length') / rate).toFixed(2) +
        ' s   MONO',
      m,
      phone ? 84 : 96,
      phone ? 12 : 14,
      dim,
    )
    for (let i = 0; i < 2; i++) {
      const u = phone ? m + i * 184 : r - 274 + 161 * i,
        v = phone ? 134 : 95
      circle(g, u + 5, v, 4, i ? purple : coral)
      txt(g, i ? tr('После', 'Filtered') : tr('До', 'Original'), u + 20, v, 14, white)
    }
    const Y = db => top + (bottom - top) * clamp((-db - 8) / 87)
    for (let d = -10; d >= -90; d -= 10) {
      line(
        g,
        [
          [x, Y(d)],
          [r, Y(d)],
        ],
        '#ffffff14',
      )
      mono(g, d, x - 12, Y(d), phone ? 10 : 12, dim, 'right')
    }
    for (let n = 0; n <= 340; n += phone ? 85 : 20) {
      const pos = x + (span * n) / 340
      line(
        g,
        [
          [pos, top],
          [pos, bottom],
        ],
        '#ffffff0f',
      )
      mono(g, n + 20, pos, bottom + 17, phone ? 11 : 12, dim, 'center')
    }
    g.save()
    g.beginPath()
    g.rect(x, top, span, bottom - top)
    g.clip()
    for (let k = 1; k <= harmonics; k++) {
      const p = x + ((center * k - 20) * span) / 340
      rect(g, p - (band * span) / 680, top, (band * span) / 340, bottom - top, '#9b77ff2e')
      line(
        g,
        [
          [p, top],
          [p, bottom],
        ],
        k === 1 ? '#e4d6ff82' : '#cec1ee3c',
        1,
      )
    }
    for (const [name, c] of [
      ['before', coral],
      ['after', purple],
    ]) {
      const pts = Array.from(a['bin.' + name], (db, i) => [x + (i * span) / 340, Y(db)])
      shape(g, [[x, bottom], ...pts, [r, bottom]], c + '13')
      line(g, pts, c, name === 'before' ? 3.25 : 1.75)
    }
    g.restore()
    const v = x + (span * (center - 20)) / 340
    rect(g, clamp(v - 36, x, r - 72), top - 16, 72, 24, purple, 3)
    mono(g, center + ' Hz', clamp(v, x + 36, r - 36), top - 4, 13, dark, 'center')
    const y = h - 100
    for (let i = 0; i < 720; i++) {
      const u = m + (i * (r - m)) / 720
      const before = a['wave.before'][i] * 78,
        after = a['wave.after'][i] * 78
      line(
        g,
        [
          [u, y - before],
          [u, y + before],
        ],
        coral + 'a0',
        (r - m) / 720,
      )
      line(
        g,
        [
          [u, y - after],
          [u, y + after],
        ],
        purple,
        (r - m) / 720,
      )
    }
    if (source) {
      const p = m + (r - m) * clamp(((ctx.currentTime - start) * rate) / get('length'))
      line(
        g,
        [
          [p, y - 51],
          [p, y + 51],
        ],
        white,
        2,
      )
    }
    txt(
      g,
      tr(
        'Веди по спектру. Измеряется первая секунда.',
        'Drag over the spectrum. Analysis uses the first second.',
      ),
      m,
      h - 28,
      phone ? 12 : 14,
      dim,
    )
  }
  function move(p) {
    if (drag) tune(20 + ((p.x - bounds.x) * 340) / bounds.span)
  }
  reset()
  return {
    draw,
    reset,
    resize() {
      dirty = true
    },
    press(p) {
      if (p.y >= bounds.top - 26 && p.y < bounds.bottom + 28) {
        drag = true
        move(p)
      }
    },
    move,
    release() {
      drag = false
    },
    pause(active) {
      if (active) stop()
    },
    key(k) {
      if (k === 'Space') play.click()
      if (k.startsWith('Arrow')) tune(center + (/Right|Up/.test(k) ? 1 : -1))
    },
  }
}
