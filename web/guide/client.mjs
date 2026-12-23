const rows = __SEARCH__
const $ = id => document.getElementById(id)
const search = $('search-docs'),
  results = $('matches'),
  side = $('sidebar')
function update() {
  const words = search.value
    .normalize('NFKC')
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 12)
  results.replaceChildren()
  $('chapters').hidden = !!words.length
  if (!words.length) return
  const hits = rows
    .map(({ title, section, text, href }) => {
      const lead = (title + ' ' + section).toLowerCase()
      const base = lead + ' ' + text.toLowerCase()
      const rank = words.reduce(
        (r, word) => r + (lead.includes(word) ? 4 : base.includes(word) ? 1 : 0),
        0,
      )
      return { title, section, href, rank: words.every(w => base.includes(w)) ? rank : 0 }
    })
    .filter(x => x.rank)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 24)
  if (!hits.length) results.textContent = 'No matching section.'
  for (const item of hits) {
    const a = document.createElement('a'),
      b = document.createElement('small')
    b.textContent = item.title
    a.href = item.href
    a.append(b, document.createTextNode(item.section || item.title))
    results.append(a)
  }
}
function toggle(show) {
  side.classList.toggle('expanded', show)
  $('open-docs').setAttribute('aria-expanded', String(show))
}
$('open-docs').onclick = () => toggle(!side.classList.contains('expanded'))
search.oninput = update
search.onfocus = () => toggle(true)
side.addEventListener('click', e => {
  if (e.target.closest('a')) toggle(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    search.value = ''
    update()
    toggle(false)
    search.blur()
  }
  if (e.key === '/' && !e.target.matches('input,textarea,select')) {
    e.preventDefault()
    toggle(true)
    search.focus()
  }
})
const current = $('chapters').querySelector('[aria-current=page]')
if (current && innerWidth > 850)
  side.scrollTop = Math.max(0, current.offsetTop - side.clientHeight * 0.46)
