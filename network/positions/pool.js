import { checkSlots, count, size, ROW, slots } from './layout.js'
import {
  FREE,
  FILLING,
  READY,
  DONE,
  READING,
  RETIRED,
  control,
  claim,
  phase,
  held,
  transition,
  retire,
} from './state.js'
export { slots } from './layout.js'

const arenas = new WeakSet()
const fault = why => (why instanceof Error ? why : Error(String(why?.message || why)))

// One coordinator owns this pool. A worker handles at most one command
// at a time. Waiting work already owns a slot, so the queue cannot grow.
export async function openPool(module, { frames = slots(), workers = 1, timeout = 10000 } = {}) {
  if (!(module instanceof WebAssembly.Module)) throw TypeError('Expected a compiled module')
  const shared = checkSlots(frames)
  const n = shared.length
  size(workers, Math.min(n, 16))
  size(timeout, 2147483647)
  const WorkerClass =
    typeof window === 'undefined' && typeof self === 'undefined'
      ? (await import('node:worker_threads')).Worker
      : globalThis.Worker
  const store = shared[0].x.buffer
  const words = control(n)
  if (arenas.has(store)) throw Error('Arena already in use or retired')
  arenas.add(store)
  const team = [],
    pending = [],
    active = new Map()
  const counts = {
    accepted: 0,
    backpressure: 0,
    cancelled: 0,
    completed: 0,
    rejected: 0,
    peak: 0,
    late: 0,
    inputBytes: 0,
    outputBytes: 0,
  }
  let closed = false,
    stopped = null,
    cursor = 0
  function stop(reason) {
    if (closed) return stopped
    closed = true
    const err = reason || Error('Pool closed')
    const reusable = !reason && !active.size
    for (let i = 0; i < n; i++) retire(words, i)
    for (const job of active.values()) job.reject?.(err)
    active.clear()
    pending.length = 0
    stopped = Promise.allSettled(
      team.map(async worker => {
        clearTimeout(worker.timer)
        worker.reject?.(err)
        await worker.thread.terminate()
      }),
    ).then(results => {
      if (reusable && results.every(r => r.status === 'fulfilled')) arenas.delete(store)
    })
    return stopped
  }
  function checked(job, from, to) {
    if (
      closed ||
      active.get(job.slot) !== job ||
      !transition(words, job.slot, job.generation, from, to)
    )
      throw Error('Expired slot or wrong owner')
  }
  function ensure(job, stage, owner) {
    if (
      closed ||
      job.stage !== stage ||
      active.get(job.slot) !== job ||
      !held(words, job.slot, job.generation, owner)
    )
      throw Error('Expired slot or wrong owner')
  }
  function release(job, owner) {
    checked(job, owner, FREE)
    active.delete(job.slot)
    job.stage = 'released'
  }
  function arm(worker) {
    worker.timer = setTimeout(
      () => stop(Error('Worker deadline exceeded. Discard this arena.')),
      timeout,
    )
  }
  function dispatch() {
    for (const worker of team) {
      if (!pending.length || closed) break
      if (worker.job) continue
      const job = pending.shift()
      worker.job = job
      job.stage = 'sent'
      arm(worker)
      try {
        worker.thread.postMessage({
          type: 'encode',
          slot: job.slot,
          generation: job.generation,
          rows: job.rows,
        })
      } catch (e) {
        stop(fault(e))
      }
    }
  }
  function receive(worker, message) {
    if (closed) return
    if (message.type === 'fault') throw Error(message.message)
    if (!worker.ready) {
      if (message.type !== 'ready') throw Error('Worker failed to initialise')
      worker.ready = true
      clearTimeout(worker.timer)
      worker.resolve()
      return
    }
    const job = worker.job
    if (!job || message.slot !== job.slot || message.generation !== job.generation) {
      counts.late++
      return
    }
    if (message.type !== 'result') throw Error('Unexpected worker response')
    clearTimeout(worker.timer)
    worker.job = null
    const { slot, generation, revision, rows } = job
    const { bytes } = message
    counts.inputBytes += rows * 9
    if (bytes === -1) {
      release(job, DONE)
      counts.rejected++
      job.reject(RangeError('Coordinate outside the chunk'))
    } else {
      if (bytes !== rows * ROW) throw Error('Incorrect payload length')
      checked(job, DONE, READING)
      job.stage = 'reading'
      counts.completed++
      counts.outputBytes += bytes
      job.resolve(
        Object.freeze({
          slot,
          generation,
          revision,
          rows,
          get bytes() {
            ensure(job, 'reading', READING)
            return shared[slot].payload.subarray(0, bytes)
          },
          release() {
            release(job, READING)
          },
        }),
      )
    }
    dispatch()
  }
  function start() {
    return new Promise((resolve, reject) => {
      const thread = new WorkerClass(new URL('./worker.js', import.meta.url), { type: 'module' })
      const worker = { thread, resolve, reject, timer: null, job: null, ready: false }
      team.push(worker)
      const error = e => stop(fault(e))
      const read = m => {
        try {
          receive(worker, m)
        } catch (e) {
          error(e)
        }
      }
      if (typeof thread.addEventListener === 'function') {
        thread.addEventListener('message', e => read(e.data))
        thread.addEventListener('error', error)
        thread.addEventListener('messageerror', error)
      } else {
        thread.on('message', read)
        thread.on('error', error)
        thread.on('messageerror', error)
        thread.on('exit', code => {
          if (!closed) error(Error('Worker exited with code ' + code))
        })
      }
      arm(worker)
      thread.postMessage({ type: 'init', module, frames: shared, words })
    })
  }
  try {
    await Promise.all(Array.from({ length: workers }, start))
  } catch (e) {
    await stop(fault(e))
    throw e
  }
  if (closed) throw Error('Pool closed during startup')

  function reserve(rows, revision = 0n) {
    if (closed) throw Error('Pool closed')
    count(rows)
    if (typeof revision !== 'bigint' || revision < 0n || revision > 0xffffffffffffffffn)
      throw RangeError('Expected an unsigned 64-bit revision')
    let retired = 0
    for (let step = 0; step < n; step++) {
      const slot = (cursor + step) % n,
        generation = claim(words, slot)
      if (!generation) {
        if (phase(words, slot) === RETIRED) retired++
        continue
      }
      cursor = (slot + 1) % n
      const job = { stage: 'writing', slot, generation, revision, rows }
      const source = shared[slot]
      active.set(slot, job)
      counts.accepted++
      counts.peak = Math.max(counts.peak, active.size)
      return Object.freeze({
        slot,
        generation,
        revision,
        rows,
        get input() {
          ensure(job, 'writing', FILLING)
          return {
            x: source.x.subarray(0, rows),
            z: source.z.subarray(0, rows),
            flags: source.flags.subarray(0, rows),
          }
        },
        commit() {
          ensure(job, 'writing', FILLING)
          checked(job, FILLING, READY)
          job.stage = 'queued'
          return new Promise((resolve, reject) => {
            job.resolve = resolve
            job.reject = reject
            pending.push(job)
            dispatch()
          })
        },
        cancel() {
          if (closed || active.get(slot) !== job) return false
          if (job.stage === 'writing') release(job, FILLING)
          else if (job.stage === 'queued') {
            pending.splice(pending.indexOf(job), 1)
            release(job, READY)
            job.reject(Error('Cancelled before dispatch'))
          } else return false
          counts.cancelled++
          return true
        },
      })
    }
    if (retired === n) throw Error('Slot generations exhausted. Replace this arena.')
    counts.backpressure++
    return null
  }
  return Object.freeze({
    reserve,
    get stats() {
      return { ...counts, active: active.size, queued: pending.length, closed }
    },
    close: () => stop(),
  })
}
