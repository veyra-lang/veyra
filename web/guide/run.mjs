// Execute only prebuilt, checked examples linked by this page. Each click
// creates fresh state, including the default values from the same build.
document.addEventListener('click', async event => {
  const button = event.target.closest('.run-program')
  if (!button || button.disabled) return
  const sample = button.closest('.listing'),
    out = sample.querySelector('output')
  const link = sample.querySelector('.compiled-file')
  const { entry, values, type, expected } = JSON.parse(button.dataset.call)
  button.disabled = true
  out.textContent = 'Loading ' + link.download + '…'
  try {
    const response = await fetch(link.href, { credentials: 'omit', redirect: 'error' })
    if (!response.ok) throw Error('HTTP ' + response.status)
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), { math: Math })
    const raw = instance.exports[entry](...values)
    const shown = type === 'bool' ? String(!!raw) : raw === undefined ? 'void' : String(raw)
    out.textContent = 'Returned · ' + shown
    out.classList.toggle('different', shown !== expected)
    if (shown !== expected) out.textContent += ' · Build machine returned ' + expected
  } catch (error) {
    out.textContent = 'Could not run the module. ' + error.message
  } finally {
    button.disabled = false
  }
})
