import { readFileSync } from 'node:fs'
import { compile } from '../src/index.mjs'
export const mark = readFileSync(new URL('../brand/mark.svg', import.meta.url), 'utf8')
  .trim()
  .replace(/\s*\n\s*/g, '')
export const sails = readFileSync(new URL('../brand/sails.vey', import.meta.url), 'utf8')
export const program = compile(sails, { simd: false, metadata: false }).bytes
export const favicon =
  'data:image/svg+xml,' + encodeURIComponent(mark.replace('currentColor', '#fa5023'))
// The small wordmark runs just the first signature, on demand.
function smallMark(encoded) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let wasm, p
  const xy = i => p[i] + ' ' + p[i + 1]
  function shape(i, t) {
    wasm.pose(0, i, t)
    return 'M' + xy(0) + ' Q' + xy(2) + ' ' + xy(4) + ' L' + xy(6) + ' Z'
  }
  for (const node of document.querySelectorAll('svg[data-sails]')) {
    const trigger = node.closest('a,button') || node.parentNode
    let busy = false
    const play = () => {
      if (busy || reduced.matches || !globalThis.WebAssembly) return
      if (!wasm) {
        const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
        wasm = new WebAssembly.Instance(new WebAssembly.Module(bytes), { math: Math }).exports
        p = new Float32Array(wasm.memory.buffer, 0, 8)
      }
      busy = true
      const start = performance.now(),
        original = node.cloneNode(true)
      node.setAttribute('viewBox', '-109.2 -134.95 213.9 213.9')
      node.innerHTML = '<path fill="#ff5429"/><path/>'
      function step(now) {
        const t = Math.max(0, (now - start) / 610)
        if (reduced.matches || t >= 1) {
          node.replaceChildren(...original.childNodes)
          node.setAttribute('viewBox', original.getAttribute('viewBox'))
          busy = false
          return
        }
        node.children[0].setAttribute('d', [0, 1, 2].map(i => shape(i, t - 0.07)).join(''))
        node.children[1].setAttribute('d', [0, 1, 2].map(i => shape(i, t)).join(''))
        requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }
    trigger.addEventListener('pointerenter', play)
    trigger.addEventListener('focusin', play)
    if (node.hasAttribute('data-intro')) play()
  }
}
export const markCode =
  '(' + smallMark.toString() + ')("' + Buffer.from(program).toString('base64') + '")'
export const withBrand = html =>
  html
    .replaceAll('<!--MARK-->', mark.replace('<svg', '<svg data-sails aria-hidden="true"'))
    .replaceAll('__FAVICON__', favicon)
    .replace('</body>', () => '<script>' + markCode + '</script></body>')
