// Real browser checks. Set PLAYWRIGHT_BROWSERS_PATH if Playwright uses a custom cache.
import { chromium, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'

const has = s => process.argv.includes('--' + s)
const url =
  process.argv.find(s => s.startsWith('https://')) ||
  pathToFileURL(resolve('docs/play/index.html')).href
const target = has('webkit') ? webkit : chromium
const options =
  target === chromium && process.platform === 'darwin' && !has('software')
    ? { headless: true, channel: 'chromium', args: ['--use-angle=metal'] }
    : { headless: true }
const browser = await target.launch(options)
const tag = target.name() + (has('software') ? '-soft' : '')
const errors = []
const report = {
  engine: tag,
  version: browser.version(),
  viewports: [],
  source: url.startsWith('https:') ? url : 'local',
}
mkdirSync('.tmp/smoke', { recursive: true })
const shotPath = name => '.tmp/smoke/' + tag + '-' + name + '.png'
let page
async function open(w, h, mobile, lang) {
  const p = await browser.newPage({
    viewport: { width: w, height: h },
    hasTouch: mobile,
    isMobile: mobile,
    deviceScaleFactor: 1,
    locale: lang === 'ru' ? 'ru-RU' : 'en-US',
  })
  p.on('pageerror', e => {
    errors.push(e.message)
    console.error(e.stack)
  })
  p.on('console', m => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 800))
    }
  })
  p.on('request', req => {
    if (!req.url().startsWith(url.split('?')[0]) && !/^(data:|blob:)/.test(req.url()))
      errors.push('Unexpected request: ' + req.url())
  })
  p.setDefaultTimeout(16000)
  await p.goto(url + '?capture=1&lang=' + lang)
  await p.waitForFunction(() => window.demo && document.getElementById('loading').hidden)
  await p.evaluate(() => document.fonts.ready)
  report.viewports.push([w, h])
  return p
}
async function shot(name) {
  if (has('no-shots')) return
  await page.screenshot({ path: shotPath(name), animations: 'disabled' })
}
async function click(id) {
  await page.locator(id).click()
}
async function assertScreen(name) {
  const issues = await page.evaluate(() => {
    const result = []
    const shown = Array.from(
      document.querySelectorAll('button,select,.intro h1,.intro p,.brand,#readout,#rightHud'),
    ).filter(el => el.offsetWidth && el.offsetHeight && !el.closest('[hidden]'))
    for (const el of shown) {
      const r = el.getBoundingClientRect()
      if (
        el.closest('.aiScroll,.dialog') &&
        el.closest('.aiScroll,.dialog').scrollHeight > el.closest('.aiScroll,.dialog').clientHeight
      )
        continue
      if (r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2)
        result.push((el.id || el.className) + ' outside viewport')
    }
    const bar = document.getElementById('bar')
    if (bar.clientWidth && bar.scrollWidth > bar.clientWidth + 1) result.push('toolbar overflows')
    return result
  })
  if (issues.length) errors.push(name + ': ' + issues.join(', '))
}

