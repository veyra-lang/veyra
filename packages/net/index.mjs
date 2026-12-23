export { packetCodec } from '@veyra-lang/veyra'

// Call accept() once per complete datagram. The half-window convention also
// orders values correctly at signed wraparound.
export class Latest {
  constructor() {
    this.reset()
  }
  reset() {
    this.last = null
    this.accepted = 0
    this.stale = 0
    this.gaps = 0
  }
  accept(seq) {
    if (!Number.isInteger(seq) || seq < -2147483648 || seq > 2147483647)
      throw TypeError('Expected i32 sequence number')
    if (this.last !== null) {
      const delta = (seq - this.last) >>> 0
      if (!delta || delta >= 0x80000000) {
        this.stale++
        return false
      }
      this.gaps += delta - 1
    }
    this.last = seq
    this.accepted++
    return true
  }
}

// One fixed-size scratch frame even if a TCP chunk contains hundreds of records.
export class FrameReader {
  constructor(codec, consume) {
    if (
      !Number.isSafeInteger(codec?.spec?.nbytes) ||
      codec.spec.nbytes <= 0 ||
      codec.spec.nbytes > 65535
    )
      throw RangeError('Expected a positive fixed record length up to 65535')
    if (typeof consume !== 'function') throw TypeError('Expected a receiver function')
    this.codec = codec
    this.buffer = new Uint8Array(codec.spec.nbytes)
    this.used = 0
    this.consume = consume
  }
  write(chunk) {
    if (!(chunk instanceof Uint8Array)) throw TypeError('Expected byte chunks')
    for (let i = 0; i < chunk.length;) {
      const n = Math.min(chunk.length - i, this.buffer.length - this.used)
      this.buffer.set(chunk.subarray(i, i + n), this.used)
      this.used += n
      i += n
      if (this.used === this.buffer.length) {
        this.used = 0
        this.consume(this.codec.unpack(this.buffer))
      }
    }
  }
  finish() {
    if (this.used) throw Error('Truncated final frame')
  }
}

// Common browser/Node WebSocket and RTCDataChannel binding. A refusal to send
// is visible to the caller. There is no unbounded JavaScript retry queue.
export function channel(
  transport,
  codec,
  { receive, invalid, sequence, maxBuffered = 65536 } = {},
) {
  if (!Number.isSafeInteger(maxBuffered) || maxBuffered < codec.spec.nbytes)
    throw RangeError('Bad high-water mark')
  const latest = sequence ? new Latest() : null
  const stats = { sent: 0, received: 0, rejected: 0, backpressure: 0 }
  let closed = false
  transport.binaryType = 'arraybuffer'
  function onMessage(evt) {
    let record
    try {
      record = codec.unpack(evt.data)
      if (latest && !latest.accept(record[sequence])) return
    } catch (error) {
      stats.rejected++
      invalid?.(error)
      return
    }
    stats.received++
    receive?.(record)
  }
  transport.addEventListener('message', onMessage)
  return {
    stats,
    latest,
    send(value) {
      if (closed || ![1, 'open'].includes(transport.readyState)) return false
      if (transport.bufferedAmount + codec.spec.nbytes > maxBuffered) {
        stats.backpressure++
        return false
      }
      transport.send(codec.pack(value))
      stats.sent++
      return true
    },
    close() {
      if (!closed) transport.removeEventListener('message', onMessage)
      closed = true
    },
  }
}

export async function fetchPacket(url, codec, { timeout = 5000, signal } = {}) {
  const local = AbortSignal.timeout(timeout)
  const response = await fetch(url, {
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    signal: signal ? AbortSignal.any([local, signal]) : local,
  })
  if (!response.ok || !response.body) {
    await response.body?.cancel()
    throw Error('HTTP ' + response.status)
  }
  const out = new Uint8Array(codec.spec.nbytes)
  let length = 0
  const reader = response.body.getReader()
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      if (length + value.length > out.length) throw Error('Payload larger than declared packet')
      out.set(value, length)
      length += value.length
    }
    return codec.unpack(out.subarray(0, length))
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

export async function peers({
  ordered = true,
  timeout = 5000,
  iceServers = [],
  iceTransportPolicy = 'all',
} = {}) {
  if (!globalThis.RTCPeerConnection) throw Error('WebRTC is not available')
  const config = { iceServers, iceTransportPolicy }
  const left = new RTCPeerConnection(config),
    right = new RTCPeerConnection(config)
  let timer, remote
  const close = () => {
    clearTimeout(timer)
    left.close()
    right.close()
  }
  try {
    const dc = left.createDataChannel(
      'veyra',
      ordered ? { ordered: true } : { ordered: false, maxRetransmits: 0 },
    )
    const ready = new Promise((resolve, reject) => {
      timer = setTimeout(
        () =>
          reject(
            Error(
              'WebRTC handshake timed out · ' +
                left.iceConnectionState +
                '/' +
                right.iceConnectionState +
                ' · ' +
                left.iceGatheringState +
                '/' +
                right.iceGatheringState,
            ),
          ),
        timeout,
      )
      const check = () => {
        if (dc.readyState === 'open' && remote?.readyState === 'open') resolve()
      }
      dc.onopen = check
      right.ondatachannel = event => {
        remote = event.channel
        remote.onopen = check
        check()
      }
      // Candidate exchange is in memory. The default has no external ICE servers.
      function couple(a, b) {
        const queue = []
        const send = c => b.addIceCandidate(c).catch(reject)
        a.onicecandidate = event => {
          if (event.candidate)
            b.remoteDescription ? send(event.candidate) : queue.push(event.candidate)
        }
        return () => {
          for (const c of queue.splice(0)) send(c)
        }
      }
      const toRight = couple(left, right),
        toLeft = couple(right, left)
      ;(async () => {
        await left.setLocalDescription(await left.createOffer())
        await right.setRemoteDescription(left.localDescription)
        toRight()
        await right.setLocalDescription(await right.createAnswer())
        await left.setRemoteDescription(right.localDescription)
        toLeft()
      })().catch(reject)
    })
    await ready
    clearTimeout(timer)
    return { tx: dc, rx: remote, close }
  } catch (e) {
    close()
    throw e
  }
}

export { prediction } from './prediction.mjs'
