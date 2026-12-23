import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { mkdirSync, readFileSync as read } from 'node:fs'

const url = new URL('benchmarks/dom.html', process.argv[2] || 'http://127.0.0.1:42173/')
mkdirSync('.tmp/dom', { recursive: true })
for (const type of [chromium, webkit]) {
  const browser = await type.launch({ headless: true })
  const errors = []
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({
        viewport: { width, height: width > 500 ? 970 : 870 },
        isMobile: width < 500,
      })
      page.setDefaultTimeout(45000)
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', e => {
        if (e.type() === 'error') errors.push(e.text().slice(0, 200))
      })
      const requests = []
      page.on('request', r => requests.push(r.url()))
      await page.goto(url.href)
      const name = type.name() + '-' + width
      const shot = id => page.screenshot({ path: '.tmp/dom/' + name + '-' + id + '.png' })
      const panel = page.locator('.domtable:visible')
      const options = page.locator('#dom-controls select')
      assert.equal(await panel.locator('.domrow').count(), 10)
      await shot('initial')
      for (const [key, cols] of [
        ['current', 4],
        ['release', 2],
        ['host', 3],
      ]) {
        await options.nth(3).selectOption(key)
        assert.equal(await panel.locator('.domstat:visible').count(), cols * 9)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        if (key === 'release') await shot('release')
      }
      assert.equal(
        requests.some(r => r.endsWith('dom-runner.js')),
        false,
      )
      await options.nth(3).selectOption('current')
      await options.nth(2).selectOption('moves')
      await panel.locator('[data-try="3"]').click()
      await page.locator('#local-save').waitFor()
      assert.equal(await page.locator('#local-output tr').count(), 7)
      assert.equal(
        await page.locator('#local-output tr').nth(1).locator('td').last().textContent(),
        '1',
      )
      assert.equal(
        await page.locator('#local-output tr').nth(3).locator('td').last().textContent(),
        '1,199',
      )
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await shot('local')
      assert.equal(requests.filter(r => r.endsWith('dom-runner.js')).length, 1)
      if (width === 1440) {
        const [file] = await Promise.all([page.waitForEvent('download'), page.click('#local-save')])
        const json = JSON.parse(read(await file.path()))
        assert.equal(json.n, 1200)
        assert.equal(json.results[0].versions.Rows.ms.length, 6)
        assert.equal(json.results[0].versions.Previous.moves, 1)
        await page.selectOption('#live-task', '6')
        await page.click('#local-run')
        await page.click('#local-stop')
        await page.waitForFunction(() =>
          document.getElementById('local-status').textContent.includes('cancelled'),
        )
        await page.selectOption('#live-size', '120')
        await page.selectOption('#live-task', '8')
        await page.click('#local-run')
        await page.locator('#local-save').waitFor()
        assert.match(
          await page.locator('#local-output caption').textContent(),
          /Replace 10%.*120 rows/,
        )
        assert.equal(requests.filter(r => r.endsWith('dom-runner.js')).length, 1)
      }
      await page.close()
      console.log(name, 'attached DOM, chart and in-browser samples verified')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