async function desktop() {
  page = await open(1440, 900, false, 'en')
  report.device = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL2'
  })
  await shot('menu')
  await assertScreen('desktop menu')
  await click('#language')
  assert.equal(await page.locator('html').getAttribute('lang'), 'ru')
  await click('#language')
  await click('#play')
  await page.keyboard.down('KeyD')
  await page.keyboard.down('Space')
  const s = await page.evaluate(() => {
    window.demo.advance(0.08)
    return window.demo.sim.state
  })
  assert.ok(s.x > 0 && s.boost > 0)
  await page.keyboard.up('KeyD')
  await page.keyboard.up('Space')
  await page.keyboard.down('KeyR')
  await page.evaluate(() => window.demo.advance(0.075))
  assert.equal(await page.evaluate(() => window.demo.sim.state.clock), 0)
  await page.keyboard.up('KeyR')
  await click('#code')
  await page.locator('#source').fill('bad code')
  await click('#run')
  assert.ok(await page.locator('#result').evaluate(n => n.classList.contains('fail')))
  await page.locator('#snippet').selectOption('comet')
  await click('#run')
  assert.ok(await page.locator('#result').evaluate(n => n.classList.contains('ok')))
  await click('#undo')
  await click('[data-tab="examples"]')
  const snippets = await page
    .locator('#snippet option')
    .evaluateAll(nodes => nodes.map(n => n.value))
  report.snippets = []
  for (const name of snippets) {
    await page.locator('#snippet').selectOption(name)
    await click('#run')
    await page.waitForFunction(() => !document.getElementById('run').disabled)
    const result = await page.locator('#result').innerText()
    assert.ok(
      !(await page.locator('#result').evaluate(n => n.classList.contains('fail'))),
      name + ': ' + result,
    )
    report.snippets.push([name, result.split(' · ')[0]])
  }
  await page.locator('#source').fill('pub fn main() { while true {} }')
  await click('#run')
  await page.waitForFunction(() => !document.getElementById('run').disabled)
  assert.ok((await page.locator('#result').innerText()).includes('time limit'))
  await click('[data-tab="bench"]')
  await click('#measure')
  await page.waitForFunction(() => !document.getElementById('measure').disabled)
  assert.equal(await page.locator('.chartRow:not(.before)').count(), 12)
  await shot('bench')
  await click('#closeLab')
  await click('#pause')
  await click('#openTune')
  await page.locator('#density').selectOption('1048576')
  await page.locator('#telemetry').check()
  await click('#applySettings')
  await click('#resume')
  const count = await page.evaluate(() => {
    window.demo.advance(0.06)
    return window.demo.sim.motes.arrays['spark.z'].length
  })
  assert.equal(count, 1048576)
  await click('#pause')
  await click('#photo')
  await page.mouse.move(600, 490)
  await page.mouse.down()
  await page.mouse.move(370, 420)
  await page.mouse.up()
  await page.evaluate(() => window.demo.draw())
  await shot('photo')
  if (has('cover')) {
    mkdirSync('web/static/assets', { recursive: true })
    await page.screenshot({ path: 'web/static/assets/play.jpg', type: 'jpeg', quality: 90 })
  }
  await click('#leavePhoto')
  await click('#menu')
  await click('#settings')
  await page.locator('#density').selectOption('65536')
  await page.locator('#telemetry').uncheck()
  await click('#applySettings')
  await click('#ai')
  await click('#teach')
  await page.waitForFunction(() => !document.getElementById('teach').disabled)
  report.training = await page.locator('#training').innerText()
  assert.ok(await page.locator('#deploy').isEnabled(), report.training)
  await shot('ai')
  const download = page.waitForEvent('download')
  await click('#modelSave')
  const file = await download
  assert.ok((await file.suggestedFilename()).endsWith('.vyn'))
  const exportPath = await file.path()
  await page.locator('#modelFile').setInputFiles(exportPath)
  await page.waitForFunction(() =>
    document.getElementById('training').textContent.includes('Loaded'),
  )
  await click('#deploy')
  report.race = await page.evaluate(() => {
    const d = window.demo
    for (let i = 0; i < 34; i++) d.advance(0.1)
    return { hits: d.sim.state.hits, course: d.sim.course, clock: d.sim.state.clock }
  })
  assert.equal(report.race.course, 101)
  assert.equal(report.race.hits, 1)
  await shot('flight')
  await assertScreen('desktop flight')
  report.play = await page.evaluate(() => {
    const d = window.demo
    for (let i = 0; i < 900 && d.mode === 'play'; i++) d.advance(0.1)
    const { hits, clock, score, outcome, clean } = d.sim.state
    return { hits, clock, score, outcome, clean }
  })
  assert.equal(report.play.outcome, 1)
  await shot('finish')
  await click('#replay')
  const replay = await page.evaluate(() => {
    const d = window.demo
    for (let i = 0; i < 900 && !d.sim.state.outcome; i++) d.sim.advance(0.08, {})
    const { hits, clock, score, outcome, clean } = d.sim.state
    return { hits, clock, score, outcome, clean }
  })
  assert.deepEqual(replay, report.play)
  await page.close()
}
async function mobile(w, h) {
  page = await open(w, h, true, 'ru')
  await shot('menu' + w)
  await assertScreen('menu' + w)
  await click('#ai')
  await click('#teach')
  await page.waitForFunction(() => !document.getElementById('teach').disabled)
  assert.ok(await page.locator('#deploy').isEnabled())
  await shot('ai' + w)
  await assertScreen('ai' + w)
  await click('[data-tab="profile"]')
  await shot('lab' + w)
  await assertScreen('lab' + w)
  await click('#closeLab')
  await click('#play')
  await page.mouse.move(w * 0.3, h * 0.61)
  await page.mouse.down()
  await page.mouse.move(w * 0.3 + 40, h * 0.61 - 25)
  const pos = await page.evaluate(() => {
    window.demo.advance(0.067)
    return [window.demo.sim.state.x, window.demo.sim.state.y]
  })
  await page.mouse.up()
  assert.ok(pos[0] > 0 && pos[1] > 33, 'drag control')
  await page.evaluate(() => {
    for (let i = 0; i < 6; i++) window.demo.advance(0.1)
  })
  await shot('hud' + w)
  await assertScreen('hud' + w)
  await click('#pause')
  await shot('pause' + w)
  await click('#menu')
  await page.close()
}
try {
  if (!has('mobile')) await desktop()
  if (!has('desktop')) {
    await mobile(390, 844)
    await mobile(844, 390)
    if (has('more')) {
      await mobile(320, 568)
      await mobile(768, 1024)
    }
  }
  report.errors = errors
  console.log(JSON.stringify(report, null, 2))
  assert.deepEqual(errors, [])
  writeFileSync('.tmp/smoke/' + tag + '.json', JSON.stringify(report, null, 2) + '\n')
} catch (e) {
  if (page && !page.isClosed()) {
    console.log(
      await page
        .locator('body')
        .innerText()
        .catch(() => ''),
    )
    await shot('failure').catch(() => {})
  }
  throw e
} finally {
  await browser.close()
}
