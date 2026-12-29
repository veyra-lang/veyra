import { hasSharing, CAP } from './layout.js'
import { openPool, slots } from './pool.js'
import { openTransfer, packetViews } from './transfer.js'

const $ = id => document.getElementById(id)
const form = $('encoder')
const button = form.querySelector('.packet-run')
const arena = $('arena')
const field = id => form.elements.namedItem(id)
const number = n => n.toLocaleString('en-US')
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ')
let active,
  pointer = null,
  span = 1024,
  generation = 0
let revision = 0n

function paint(x, z) {
  // Leave one grid square for the marker at either signed endpoint.
  if (pointer === null) {
    span = 1024
    while (Math.max(Math.abs(x), Math.abs(z)) > span) span *= 2
  }
  const dx = 160 + (140 * x) / span,
    dy = 160 - (140 * z) / span
  $('player').setAttribute('transform', 'translate(' + dx + ' ' + dy + ')')
  $('legs').setAttribute('d', 'M160 160H' + dx + 'V' + dy)
  $('extent').textContent = '±' + number(span) + ' cm'
  arena.setAttribute('aria-label', 'Position X ' + x + ' and Z ' + z + ' centimetres')
}
function projected(event) {
  const box = arena.getBoundingClientRect()
  const coord = n =>
    Math.max(-Math.min(span, 32768), Math.min(32767, span, Math.round((n * span) / 140)))
  field('x').value = coord((320 * (event.clientX - box.left)) / box.width - 160)
  field('z').value = coord(160 - (320 * (event.clientY - box.top)) / box.height)
  encode()
}
arena.addEventListener('pointerdown', event => {
  if (pointer !== null || event.button !== 0) return
  event.preventDefault()
  pointer = event.pointerId
  arena.setPointerCapture(pointer)
  projected(event)
})
arena.addEventListener('pointermove', event => {
  if (event.pointerId === pointer) projected(event)
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  arena.addEventListener(type, event => {
    if (pointer === event.pointerId) pointer = null
  })
function valid() {
  return ['x', 'z', 'flags'].every(
    key => field(key).validity.valid && Number.isInteger(field(key).valueAsNumber),
  )
}
function show(frame, rows, input) {
  const size = frame.byteLength
  const first = new DataView(frame.buffer, frame.byteOffset, 5)
  if (
    size !== rows * 5 ||
    first.getInt16(0, true) !== input.x ||
    first.getInt16(2, true) !== input.z ||
    first.getUint8(4) !== input.flags
  )
    throw Error('The decoded position does not match the input.')
  $('xBytes').textContent = hex(frame.subarray(0, 2))
  $('zBytes').textContent = hex(frame.subarray(2, 4))
  $('flagByte').textContent = hex(frame.subarray(4, 5))
  const copied = document.createElement('span')
  copied.textContent = number(rows * 14) + ' B copied'
  $('payload').replaceChildren(number(rows * 9) + ' B in · ' + number(size) + ' B out · ', copied)
}
function fill({ x, z, flags }, rows, first) {
  x[0] = first.x
  z[0] = first.z
  flags[0] = first.flags
  for (let i = 1; i < rows; i++) {
    x[i] = (i % 64) * 100 - 3200
    z[i] = (i >> 6) * 100 - 3200
    flags[i] = i & 255
  }
}
function fail(err) {
  $('payload').textContent = 'No packet sent'
  $('transport').textContent = err.message
  button.textContent = 'Retry'
  button.disabled = false
  const old = active
  active = null
  old?.port.close()
}
// One job in flight and one pending position. Pointer movements can
// replace the pending position without adding work to the worker queue.
async function draw(session) {
  session.busy = true
  try {
    while (session.latest && session === active) {
      const input = session.latest
      session.latest = null
      const { rows } = input
      if (session.shared) {
        const write = session.port.reserve(rows, ++revision)
        if (!write) throw Error('Both snapshots are busy.')
        fill(write.input, rows, input)
        const packet = await write.commit()
        try {
          if (session === active && !session.latest && valid()) show(packet.bytes, rows, input)
        } finally {
          packet.release()
        }
      } else {
        const { frame } = session
        fill(frame, rows, input)
        const reply = await session.port.trySend(frame.x.buffer, rows)
        session.frame = reply.frame
        if (session === active && !session.latest && valid()) show(reply.bytes, rows, input)
      }
    }
  } catch (err) {
    if (session === active) fail(err)
  } finally {
    session.busy = false
  }
}
function encode() {
  const rows = Number(field('players').value)
  if (!valid() || !Number.isInteger(rows) || rows < 1 || rows > CAP) {
    if (active) active.latest = null
    $('payload').textContent = 'Use whole numbers within the field limits.'
    for (const id of ['xBytes', 'zBytes', 'flagByte']) $(id).textContent = '–'
    return
  }
  const input = {
    x: field('x').valueAsNumber,
    z: field('z').valueAsNumber,
    flags: field('flags').valueAsNumber,
    rows,
  }
  paint(input.x, input.z)
  if (!active) return
  active.latest = input
  if (!active.busy) draw(active)
}
async function start() {
  const mine = ++generation
  button.disabled = true
  const shared = hasSharing()
  try {
    const response = await fetch(new URL('./snapshot.wasm', import.meta.url))
    if (!response.ok) throw Error('Build snapshot.wasm first.')
    const module = await WebAssembly.compile(await response.arrayBuffer())
    if (mine !== generation) return
    const port = shared ? await openPool(module, { frames: slots(2) }) : await openTransfer(module)
    if (mine !== generation) {
      await port.close()
      return
    }
    active = { shared, port, frame: shared ? null : packetViews(), busy: false, latest: null }
    $('transport').textContent = shared
      ? 'One worker · SharedArrayBuffer slots'
      : 'One worker · transferred ArrayBuffer'
    $('transport').dataset.mode = shared ? 'shared' : 'transfer'
    button.textContent = 'Encode'
    button.disabled = false
    encode()
  } catch (err) {
    if (mine === generation) fail(err)
  }
}
form.addEventListener('submit', e => {
  e.preventDefault()
  if (active) encode()
  else if (!button.disabled) start()
})
form.addEventListener('input', encode)
window.addEventListener('pagehide', () => {
  generation++
  pointer = null
  const old = active
  active = null
  old?.port.close()
})
window.addEventListener('pageshow', e => {
  if (e.persisted) start()
})
start()
