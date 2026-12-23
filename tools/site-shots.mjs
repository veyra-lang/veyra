import { chromium, webkit } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
const root = pathToFileURL(resolve('docs')).href + '/'
const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch({
  headless: true,
})
const argv = process.argv.slice(2).filter(s => !s.startsWith('--'))
mkdirSync('.tmp/site', { recursive: true })
try {
  for (const [w, h] of [
    [1440, 960],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width: w, height: h },
      isMobile: w < 700,
      hasTouch: w < 700,
      reducedMotion: 'reduce',
    })
    p.on('pageerror', msg => console.error('page', msg.message))
    for (const id of argv.length ? argv : ['index']) {
      const [path, hash] = id.split('#')
      const url = root + (path.includes('/') ? path : 'index') + '.html' + (hash ? '#' + hash : '')
      await p.goto(url)
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(300)
      const name = id.replaceAll('/', '-').replaceAll('#', '-')
      await p.screenshot({ path: '.tmp/site/' + name + (w < 700 ? '-small' : '') + '.png' })
      console.log(w, name, await p.evaluate(() => [document.body.scrollWidth, document.title]))
      if (id === 'index' && w === 1440 && process.argv.includes('--covers')) {
        console.log(
          await p.evaluate(() =>
            Array.from(document.querySelectorAll('.island>*'), el => [
              el.id,
              getComputedStyle(el).display,
              el.hidden,
              el.width,
              el.height,
              el.getContext?.('2d')?.isContextLost(),
              el.toDataURL?.().length,
            ]),
          ),
        )
        await p.locator('.island').screenshot({ path: 'web/static/assets/island.png' })
        await p.locator('.hero').screenshot({ path: 'web/static/assets/share.png' })
      }
    }
    await p.close()
  }
} finally {
  await browser.close()
}
