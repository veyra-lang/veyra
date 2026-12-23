import { Timeline, packetCodec } from '@veyra-lang/veyra'

// Pending inputs are retained as exactly the bytes sent to the server.
// A single reusable checkpoint protects the predicted state if a restore
// or a replay traps. No side effects outside this VM can be rolled back.
export function prediction(
  vm,
  {
    input,
    snapshot,
    step = 'step',
    apply = 'anchor',
    sequence = 'seq',
    capacity = 128,
    maxBytes = 1 << 20,
    start = 0,
  } = {},
) {
  if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 65536)
    throw RangeError('Expected 1 to 65536 pending inputs')
  if (!Number.isInteger(start) || start < -2147483648 || start > 2147483647)
    throw RangeError('Expected a signed initial sequence')
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1)
    throw RangeError('Expected a positive history budget')
  if (!vm.manifest || !input || !snapshot || input === snapshot)
    throw TypeError('Use distinct input and snapshot packets in one Veyra module')
  function bind(key, entry) {
    const codec = packetCodec(vm, key)
    const fields = new Map(codec.spec.fields.map(f => [f.name, f.ty === 'byte' ? 'int' : f.ty]))
    if (codec.spec.fields.find(f => f.name === sequence)?.ty !== 'int')
      throw TypeError('Expected an int sequence field in ' + key)
    const fn = vm.manifest.functions.find(f => f.name === entry)
    if (!fn || fn.result !== 'void')
      throw TypeError('Expected a public void function named ' + entry)
    const args = fn.params.map(p => {
      if (fields.get(p.name) !== p.type)
        throw TypeError('Expected matching ' + entry + ' parameter ' + p.name + ': ' + p.type)
      fields.delete(p.name)
      return p.name
    })
    fields.delete(sequence)
    if (fields.size) throw TypeError('Unconsumed ' + key + ' field ' + fields.keys().next().value)
    const call = vm.exports[entry]
    return {
      codec,
      run(record) {
        call(...args.map(name => record[name]))
      },
    }
  }
  const action = bind(input, step),
    frame = bind(snapshot, apply),
    size = action.codec.spec.nbytes
  const queueBytes = capacity * size
  if (queueBytes >= maxBytes) throw RangeError('Pending inputs exceed the history budget')
  const checkpoint = new Timeline(vm, { steps: 1, maxBytes: maxBytes - queueBytes })
  const data = new Uint8Array(queueBytes)
  let first = 0,
    length = 0,
    confirmed = (start - 1) | 0,
    busy = false
  const slot = i => {
    const offset = ((first + i) % capacity) * size
    return data.subarray(offset, offset + size)
  }
  function transaction(fn) {
    if (busy) throw Error('A prediction operation is already in progress')
    busy = true
    try {
      checkpoint.save()
      try {
        return fn()
      } catch (err) {
        checkpoint.rewind()
        throw err
      }
    } finally {
      busy = false
    }
  }
  function receive(bytes, resync) {
    return transaction(() => {
      const state = frame.codec.unpack(bytes),
        seq = state[sequence]
      const delta = (seq - confirmed) >>> 0
      if (!resync && (!delta || delta >= 0x80000000 || delta > length)) {
        checkpoint.rewind()
        return {
          status: delta > length && delta < 0x80000000 ? 'future' : 'stale',
          sequence: seq,
          replayed: 0,
        }
      }
      frame.run(state)
      const consumed = resync ? length : delta
      for (let j = consumed; j < length; j++) action.run(action.codec.unpack(slot(j)))
      confirmed = seq
      first = (first + consumed) % capacity
      length -= consumed
      return { status: resync ? 'resynced' : 'applied', sequence: seq, replayed: length }
    })
  }
  return {
    capacity,
    bytes: queueBytes + checkpoint.width,
    get pending() {
      return length
    },
    get confirmed() {
      return confirmed
    },
    get next() {
      return (confirmed + length + 1) | 0
    },
    push(fields) {
      if (length === capacity) return null
      return transaction(() => {
        const seq = (confirmed + length + 1) | 0,
          record = Object.create(null)
        for (const f of action.codec.spec.fields)
          record[f.name] = f.name === sequence ? seq : fields[f.name]
        const raw = slot(length)
        action.codec.pack(record, raw)
        action.run(action.codec.unpack(raw))
        const copy = raw.slice()
        length++
        return copy
      })
    },
    pendingAt(i) {
      if (!Number.isInteger(i) || i < 0 || i >= length) throw RangeError('Missing pending input')
      return slot(i).slice()
    },
    receive(bytes) {
      return receive(bytes, false)
    },
    resync(bytes) {
      return receive(bytes, true)
    },
  }
}
