import { chromium, webkit } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { statSync } from 'node:fs'
import assert from 'node:assert/strict'
import { motion, cuts } from '../brand/motion.mjs'
import { program } from './brand.mjs'
const engine = motion(program)
const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1380, height: 910 },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', msg => errors.push(msg.message))
  await page.goto(pathToFileURL(resolve('docs/mark/index.html')).href)
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.locator('#loop').isChecked(), false)
  await page.screenshot({ path: '.tmp/mark.png' })
  for (let i = 0; i < 10; i++) {
    const [label, duration] = cuts[i]
    for (let frame = 0; frame < 100; frame++)
      assert.doesNotMatch(engine.frame(i, frame / 100), /NaN|Infinity|undefined/)
    await page.locator('[data-cut="' + i + '"]').click()
    await page.waitForFunction(() => +document.getElementById('track').value === 1000)
    assert.match(await page.locator('#name').innerText(), new RegExp(label))
    assert.ok(
      statSync('docs/mark/' + (await page.locator('#film').getAttribute('href'))).size > 5000,
    )
    assert.ok(
      statSync('docs/mark/' + (await page.locator('#vector').getAttribute('href'))).size > 5000,
    )
    for (const surface of ['light', 'dark', 'title']) {
      await page.selectOption('#surface', surface)
      const name = label.toLowerCase() + (surface === 'title' ? '' : '-' + surface) + '.svg'
      assert.equal(await page.locator('#vector').getAttribute('href'), name)
      assert.equal(await page.locator('#film').isVisible(), surface === 'title')
      assert.ok(statSync('docs/mark/' + name).size > 5000)
    }
    console.log(label, duration)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('#track').evaluate(e => {
    e.value = 413
    e.dispatchEvent(new Event('input'))
  })
  await page.screenshot({ path: '.tmp/mark-mobile.png' })
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 390)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(pathToFileURL(resolve('docs/mark/impact.svg')).href)
  await page.waitForTimeout(140)
  assert.ok(
    await page.evaluate(() =>
      Array.from(document.querySelectorAll('[class$="-step"]')).some(
        n => getComputedStyle(n).visibility === 'visible',
      ),
    ),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
