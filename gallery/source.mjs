import { termHelp } from '../web/site/term-help.mjs'
import { veyraCode } from '../web/lab/highlight.mjs'

// A line number is CSS content, so copying text never includes the gutter.
// Keep the original line breaks for the clipboard, .vey download and debugger.
export function listing(source, tr) {
  termHelp()
  const byId = id => document.getElementById(id)
  const pane = byId('program'),
    nav = byId('source-tools'),
    jump = byId('source-jump')
  const copy = byId('copy-source'),
    wrap = byId('wrap-source')
  const lines = source.trimEnd().split('\n'),
    targets = new Map()
  const choose = tr('К функции', 'Jump to function')
  jump.add(new Option(choose, ''))
  jump.setAttribute('aria-label', choose)
  for (const [index, line] of lines.entries()) {
    const fn = /^(?:pub )?(?:kernel )?fn ([\p{L}_][\p{L}\p{N}\p{M}_]*)\(/u.exec(line)
    if (fn) {
      targets.set(fn[1], index)
      jump.add(new Option(fn[1] + '()', fn[1]))
    }
  }
  let drawn = false,
    timer,
    marked
  function render() {
    if (drawn) return
    drawn = true
    const block = document.createDocumentFragment()
    const ink = veyraCode(source.trimEnd()).split('\n')
    for (const [i, s] of lines.entries()) {
      const line = document.createElement('span')
      line.className = 'src-line'
      line.dataset.line = String(i + 1)
      line.style.setProperty('--hang', Math.min(16, s.length - s.trimStart().length + 4) + 'ch')
      const row = document.createElement('code')
      row.innerHTML = ink[i]
      line.append(row)
      block.append(line, document.createTextNode('\n'))
    }
    pane.replaceChildren(block)
  }
  function select(name, writeHash = false) {
    marked?.classList.remove('here')
    marked = null
    if (!targets.has(name)) {
      jump.value = ''
      pane.scrollTop = 0
      pane.scrollLeft = 0
    } else {
      jump.value = name
      marked = pane.children[targets.get(name)]
      marked.classList.add('here')
      pane.scrollTop = marked.offsetTop - Math.round(parseFloat(getComputedStyle(pane).lineHeight))
      pane.scrollLeft = 0
    }
    if (writeHash)
      history.replaceState(
        null,
        '',
        location.pathname + location.search + (marked ? '#fn-' + encodeURIComponent(name) : ''),
      )
  }
  function fromHash() {
    if (!location.hash.startsWith('#fn-')) return
    try {
      const k = decodeURIComponent(location.hash.slice(4))
      return targets.has(k) ? k : undefined
    } catch {
      return
    }
  }
  jump.onchange = () => select(jump.value, true)
  copy.textContent = tr('Копировать', 'Copy')
  copy.onclick = async () => {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(source)
      copy.textContent = tr('Скопировано', 'Copied')
    } catch {
      const range = document.createRange(),
        selection = getSelection()
      range.selectNodeContents(pane)
      selection.removeAllRanges()
      selection.addRange(range)
      copy.textContent = tr('Код выделен', 'Selected')
    }
    timer = setTimeout(() => {
      copy.textContent = tr('Копировать', 'Copy')
    }, 1500)
  }
  wrap.textContent = tr('Переносы', 'Wrap lines')
  wrap.setAttribute('aria-pressed', 'true')
  wrap.onclick = () => {
    const keep = Array.from(pane.children).find(
      row => row.offsetTop + row.offsetHeight > pane.scrollTop + 5,
    )
    const nowrap = pane.classList.toggle('no-wrap')
    wrap.setAttribute('aria-pressed', String(!nowrap))
    if (keep) pane.scrollTop = keep.offsetTop - 14
    pane.scrollLeft = 0
  }
  return {
    fromHash,
    open(show) {
      nav.hidden = !show
      if (!show) return
      render()
      select(fromHash())
    },
    close() {
      if (fromHash()) history.replaceState(null, '', location.pathname + location.search)
    },
  }
}
