import { count, packetViews, ROW, size } from './layout.js'
export { packetViews } from './layout.js'

// A non-isolated browser can give one ordinary ArrayBuffer to the worker.
// Only one message can be in flight. Backpressure keeps ownership at home.
export async function openTransfer(module, { timeout = 10000 } = {}) {
  if (!(module instanceof WebAssembly.Module)) throw TypeError('Expected a module')
  size(timeout, 2147483647)
  const WorkerClass =
    typeof window === 'undefined' && typeof self === 'undefined'
      ? (await import('node:worker_threads')).Worker
      : globalThis.Worker
  const thread = new WorkerClass(new URL('./worker.js', import.meta.url), { type: 'module' })
  let pending = null,
    closed = false,
    stopped = null,
    id = 0
  function stop(err = Error('Transfer worker closed')) {
    if (closed) return stopped
    closed = true
    if (pending) {
      clearTimeout(pending.timer)
      pending.reject(err)
      pending = null
    }
    stopped = Promise.resolve(thread.terminate())
    return stopped
  }
  function send(message, transfers = []) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => stop(Error('Transfer worker deadline exceeded')), timeout)
      pending = { resolve, reject, timer, type: message.type, id: message.id, rows: message.rows }
      try {
        thread.postMessage(message, transfers)
      } catch (e) {
        stop(e)
      }
    })
  }
  function receive(message) {
    if (closed) return
    try {
      if (message.type === 'fault') throw Error(message.message)
      if (!pending) throw Error('Unsolicited transfer')
      const p = pending
      if (p.type === 'transfer-init') {
        if (message.type !== 'ready') throw Error('Expected ready')
        p.resolve()
      } else {
        if (message.type !== 'result' || p.id !== message.id)
          throw Error('Unexpected transfer generation')
        const frame = packetViews(message.data)
        if (message.bytes === -1) p.reject(RangeError('Coordinate outside the chunk'))
        else if (message.bytes !== p.rows * ROW) throw Error('Invalid payload length')
        else p.resolve({ frame, bytes: frame.payload.subarray(0, message.bytes) })
      }
      clearTimeout(p.timer)
      pending = null
    } catch (error) {
      stop(error)
    }
  }
  const problem = e => stop(Error(e?.message || 'Transfer worker stopped'))
  if (thread.addEventListener) {
    thread.addEventListener('message', e => receive(e.data))
    thread.addEventListener('error', problem)
    thread.addEventListener('messageerror', problem)
  } else {
    thread.on('message', receive)
    thread.on('error', problem)
    thread.on('messageerror', problem)
    thread.on('exit', () => {
      if (!closed) problem()
    })
  }
  try {
    await send({ type: 'transfer-init', module })
  } catch (e) {
    await stop(e)
    throw e
  }
  return {
    trySend(data, rows) {
      if (closed) throw Error('Transfer worker closed')
      if (pending) return null
      count(rows)
      if (id === Number.MAX_SAFE_INTEGER) throw Error('Renew the transfer worker')
      packetViews(data)
      return send({ type: 'transfer', id: ++id, rows, data }, [data])
    },
    close: () => stop(),
  }
}
