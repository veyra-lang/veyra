import { describe } from '../../src/reference.mjs'

let mounted = false
export function termHelp() {
  if (mounted) return
  mounted = true
  let token,
    trigger,
    timer,
    hideTimer,
    pinned = false
  const hint = document.createElement('div')
  hint.id = 'term-help'
  hint.hidden = true
  hint.setAttribute('role', 'tooltip')
  hint.setAttribute('lang', 'en')
  hint.innerHTML =
    '<header><b></b><small></small></header><div class="term-context"></div><p></p><strong>Under the hood</strong><p></p><strong>Closest equivalent</strong><samp></samp>'
  // Keep the content outside every code element, even inside a modal.
  const text = hint.querySelectorAll('p')
  const context = hint.querySelector('.term-context')
  function close() {
    clearTimeout(timer)
    clearTimeout(hideTimer)
    if (token) token.classList.remove('v-lit')
    if (trigger?.getAttribute('aria-describedby') === hint.id)
      trigger.removeAttribute('aria-describedby')
    hint.hidden = true
    pinned = false
    token = trigger = null
  }
  function position() {
    if (!token?.isConnected) return close()
    const r = token.getBoundingClientRect()
    if (!r.width && !r.height) return close()
    const vv = window.visualViewport
    const ox = vv?.offsetLeft || 0,
      oy = vv?.offsetTop || 0
    const width = vv?.width || innerWidth,
      height = vv?.height || innerHeight
    const gap = 10
    hint.style.maxWidth = Math.max(150, width - 20) + 'px'
    const below = height + oy - r.bottom,
      above = r.top - oy
    hint.style.maxHeight = Math.max(96, Math.max(above, below) - gap * 2) + 'px'
    const w = hint.offsetWidth,
      h = hint.offsetHeight
    const x = Math.min(ox + width - gap - w, Math.max(ox + gap, r.left - 18))
    const y = below >= h + 2 * gap || below >= above ? r.bottom + gap : r.top - gap - h
    hint.style.left = x + 'px'
    hint.style.top = Math.min(Math.max(oy + gap, y), oy + height - h - gap) + 'px'
  }
  function reveal(el, pin = false, source) {
    const value = describe(el?.dataset.v)
    if (!value) return close()
    close()
    token = el
    trigger = source || el.closest('pre') || el
    pinned = pin
    token.classList.add('v-lit')
    const modal = token.closest('dialog[open]')
    ;(modal || document.body).append(hint)
    hint.querySelector('b').textContent = token.textContent
    hint.querySelector('small').textContent = pin ? 'Pinned · Esc or tap outside' : 'Click to pin'
    context.hidden = !token.dataset.context
    context.textContent = token.dataset.context || ''
    text[0].textContent = value.meaning
    text[1].textContent = value.lowering
    hint.querySelector('samp').textContent = value.example
    hint.hidden = false
    hint.scrollTop = 0
    if (!trigger.hasAttribute('aria-describedby')) trigger.setAttribute('aria-describedby', hint.id)
    position()
  }
  const hideSoon = () => {
    clearTimeout(timer)
    if (!pinned) hideTimer = setTimeout(close, 205)
  }
  function overlay(el) {
    if (el?.tagName !== 'TEXTAREA') return
    const pre = el.previousElementSibling
    if (pre?.id === 'syntax' || pre?.id === 'highlight') return pre
  }
  function at(event) {
    const el = event.target
    const direct = el.closest?.('[data-v]')
    if (direct) return direct
    const pre = overlay(el)
    if (!pre) return
    el.style.pointerEvents = 'none'
    pre.style.pointerEvents = 'auto'
    const found = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-v]')
    el.style.removeProperty('pointer-events')
    pre.style.removeProperty('pointer-events')
    return found
  }
  function hover(event) {
    if (event.pointerType === 'touch' || event.buttons || pinned) return
    if (hint.contains(event.target)) {
      clearTimeout(hideTimer)
      return
    }
    const el = at(event)
    if (el === token && el) {
      clearTimeout(hideTimer)
      return
    }
    if (!el) {
      if (!hint.hidden && !hideTimer) hideSoon()
      return
    }
    clearTimeout(timer)
    clearTimeout(hideTimer)
    hideTimer = 0
    const source = overlay(event.target) ? event.target : null
    timer = setTimeout(() => reveal(el, false, source), 130)
  }
  document.addEventListener('pointerover', e => {
    if (e.target.closest?.('[data-v]')) hover(e)
  })
  document.addEventListener('pointermove', e => {
    if (overlay(e.target)) hover(e)
  })
  document.addEventListener('pointerout', e => {
    if ((e.target === token || e.target.closest?.('[data-v]') || overlay(e.target)) && !pinned)
      hideSoon()
  })
  document.addEventListener('click', e => {
    if (hint.contains(e.target)) return
    const word = at(e)
    if (!word || (word === token && pinned) || window.getSelection()?.toString()) return close()
    if (overlay(e.target) && e.pointerType !== 'touch' && e.detail !== 0) return
    reveal(word, true, overlay(e.target) ? e.target : null)
  })
  hint.onpointerenter = () => {
    clearTimeout(hideTimer)
    hideTimer = 0
  }
  hint.onpointerleave = hideSoon
  document.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape' && !hint.hidden) {
        e.preventDefault()
        e.stopImmediatePropagation()
        close()
        return
      }
      if (e.key === 'Tab') close()
      const pre = overlay(e.target)
      if (pre && e.key === 'F1') {
        const point = e.target.selectionStart
        const found = [...pre.querySelectorAll('[data-v]')].find(
          el => +el.dataset.offset <= point && +el.dataset.offset + el.textContent.length >= point,
        )
        if (found) {
          e.preventDefault()
          reveal(found, true, e.target)
        }
        return
      }
      if (
        !e.target.matches?.('pre[tabindex]') ||
        !['ArrowRight', 'ArrowLeft', 'Enter', 'F1'].includes(e.key)
      )
        return
      if (['ArrowRight', 'ArrowLeft'].includes(e.key) && !e.altKey && hint.hidden) return
      const marks = [...e.target.querySelectorAll('[data-v]')]
      if (!marks.length) return
      e.preventDefault()
      const index = marks.indexOf(token),
        delta = e.key === 'ArrowLeft' ? -1 : 1
      const word = marks[index < 0 ? 0 : (index + delta + marks.length) % marks.length]
      word.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      reveal(word, true, e.target)
    },
    true,
  )
  document.addEventListener('input', close, true)
  document.addEventListener(
    'scroll',
    e => {
      if (!hint.hidden && e.target !== hint) {
        if (pinned && token?.isConnected) {
          const r = token.getBoundingClientRect()
          const pre = token.closest('pre')?.getBoundingClientRect()
          if (
            (pre && (r.top < pre.top - 2 || r.bottom > pre.bottom + 2)) ||
            r.bottom < 0 ||
            r.top > innerHeight
          )
            close()
          else position()
        } else close()
      }
    },
    true,
  )
  document.addEventListener('close', close, true)
  addEventListener('resize', close)
  addEventListener('blur', close)
  addEventListener('pagehide', close)
}
