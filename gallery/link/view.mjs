import { peers, channel, packetCodec, fetchPacket } from '../../packages/net/index.mjs'
import { rect, circle, line, txt, mono, clamp, gradient } from '../paint.mjs'

const green = '#bdff64',
  teal = '#60dcec',
  paper = '#eff3ee',
  grey = '#96a6b0',
  red = '#ff8257'
export default function make(app) {
  document.body.classList.add('wire-room')
  const { vm, e, a, g, get, tr, $ } = app,
    codec = packetCodec(vm, 'Pulse')
  let loop,
    one,
    two,
    runId = 0,
    mode = true,
    connecting = false,
    net = false,
    t = 0,
    last = -1,
    delay = 0,
    drag = false,
    manual = 0
  let http = '',
    local = null,
    bounds,
    kind = 'WebRTC'
  const ids = new Int32Array(256).fill(-1)
  const pending = new Set()
  const send = app.button(
    'connect',
    tr('Соединить', 'Connect'),
    () => (net ? close() : connect()),
    'action',
  )
  const policy = app.select(
    'policy',
    [
      [1, tr('По порядку', 'Ordered')],
      [0, tr('Без повторов', 'Unordered · no retries')],
    ],
    v => {
      mode = v === '1'
      if (net) {
        close()
        connect()
      }
    },
  )
  const route = app.select(
    'transport',
    [
      ['rtc', 'WebRTC'],
      ['tab', 'MessageChannel'],
    ],
    () => {
      close()
      kind = route.value === 'rtc' ? 'WebRTC' : 'MessageChannel'
      policy.disabled = route.value === 'tab'
      e.reset()
    },
  )
  app.range(
    'jitter',
    tr('Искусственная задержка', 'Simulated delay'),
    0,
    250,
    0,
    10,
    v => (delay = v),
    v => v + ' ms',
  )
  const url = app.button('probe', tr('Проверить HTTP', 'Test HTTP'), async () => {
    if (location.protocol === 'file:') {
      app.say(tr('Открой сайт по HTTP или HTTPS.', 'Open the hosted demo to test HTTP.'))
      return
    }
    const start = performance.now()
    url.disabled = true
    try {
      const probe = await fetchPacket(new URL('./probe.bin', location.href), codec)
      http = `HTTP   #${probe.seq}  ·  16 B   ${(performance.now() - start).toFixed(2)} ms`
      app.say(http)
    } catch (err) {
      app.say(String(err))
    } finally {
      url.disabled = false
    }
  })
  app.upload(
    'local',
    tr('Локальный отчёт', 'Load local report'),
    '.json,application/json',
    async f => {
      if (f.size > 100000) throw Error('Oversize report')
      const report = JSON.parse(await f.text())
      if (
        report.schema !== 'veyra.loopback.1' ||
        report.host !== '127.0.0.1' ||
        report.rows?.length !== 4 ||
        report.rows.some(
          (r, i) =>
            r.label !== ['TCP', 'UDP', 'HTTP', 'WebSocket'][i] ||
            r.bytes !== 16 ||
            r.messages !== 36 ||
            !Number.isFinite(r.median) ||
            !Number.isFinite(r.p95) ||
            r.median < 0 ||
            r.p95 < r.median,
        )
      )
        throw Error('Invalid loopback report')
      local = report.rows
    },
  )
  const predictionLink = document.createElement('a')
  predictionLink.href = '../../network/index.html'
  predictionLink.textContent = tr('Предсказание и откат ↗', 'Prediction and replay ↗')
  predictionLink.style.cssText =
    'font-size:13px;font-weight:700;color:inherit;text-underline-offset:3px'
  app.bar.appendChild(predictionLink)
  function close() {
    runId++
    one?.close()
    two?.close()
    loop?.close()
    for (const id of pending) clearTimeout(id)
    pending.clear()
    ids.fill(-1)
    loop = null
    net = false
    connecting = false
    send.disabled = false
    send.textContent = tr('Соединить', 'Connect')
    policy.disabled = kind === 'MessageChannel'
    route.disabled = false
  }
  function inTab() {
    const { port1, port2 } = new MessageChannel()
    function endpoint(port) {
      port.start()
      return {
        readyState: 'open',
        bufferedAmount: 0,
        send: packet => port.postMessage(packet),
        addEventListener: (...args) => port.addEventListener(...args),
        removeEventListener: (...args) => port.removeEventListener(...args),
      }
    }
    return {
      tx: endpoint(port1),
      rx: endpoint(port2),
      close() {
        port1.close()
        port2.close()
      },
    }
  }
  async function connect() {
    if (connecting || net) return
    close()
    const active = runId
    connecting = send.disabled = policy.disabled = route.disabled = true
    send.textContent = tr('Подключение…', 'Connecting…')
    e.reset()
    last = -1
    try {
      const pair = kind === 'WebRTC' ? await peers({ ordered: mode }) : inTab()
      if (active !== runId) {
        pair.close()
        return
      }
      loop = pair
      one = channel(loop.tx, codec, {
        receive: p => {
          const i = p.seq & 255
          if (ids[i] === p.seq) {
            ids[i] = -1
            e.receive(p.seq, p.value, performance.now() - a['sample.at'][i])
          }
        },
      })
      two = channel(loop.rx, codec, {
        receive: p => {
          if (!delay) {
            two.send(p)
            return
          }
          if (pending.size >= 32) return
          const lag = (Math.sin(p.seq * 25.913) * 0.5 + 0.5) * delay
          const h = setTimeout(() => {
            pending.delete(h)
            if (active === runId) two.send(p)
          }, lag)
          pending.add(h)
        },
      })
      net = true
      connecting = send.disabled = route.disabled = false
      policy.disabled = kind === 'MessageChannel'
      send.textContent = tr('Отключить', 'Disconnect')
    } catch (err) {
      app.c.dataset.transportError = String(err)
      close()
      route.value = 'tab'
      route.onchange()
      app.say(
        tr(
          'WebRTC недоступен. Нажми «Соединить» для обмена внутри вкладки без сети.',
          'WebRTC unavailable. Connect again to use MessageChannel within this tab, without a network.',
        ),
        5800,
      )
    }
  }
  function update(dt) {
    t += dt
    if (net && t - last >= 0.031) {
      last = t
      const seq = get('sent'),
        value = e.signal(t, manual, drag),
        i = seq & 255
      const stamp = performance.now()
      const accepted = one.send({ seq, value, pressed: drag, lane: 1 })
      if (accepted) ids[i] = seq
      e.commit(value, stamp, accepted)
    }
  }
  function draw() {
    const { w, h, phone } = app
    const m = phone ? 20 : 52,
      width = w - m * 2,
      top = phone ? 109 : 112
    const bottom = phone ? 258 : 176,
      area = h - top - bottom
    bounds = { y: top, h: area }
    rect(g, 0, 0, w, h, '#10151b')
    txt(g, tr('Линия связи', 'Wire room'), m, 48, phone ? 27 : 37, paper)
    const state = connecting
      ? tr('СОЕДИНЕНИЕ', 'CONNECTING')
      : net
        ? tr('В ЭФИРЕ', 'LIVE')
        : tr('НЕТ СВЯЗИ', 'OFFLINE')
    mono(g, state, w - m, 46, phone ? 11 : 14, net ? green : grey, 'right')
    circle(g, w - m - state.length * (phone ? 6.6 : 8.42) - 14, 46, 4, net ? green : red)
    mono(
      g,
      kind === 'MessageChannel'
        ? tr(
            'MessageChannel  /  внутри вкладки, без сети',
            'MessageChannel  /  in this tab, no network',
          )
        : net
          ? (mode ? 'WebRTC  /  ordered' : 'WebRTC  /  unordered') + '    16 B'
          : tr('Два узла WebRTC в одной вкладке', 'Two WebRTC peers in one tab'),
      m,
      84,
      phone ? 12 : 14,
      grey,
    )
    if (http && !phone) mono(g, http, w - m, 84, 14, teal, 'right')
    const mid = top + area / 2
    rect(g, m, top, width, area, '#070d12')
    for (let i = 0; i < 33; i++) {
      const x = m + (width * i) / 32
      line(
        g,
        [
          [x, top],
          [x, top + area],
        ],
        i % 4 ? '#15222a' : '#25343f',
      )
    }
    for (let j = 0; j <= 12; j++) {
      const y = top + (j * area) / 12
      line(
        g,
        [
          [m, y],
          [m + width, y],
        ],
        j === 6 ? '#5d6e78' : '#15222a',
      )
    }
    const n = get('sent')
    const now = net
      ? performance.now()
      : Math.max(0, ...a['sample.at'].map((stamp, i) => stamp + a['sample.elapsed'][i]))
    function trace(field, color, weight) {
      const points = []
      for (let j = Math.max(0, n - 256); j < n; j++) {
        const i = j & 255
        if (field !== 'sent' && !a['sample.ok'][i]) continue
        const at = a['sample.at'][i] + (field === 'sent' ? 0 : a['sample.elapsed'][i])
        if (now - at <= 8000)
          points.push([
            m + width * (1 - (now - at) / 8000),
            mid - a['sample.' + field][i] * area * 0.425,
          ])
      }
      if (points.length) {
        line(g, points, color, weight)
        circle(g, ...points.at(-1), 4, color)
      }
    }
    trace('sent', green, 2)
    trace('smoothed', teal, 1.8)
    if (!n) {
      const frame = codec.pack({ seq: 1, value: 0.5, pressed: true, lane: 1 })
      const side = Math.min(48, (width - 24) / (phone ? 8 : 16)),
        x = w / 2 - side * (phone ? 4 : 8)
      mono(
        g,
        tr('ОБРАЗЕЦ ПАКЕТА', 'SAMPLE FRAME') + '  ·  Pulse[37]',
        w / 2,
        mid - 66,
        13,
        grey,
        'center',
      )
      for (let i = 0; i < 16; i++) {
        const pos = i % (phone ? 8 : 16),
          y = mid + (phone ? Math.floor(i / 8) * side - side * 0.5 : 0)
        const col = i < 6 ? '#2e3946' : i < 10 ? green : i < 14 ? teal : '#efbb83'
        rect(g, x + pos * side, y - side / 2, side - 3, side - 3, col, 2)
        mono(
          g,
          frame[i].toString(16).padStart(2, '0').toUpperCase(),
          x + (pos + 0.5) * side - 1,
          y - 1,
          15,
          i < 6 ? paper : '#0b1417',
          'center',
        )
      }
      txt(
        g,
        tr('Нажми «Соединить», затем веди по полю.', 'Connect, then drag to send a signal.'),
        w / 2,
        mid + 70,
        phone ? 13 : 16,
        paper,
        'center',
      )
    } else {
      mono(g, tr('ОТПРАВЛЕНО', 'SENT') + '  ·  8 s', m + 10, top + 17, 12, green)
      mono(g, tr('СГЛАЖЕННЫЙ ОТВЕТ', 'SMOOTHED ECHO'), m + 10, top + 37, 12, teal)
    }
    const y = h - bottom + 25
    const rows = [
      [tr('Принято', 'Accepted'), get('arrived') + ' / ' + n],
      [tr('Устарело / отказ', 'Stale / declined'), get('late') + ' / ' + get('declined')],
      [
        tr('Туда и обратно', 'Mean round trip'),
        get('arrived') ? get('average').toFixed(2) + ' ms' : '—',
      ],
      [
        tr('Тайм-аут модели', 'Suggested timeout'),
        get('arrived') ? get('forecast').toFixed(2) + ' ms' : '—',
      ],
    ]
    for (const [j, [label, val]] of rows.entries()) {
      const x = m + ((j % (phone ? 2 : 4)) * width) / (phone ? 2 : 4),
        y0 = y + (phone ? Math.floor(j / 2) * 61 : 0)
      txt(g, label, x, y0, phone ? 12 : 14, grey)
      mono(g, val, x, y0 + 28, phone ? 18 : 23, paper)
    }
    line(
      g,
      [
        [m, h - 86],
        [w - m, h - 86],
      ],
      '#304148',
    )
    if (!local) {
      txt(
        g,
        tr(
          'На своём компьютере · TCP, UDP, HTTP, WebSocket',
          'On your computer · TCP, UDP, HTTP, WebSocket',
        ),
        m,
        h - 60,
        phone ? 12 : 15,
        grey,
      )
      mono(g, 'npx @veyra-lang/net --json > local.json', m, h - 29, phone ? 12 : 15, green)
    } else
      for (const [j, p] of local.entries()) {
        const x = m + (j * width) / 4
        mono(g, p.label, x, h - 61, phone ? 12 : 14, paper)
        mono(g, p.median.toFixed(1) + ' µs', x, h - 32, phone ? 11 : 16, green)
      }
  }
  function move(p) {
    if (drag) manual = clamp(1 - (2 * (p.y - bounds.y)) / bounds.h, -1, 1)
  }
  window.addEventListener('pagehide', close)
  return {
    draw,
    update,
    press(p) {
      drag = true
      move(p)
    },
    move,
    release() {
      drag = false
    },
    pause(on) {
      if (on && connecting) close()
    },
    reset() {
      close()
      e.reset()
      http = ''
      local = null
      route.value = 'rtc'
      route.onchange()
    },
    get active() {
      return net
    },
    get transport() {
      return kind
    },
  }
}
