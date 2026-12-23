import { instantiate, packetCodec } from '../../src/index.mjs'
import { prediction } from '../../packages/net/prediction.mjs'

export function flight(binary) {
  const module = new WebAssembly.Module(binary)
  const client = instantiate(module),
    server = instantiate(module)
  const q = prediction(client, { input: 'Keys', snapshot: 'Frame', capacity: 90, maxBytes: 2048 })
  const commands = packetCodec(server, 'Keys'),
    frames = packetCodec(server, 'Frame')
  const point = vm => [
    vm.exports.x.value,
    vm.exports.y.value,
    vm.exports.vx.value,
    vm.exports.vy.value,
  ]
  const sent = []
  let tick = 0,
    last = null,
    replays = 0,
    stale = 0,
    corrections = 0,
    lag = 24,
    paused = false,
    jitter = true,
    bump = false
  const gap = () =>
    Math.hypot(
      client.exports.x.value - server.exports.x.value,
      client.exports.y.value - server.exports.y.value,
    )
  function apply(raw) {
    const state = frames.unpack(raw)
    const before = gap()
    const result = q.receive(raw)
    if (result.status === 'stale') {
      stale++
      return
    }
    if (result.status !== 'applied') throw Error('The model accepted a future state')
    last = [state.px, state.py, state.dx, state.dy]
    if (before > 1e-6 && gap() < 1e-6) {
      replays = result.replayed
      corrections++
    }
  }
  function advance(target) {
    tick++
    if (!paused) {
      for (let j = 0; j < sent.length;) {
        if (sent[j].at <= tick) apply(sent.splice(j, 1)[0].raw)
        else j++
      }
    }
    const [x, y, vx, vy] = point(client)
    const [tx, ty] = target || [
      0.5 + 0.34 * Math.sin(tick / 88),
      0.51 + 0.27 * Math.sin(tick / 44 + 0.52),
    ]
    const limit = v => Math.min(1, Math.max(-1, v))
    const data = q.push({ ax: limit((tx - x) * 7 - vx * 91), ay: limit((ty - y) * 6 - vy * 87) })
    if (data) {
      const command = commands.unpack(data)
      server.call('step', command.ax, command.ay)
      if (bump) {
        server.call('gust')
        bump = false
      }
      const [px, py, dx, dy] = point(server)
      const raw = frames.pack({ seq: command.seq, px, py, dx, dy })
      // An occasional delayed frame lets later confirmations overtake it.
      // All input packets reach the authority. Only replies are delayed.
      const late = jitter && tick % 11 === 5 ? 9 : 0
      if (!paused && lag + late === 0) apply(raw)
      else sent.push({ raw, at: tick + lag + late })
    }
    return read()
  }
  function read() {
    return {
      client: point(client),
      server: point(server),
      confirmed: last,
      tick,
      replays,
      corrections,
      stale,
      gap: gap(),
      held: paused,
      delay: lag,
      jitter,
      pending: q.pending,
      limit: q.capacity,
      bytes: q.bytes,
    }
  }
  return {
    advance,
    read,
    gust() {
      bump = true
    },
    delay(n) {
      lag = n
    },
    jitter(b) {
      jitter = b
    },
    hold(b) {
      paused = b
      if (!b && sent.length) {
        // Use the newest frame as a cumulative acknowledgement. Feed older
        // frames to the normal handler so their rejection remains observable.
        for (const entry of sent.reverse()) apply(entry.raw)
        sent.length = 0
      }
    },
  }
}
