// The site passes examples to the same compiled functions as the downloaded
// program. Only the instrument and the mill's angular units live in the host.
import { instantiate } from '../../src/index.mjs'

export function mill(bytes, source, setRotor) {
  const { exports: net } = instantiate(bytes)
  const $ = id => document.getElementById(id)
  const controls = ['gentle', 'strong', 'probe'].map($)
  const [a, b, x] = controls
  const panel = $('mill-lesson')
  let steps = 0,
    pending,
    animating = false
  const values = () => controls.map(n => Number(n.value))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const display = () => {
    const [low, high, wind] = values()
    const result = net.speed(wind)
    const error = Math.max(Math.abs(net.speed(4) - low), Math.abs(net.speed(12) - high))
    const y = rpm => Math.max(0, Math.min(24, rpm))
    const toY = n => 82 - y(n) * 3
    for (const input of controls)
      $(input.id + '-value').textContent = input.value + (input === x ? ' m/s' : ' rpm')
    $('observed-a').setAttribute('cy', toY(low))
    $('observed-b').setAttribute('cy', toY(high))
    const y1 = toY(net.speed(4)),
      y2 = toY(net.speed(12))
    $('fit-line').setAttribute('d', 'M12 ' + y1 + ' L300 ' + y2)
    $('guess').setAttribute('cx', 12 + 36 * (wind - 4))
    $('guess').setAttribute('cy', toY(result))
    $('fit-line').style.opacity = $('guess').style.opacity = steps ? '1' : '0'
    $('mill-status').textContent = steps ? 'Prediction at ' + wind + ' m/s' : 'Two examples'
    $('predicted').textContent = steps ? result.toFixed(1) + ' rpm' : 'Ready to train'
    $('mill-error').textContent = steps
      ? steps * 2 +
        ' updates · Largest error ' +
        (error < 0.01 ? '< 0.01' : error.toFixed(2)) +
        ' rpm'
      : 'Choose the speed of the sails in two winds.'
    $('lesson-step').disabled = !!animating || steps >= 64
    $('lesson-all').disabled = animating
    $('lesson-all').textContent = steps === 64 ? 'Train again' : 'Train'
    $('probe').disabled = !steps
    $('open-mill').href = 'lab/index.html#mill/' + values().join('/')
    $('ask-mill').dataset.copy = [
      'Edit this Veyra program. Keep the network and the existing public functions.',
      'Add a test for main(' +
        values().join(', ') +
        ') that checks the wind prediction within 0.01 rpm of ' +
        (low + ((high - low) * (wind - 4)) / 8) +
        '.',
      'Then add a function called safeSpeed(wind: real) -> real that clamps the predicted speed to 0.0..24.0 with clamp(value, low, high). Add tests at wind speeds outside the training range.',
      'Return one .vey file. Run veyra test mill.vey --both --coverage if available. State what you actually tested.',
      'Language guide: https://veyra-lang.github.io/veyra/llms.txt',
      '',
      source,
    ].join('\n')
    if (steps) setRotor((y(result) * Math.PI) / 30)
  }
  function reset() {
    cancelAnimationFrame(pending)
    animating = false
    net.reset()
    steps = 0
    setRotor(0.78)
    display()
  }
  function advance() {
    net.lesson(+a.value, +b.value)
    steps++
  }
  $('lesson-step').onclick = () => {
    if (steps < 64 && !animating) {
      advance()
      display()
    }
  }
  $('lesson-all').onclick = () => {
    if (animating) return
    if (steps === 64) reset()
    const start = performance.now()
    const first = steps
    function frame(t) {
      const target = reduced.matches
        ? 64
        : Math.min(64, first + 1 + Math.floor(Math.max(t - start, 0) / 17))
      while (steps < target) advance()
      animating = steps < 64
      if (animating) pending = requestAnimationFrame(frame)
      display()
    }
    frame(start)
  }
  $('lesson-reset').onclick = reset
  a.oninput = b.oninput = reset
  x.oninput = display
  function toggle(open) {
    panel.hidden = !open
    $('mill-intro').hidden = open
    $('train-mill').setAttribute('aria-expanded', String(open))
    if (open) {
      display()
      $('lesson-title').focus({ preventScroll: true })
      if (window.innerWidth < 771) panel.scrollIntoView({ block: 'start' })
    } else {
      if (animating) {
        cancelAnimationFrame(pending)
        animating = false
      }
      $('train-mill').focus({ preventScroll: true })
    }
  }
  $('train-mill').hidden = false
  $('train-mill').onclick = () => toggle(true)
  $('close-mill').onclick = () => toggle(false)
  panel.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') toggle(false)
  })
  reset()
  if (location.hash === '#teach') toggle(true)
}
