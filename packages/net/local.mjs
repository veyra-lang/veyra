#!/usr/bin/env node
import { once } from 'node:events'
import { createSocket } from 'node:dgram'
import { createServer as tcpServer, createConnection } from 'node:net'
import { createServer as httpServer } from 'node:http'
import { realpathSync, readFileSync as read } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { WebSocketServer, WebSocket } from 'ws'
import { load, packetCodec } from '@veyra-lang/veyra'
import { FrameReader, fetchPacket } from './index.mjs'

const host = '127.0.0.1'
const spec = 'packet Pulse[37] { seq:int, value:real, pressed:bool, lane:byte }'
const packet = packetCodec(load(spec), 'Pulse')
const count = 36
function sample(i) {
  return { seq: i, value: i / 32, pressed: i % 3 === 0, lane: i % 4 }
}
const fixed = packet.pack(sample(0))
function valid(a, b) {
  return a.seq === b.seq && a.lane === b.lane && a.value === b.value && a.pressed === b.pressed
}
async function timed(label, roundtrip, signal) {
  const samples = []
  for (let i = 0; i < count; i++) {
    signal.throwIfAborted()
    const value = sample(i),
      t = performance.now()
    const back = await roundtrip(value)
    samples.push((performance.now() - t) * 1000)
    if (!valid(value, back)) throw Error('Response mismatch on ' + label)
  }
  const sorted = [...samples].sort((a, b) => a - b)
  return {
    label,
    messages: count,
    bytes: fixed.length,
    median: (sorted[(count - 1) >> 1] + sorted[count >> 1]) / 2,
    p95: sorted[Math.ceil(count * 0.95) - 1],
    microseconds: samples,
  }
}
async function bind(s, udp, signal) {
  if (udp) s.bind(0, host)
  else s.listen(0, host)
  await once(s, 'listening', { signal })
  return s.address().port
}
export async function loopback() {
  const signal = AbortSignal.timeout(20000),
    report = { schema: 'veyra.loopback.1', host, rows: [] }
  const tcp = tcpServer(),
    udp = createSocket('udp4'),
    sender = createSocket('udp4')
  const peers = new Set()
  let client, ws, wss
  const http = httpServer((req, res) => {
    const match = /^\/probe\/(\d{1,2})$/.exec(req.url)
    if (req.method !== 'GET' || !match || +match[1] >= count) {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' })
    res.end(packet.pack(sample(+match[1])))
  })
  const safe = fn => {
    try {
      fn()
    } catch {}
  }
  function stop() {
    safe(() => ws?.terminate())
    safe(() => client?.destroy())
    for (const s of peers) safe(() => s.destroy())
    safe(() => udp.close())
    safe(() => sender.close())
    if (wss) for (const peer of wss.clients) safe(() => peer.terminate())
    safe(() => wss?.close())
    safe(() => tcp.close())
    safe(() => http.closeAllConnections())
    safe(() => http.close())
  }
  signal.addEventListener('abort', stop, { once: true })
  try {
    tcp.on('connection', s => {
      peers.add(s)
      s.setNoDelay(true)
      s.setTimeout(5000, () => s.destroy())
      s.on('error', () => s.destroy())
      s.on('close', () => peers.delete(s))
      const reader = new FrameReader(packet, p => s.write(packet.pack(p)))
      s.on('data', bytes => {
        try {
          reader.write(bytes)
        } catch {
          s.destroy()
        }
      })
    })
    const tp = await bind(tcp, false, signal)
    client = createConnection({ host, localAddress: host, port: tp })
    client.setNoDelay(true)
    await once(client, 'connect', { signal })
    const queue = []
    let pending
    const frames = new FrameReader(packet, p => {
      pending?.(p)
      pending = null
    })
    client.on('data', bytes => frames.write(bytes))
    report.rows.push(
      await timed(
        'TCP',
        p =>
          new Promise((resolve, reject) => {
            pending = resolve
            signal.onabort = () => reject(Error('TCP timed out'))
            const data = packet.pack(p)
            client.write(data.subarray(0, 4))
            client.write(data.subarray(4))
          }),
        signal,
      ),
    )
    signal.onabort = null
    frames.finish()
    const receiverPort = await bind(udp, true, signal)
    const sourcePort = await bind(sender, true, signal)
    udp.on('message', (buf, info) => {
      if (info.address !== host || info.port !== sourcePort || buf.length !== fixed.length) return
      try {
        udp.send(packet.pack(packet.unpack(buf)), sourcePort, host)
      } catch {}
    })
    report.rows.push(
      await timed(
        'UDP',
        async p => {
          const waiting = once(sender, 'message', { signal })
          sender.send(packet.pack(p), receiverPort, host)
          const [buf, remote] = await waiting
          if (remote.address !== host || remote.port !== receiverPort)
            throw Error('Unexpected peer')
          return packet.unpack(buf)
        },
        signal,
      ),
    )
    const port = await bind(http, false, signal)
    report.rows.push(
      await timed(
        'HTTP',
        p => fetchPacket('http://' + host + ':' + port + '/probe/' + p.seq, packet, { signal }),
        signal,
      ),
    )
    wss = new WebSocketServer({
      server: http,
      path: '/pulse',
      perMessageDeflate: false,
      maxPayload: fixed.length,
      verifyClient: info => !info.origin && info.req.socket.remoteAddress === host,
    })
    wss.on('connection', socket => {
      socket.on('error', () => socket.terminate())
      socket.on('message', (data, binary) => {
        try {
          if (!binary) throw Error('Binary messages only')
          socket.send(packet.pack(packet.unpack(data)))
        } catch {
          socket.terminate()
        }
      })
    })
    ws = new WebSocket('ws://' + host + ':' + port + '/pulse', {
      perMessageDeflate: false,
      maxPayload: fixed.length,
    })
    await once(ws, 'open', { signal })
    report.rows.push(
      await timed(
        'WebSocket',
        async p => {
          const waiting = once(ws, 'message', { signal })
          ws.send(packet.pack(p))
          const [buf] = await waiting
          return packet.unpack(buf)
        },
        signal,
      ),
    )
    return report
  } finally {
    signal.removeEventListener('abort', stop)
    stop()
  }
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loopback()
    .then(report => {
      if (process.argv.includes('--json')) console.log(JSON.stringify(report))
      else {
        console.log('Veyra • 127.0.0.1 • round trips in microseconds, including serialization')
        console.table(
          report.rows.map(({ label, messages, bytes, median, p95 }) => ({
            label,
            messages,
            bytes,
            median: median.toFixed(2),
            p95: p95.toFixed(2),
          })),
        )
      }
    })
    .catch(e => {
      console.error(e.message)
      process.exitCode = 1
    })
}
