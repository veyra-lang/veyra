import { motion, cuts } from './motion.mjs'

const $ = id => document.getElementById(id)
const engine = motion(Uint8Array.from(atob(__PROGRAM__), c => c.charCodeAt(0)))
const choices = [...document.querySelectorAll('button[data-cut]')]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const names = cuts.map(([title]) => title.toLowerCase().replaceAll(' ', '-'))
let index = 0,
  phase = 0,
  speed = 1,
  last = null,
  playing = false,
  anim = 0,
  timer = 0
function paint(p) {
  phase = Math.max(0, Math.min(p, 1))
  const surface = $('surface').value,
    symbol = surface !== 'title'
  const art = engine.frame(index, phase, { symbol, surface })
  $('picture').dataset.surface = surface
  $('picture').innerHTML = symbol
    ? `<svg x="-200" y="-200" width="400" height="400" viewBox="-145 -173 290 290" overflow="hidden">${art}</svg>`
    : art
  $('track').value = Math.round(phase * 1000)
  $('position').textContent =
    String(Math.round(phase * cuts[index][1])).padStart(3, '0') + ' / ' + cuts[index][1] + ' ms'
}
function stop() {
  playing = false
  last = null
  $('play').textContent = phase >= 1 ? '↻  Replay' : '▶  Play'
  cancelAnimationFrame(anim)
  clearTimeout(timer)
}
function run(restart = false) {
  stop()
  if (phase >= 1 || restart) paint(0)
  playing = true
  $('play').textContent = 'Ⅱ  Pause'
  anim = requestAnimationFrame(next)
}
function next(t) {
  if (!playing) return
  if (last != null && !document.hidden)
    paint(phase + (Math.min(50, t - last) / cuts[index][1]) * speed)
  last = t
  if (phase >= 1) {
    stop()
    if ($('loop').checked) timer = setTimeout(() => run(true), 975)
  } else anim = requestAnimationFrame(next)
}
function select(i, auto) {
  stop()
  index = (i + 10) % 10
  choices.forEach((b, n) => b.setAttribute('aria-pressed', String(n === index)))
  $('name').textContent = String(index + 1).padStart(2, '0') + '   /   ' + cuts[index][0]
  $('film').href = names[index] + '.mp4'
  const surface = $('surface').value
  $('vector').href = names[index] + (surface === 'title' ? '' : '-' + surface) + '.svg'
  $('film').hidden = surface !== 'title'
  $('picture').setAttribute('aria-label', cuts[index][0] + ', Veyra logo')
  if (auto) run(true)
  else {
    paint(1)
    stop()
  }
}
function jump(i) {
  if (!Number.isInteger(i)) return
  select(i, true)
  history.replaceState(null, '', '#' + names[index])
}
$('surface').onchange = () => select(index, !reduced.matches)
$('loop').onchange = () => {
  if (!$('loop').checked) clearTimeout(timer)
  else if (!playing) run(true)
}
$('speed').onchange = () => {
  speed = Number($('speed').value)
  if (!playing) run(true)
}
$('play').onclick = () => (playing ? stop() : run())
$('back').onclick = () => jump(index - 1)
$('next').onclick = () => jump(index + 1)
$('track').oninput = () => {
  paint(+$('track').value / 1000)
  stop()
}
for (const [i, b] of choices.entries()) {
  b.onclick = () => jump(i)
  let r = 0,
    wait = 0
  const svg = b.querySelector('svg'),
    original = svg.innerHTML
  function leave() {
    clearTimeout(wait)
    cancelAnimationFrame(r)
    svg.innerHTML = original
  }
  function peek() {
    if (reduced.matches || matchMedia('(pointer:coarse)').matches) return
    leave()
    const start = performance.now()
    function step(time) {
      const p = Math.min(1, (time - start) / cuts[i][1])
      svg.innerHTML = engine.frame(i, p)
      if (p < 1) r = requestAnimationFrame(step)
      else wait = setTimeout(leave, 480)
    }
    r = requestAnimationFrame(step)
  }
  b.onpointerenter = peek
  b.onpointerleave = leave
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,select')) return
  if (e.code === 'Space' && !e.target.matches('button')) {
    e.preventDefault()
    $('play').click()
  }
  if (e.key === 'ArrowRight') jump(index + 1)
  if (e.key === 'ArrowLeft') jump(index - 1)
  if (/^\d$/.test(e.key)) jump((Number(e.key) + 9) % 10)
})
reduced.onchange = () => {
  if (reduced.matches) {
    $('loop').checked = false
    select(index, false)
  }
}
addEventListener('hashchange', () =>
  select(Math.max(0, names.indexOf(location.hash.slice(1))), !reduced.matches),
)
document.addEventListener('visibilitychange', () => {
  last = null
})
$('loop').checked = !reduced.matches
select(Math.max(0, names.indexOf(location.hash.slice(1))), !reduced.matches)
