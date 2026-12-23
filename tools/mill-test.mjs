import { chromium, webkit } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const root = process.argv[2] || 'http://127.0.0.1:42173/'
mkdirSync('.tmp/mill', { recursive: true })
for (const type of [chromium, webkit]) {
  const browser = await type.launch({ headless: true })
  try {
    for (const width of [1440, 390, 320]) {
      const mobile = width < 600,
        tag = type.name() + '-' + width
      const page = await browser.newPage({
        viewport: { width, height: mobile ? 840 : 945 },
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      })
      page.setDefaultTimeout(5800)
      const errors = []
      page.on('pageerror', e => errors.push(String(e)))
      const click = key =>
        mobile ? page.locator('#' + key).tap() : page.locator('#' + key).click()
      const set = async (id, value) =>
        page.locator('#' + id).evaluate((el, n) => {
          el.value = n
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }, value)
      const snap = name => page.screenshot({ path: '.tmp/mill/' + tag + '-' + name + '.png' })
      await page.goto(root)
      await page.evaluate(() => document.fonts.ready)
      await snap('home')
      await click('train-mill')
      await click('lesson-step')
      assert.match(await page.locator('#mill-error').textContent(), /^2 updates/)
      await click('lesson-all')
      await page.waitForFunction(() =>
        document.querySelector('#mill-error').textContent.startsWith('128 updates'),
      )
      assert.equal(await page.locator('#predicted').textContent(), '12.0 rpm')
      await snap('trained')
      await set('probe', '6')
      assert.equal(await page.locator('#predicted').textContent(), '8.0 rpm')
      await set('gentle', '20')
      assert.ok(await page.locator('#probe').isDisabled())
      await set('strong', '4')
      await click('lesson-all')
      await page.waitForFunction(() =>
        document.querySelector('#mill-error').textContent.startsWith('128 updates'),
      )
      assert.equal(await page.locator('#predicted').textContent(), '16.0 rpm')
      assert.match(
        await page.locator('#ask-mill').getAttribute('data-copy'),
        /main\(20, 4, 6\).*of 16\./,
      )
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      await click('open-mill')
      await page.waitForURL(/#mill\/20\/4\/6$/)
      assert.equal(await page.locator('#args').inputValue(), '20 4 6')
      await click('execute')
      await page.waitForFunction(() => !document.getElementById('execute').disabled)
      assert.match(await page.locator('#status').textContent(), /16(?:\.0*)?$/)
      await page.goto(root + '#teach')
      await click('lesson-all')
      await click('lesson-reset')
      assert.equal(await page.locator('#predicted').textContent(), 'Ready to train')
      await click('close-mill')
      assert.ok(await page.locator('#mill-intro').isVisible())
      assert.deepEqual(errors, [])
      await page.close()
      console.log(tag, 'two directions, model, restart, agent task and playground match')
    }
  } finally {
    await browser.close()
  }
}
