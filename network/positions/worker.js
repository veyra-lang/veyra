import { checkSlots, packetViews } from './layout.js'
import { instantiateEncoder } from './binding.js'
import { processBatch, validateControl } from './state.js'

let send, listen
if (typeof self === 'undefined') {
  const { parentPort } = await import('node:worker_threads')
  send = (data, transfers = []) => parentPort.postMessage(data, transfers)
  listen = fn => parentPort.on('message', fn)
} else {
  send = (data, transfers = []) => self.postMessage(data, transfers)
  listen = fn => {
    self.onmessage = event => fn(event.data)
  }
}

let kernel,
  frames,
  words,
  failed = false
listen(message => {
  if (failed) return
  try {
    if (!kernel) {
      if (message.type === 'transfer-init') {
        kernel = instantiateEncoder(message.module)
        send({ type: 'ready' })
        return
      }
      if (message.type !== 'init') throw Error('Initialise the worker first')
      frames = checkSlots(message.frames)
      words = message.words
      validateControl(words, frames.length)
      if (frames[0].x.buffer === words.buffer) throw Error('Metadata overlaps the frame')
      kernel = instantiateEncoder(message.module)
      send({ type: 'ready' })
      return
    }
    if (!frames) {
      if (message.type !== 'transfer') throw Error('Invalid transfer')
      const { id, rows, data } = message
      const bytes = kernel.encode(packetViews(data), rows)
      send({ type: 'result', id, bytes, data }, [data])
      return
    }
    if (message.type !== 'encode') throw Error('Invalid worker request')
    send(processBatch(words, frames, kernel, message))
  } catch (error) {
    failed = true
    send({ type: 'fault', message: String(error.message || error).slice(0, 200) })
  }
})
