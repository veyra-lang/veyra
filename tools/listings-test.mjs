import { chromium, webkit } from 'playwright-core'
import { readFileSync as read, mkdirSync } from 'node:fs'
import { catalog } from '../gallery/catalog.mjs'
import assert from 'node:assert/strict'
import { displaySource } from './style.mjs'

const args = process.argv.slice(2)
const root = args.find(s => s.startsWith('http')) || 'http://127.0.0.1:4173/'
const engine = args.includes('--webkit') ? webkit : chromium
const browser = await engine.launch({
  headless: true,
  ...(engine === chromium && process.platform === 'darwin'
    ? { channel: 'chromium', args: ['--use-angle=metal'] }
    : null),
})
const errors = []
mkdirSync('.tmp/code', { recursive: true })
try {
  const entries = catalog.slice(1).filter(t => t.id === 'islands' || args.includes('--all'))
  for (const entry of entries) {
    const id = entry.id
    const p = await browser.newPage({ viewport: { width: 1370, height: 922 } })
    p.setDefaultTimeout(11000)
    p.on('pageerror', msg => errors.push([id, msg.message]))
    const expected = read('gallery/' + id + '/sim.vey', 'utf8')
    assert.equal(displaySource(expected, id), expected)
    const goto = root + entry.url + 'index.html?capture=1&lang=ru'
    await p.goto(goto + (id === 'islands' ? '#fn-station' : ''))
    await p.waitForFunction(() => window.sample)
    if (id !== 'islands') await p.click('#code')
    await p.locator('#program').waitFor()
    await p.evaluate(() => document.fonts.ready)
    assert.equal(await p.locator('#program').textContent(), expected, id)
    if (id === 'islands') {
      assert.equal(await p.locator('#source-jump').inputValue(), 'station')
      assert.equal(
        await p.locator('.src-line.here').textContent(),
        'fn station(i: int, x: int, z: int) {',
      )
    }
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#saveSource')])
    assert.equal(read(await download.path(), 'utf8'), expected)
    for (const [w, h] of id === 'islands'
      ? [
          [1370, 922],
          [390, 844],
          [320, 568],
        ]
      : [
          [1370, 922],
          [390, 844],
        ]) {
      await p.setViewportSize({ width: w, height: h })
      await p.waitForTimeout(70)
      if (id === 'islands') {
        for (const target of ['station', 'bounds', 'addDevice']) {
          await p.locator('#source-jump').selectOption(target)
          await p.waitForTimeout(50)
          await p.screenshot({
            path: '.tmp/code/' + engine.name() + '-' + target + '-' + w + '.png',
          })
        }
      }
      const result = await p.evaluate(() => {
        const test = id => document.getElementById(id)
        const viewer = test('program'),
          drawer = test('drawer')
        return [
          viewer.scrollWidth - viewer.clientWidth,
          drawer.scrollWidth - drawer.clientWidth,
          test('source-tools').scrollWidth - test('source-tools').clientWidth,
          drawer.getBoundingClientRect().right - innerWidth,
        ]
      })
      if (result.some(k => k > 1)) errors.push([id, w, 'overflow', result])
      await p.click('#wrap-source')
      assert.equal(await p.locator('#wrap-source').getAttribute('aria-pressed'), 'false')
      await p.click('#wrap-source')
    }
    await p.click('#dismiss')
    await p.click('#study')
    assert.ok(await p.locator('#source-tools').isHidden())
    await p.click('#dismiss')
    await p.close()
    console.log(id, expected.split('\n').length - 1, 'lines · screen and download match')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
