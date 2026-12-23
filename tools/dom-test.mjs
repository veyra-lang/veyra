import { chromium, webkit, firefox } from 'playwright-core'
import { bundle } from './build.mjs'
import assert from 'node:assert/strict'
const script = await bundle('tools/lib/dom-fixture.mjs')
for (const engine of [chromium, webkit, firefox]) {
  const browser = await engine.launch({ headless: true })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setContent('<!doctype html><meta charset="utf-8"><body></body>')
    await page.addScriptTag({ content: script })
    const report = await page.evaluate(() => window.checkDOM())
    assert.deepEqual(errors, [])
    console.log(engine.name(), report)
  } finally {
    await browser.close()
  }
}
