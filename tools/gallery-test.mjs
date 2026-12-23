import { chromium, webkit, firefox } from 'playwright-core'
import { catalog, preview } from '../gallery/catalog.mjs'
import { mkdirSync, writeFileSync as write, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const args = process.argv.slice(2),
  has = key => args.includes('--' + key),
  names = args.filter(s => !s.startsWith('--') && !/^https?:/.test(s))
const base = args.find(s => /^https?:/.test(s)) || pathToFileURL(resolve('docs')).href + '/'
const entries = catalog
  .slice(1)
  .concat(preview.filter(m => names.includes(m.id)))
  .filter(m => (names.length ? names.includes(m.id) : existsSync('docs/' + m.url + 'index.html')))
const engine = has('webkit') ? webkit : has('firefox') ? firefox : chromium
const browser = await engine.launch(
  engine === chromium && process.platform === 'darwin' && !has('cpu')
    ? { headless: true, channel: 'chromium', args: ['--use-angle=metal'] }
    : {
        headless: true,
        ...(engine === firefox && has('local-ice')
          ? { firefoxUserPrefs: { 'media.peerconnection.ice.loopback': true } }
          : {}),
      },
)
mkdirSync('.tmp/gallery', { recursive: true })
const report = []
async function check(meta, mobile) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : has('small')
        ? { width: 1120, height: 710 }
        : { width: 1400, height: 890 },
    isMobile: mobile && engine !== firefox,
    hasTouch: mobile,
    deviceScaleFactor: 1,
  })
  const errors = []
  const tag = meta.id + (mobile ? '-mobile' : '')
  page.setDefaultTimeout(11000)
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', e => errors.push(e.message))
  page.on('dialog', d => d.accept())
  const lang = has('ru') || mobile ? 'ru' : 'en'
  try {
    await page.goto(base + meta.url + 'index.html?capture=1&lang=' + lang)
    await page.waitForFunction(() => window.sample || !document.querySelector('#message').hidden)
    const info = await page.evaluate(() => {
      if (!window.sample) throw Error(document.querySelector('#message').textContent)
      const { app, scene, draw } = window.sample
      for (let j = 0; j < 20; j++) draw(1 / 60)
      scene.preview?.()
      draw(0)
      const issues = []
      for (const id of ['tools', 'brand']) {
        const node = app.$(id)
        if (
          id === 'tools' &&
          (node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1)
        )
          issues.push(id + ' overflow')
      }
      const top = document.querySelector('header')
      if (top.scrollWidth > innerWidth + 2) issues.push('header overflow')
      return { width: app.px, height: app.py, issues, buttons: app.bar.children.length }
    })
    await page.screenshot({ path: '.tmp/gallery/' + tag + '.png' })
    if (has('cover') && !mobile) {
      mkdirSync('web/static/assets', { recursive: true })
      await page
        .locator('#area')
        .screenshot({ path: 'web/static/assets/' + meta.id + '.jpg', type: 'jpeg', quality: 88 })
    }
    await page.click('#code')
    assert.ok((await page.locator('#program').textContent()).includes('fn '))
    await page.click('#dismiss')
    await page.waitForTimeout(30)
    await page.click('#study')
    await page.click('#dismiss')
    await page.waitForTimeout(30)
    let audit = null
    if (has('audit')) {
      const { auditDemo } = await import('./lib/interactions.mjs')
      audit = await auditDemo(page, meta, mobile)
    }
    if (await page.locator('#restart').isVisible()) await page.click('#restart')
    const invalid = await page.evaluate(() => {
      const { draw, app } = window.sample
      for (let i = 0; i < 9; i++) draw(0.0166)
      const bad = []
      for (const [name, v] of Object.entries(app.e))
        if (v instanceof WebAssembly.Global && !Number.isFinite(v.value)) bad.push(name)
      for (const [name, arr] of Object.entries(app.a))
        if (arr instanceof Float32Array || arr instanceof Float64Array) {
          if (arr.some(x => !Number.isFinite(x))) bad.push(name)
        }
      return bad
    })
    errors.push(...info.issues, ...invalid.map(k => k + ' non-finite'))
    report.push({ id: meta.id, mobile, engine: engine.name(), info, audit, errors })
    console.log(
      tag,
      info.width + '×' + info.height,
      JSON.stringify(audit),
      errors.map(s => s.slice(0, 200)),
    )
  } catch (e) {
    errors.push(e.message)
    console.error(
      tag,
      errors.map(s => s.slice(0, 380)),
    )
    report.push({ id: meta.id, mobile, errors })
  } finally {
    await page.close()
  }
}
try {
  for (const entry of entries) {
    if (!has('mobile')) await check(entry, false)
    if (has('mobile') || has('both')) await check(entry, true)
  }
  write('.tmp/gallery/' + engine.name() + '.json', JSON.stringify(report, null, 2))
  assert.ok(report.length && report.every(r => !r.errors.length))
} finally {
  await browser.close()
}
