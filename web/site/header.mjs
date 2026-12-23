import { termHelp } from './term-help.mjs'
termHelp()
const header = document.querySelector('.mast')
const menu = document.getElementById('mobile-nav')
if (menu) {
  function toggle(value) {
    menu.setAttribute('aria-expanded', String(value))
    header.classList.toggle('open', value)
  }
  menu.onclick = () => toggle(!header.classList.contains('open'))
  document
    .querySelectorAll('#sections a')
    .forEach(n => n.addEventListener('click', () => toggle(false)))
  addEventListener('keydown', e => {
    if (e.key === 'Escape') toggle(false)
  })
}
export async function copyText(s) {
  try {
    await navigator.clipboard.writeText(s)
    return true
  } catch {
    const box = document.createElement('textarea')
    box.value = s
    box.style.cssText = 'position:fixed;left:-1000px;top:0'
    document.body.append(box)
    box.select()
    try {
      return document.execCommand('copy')
    } finally {
      box.remove()
    }
  }
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button[data-copy]')
  if (!b) return
  const text = b.dataset.copy || b.closest('.snippet')?.querySelector('pre code')?.textContent
  if (!text) return
  const original = [...b.childNodes]
  b.textContent = (await copyText(text)) ? 'Copied' : 'Select the code'
  setTimeout(() => b.replaceChildren(...original), 1300)
})
