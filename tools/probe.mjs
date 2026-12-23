import { chromium, webkit } from 'playwright-core'
for (const [kind, browser, args] of [
  ['chrome', chromium, []],
  ['safari', webkit, []],
]) {
  let app
  try {
    app = await browser.launch({ headless: true, args, timeout: 12000 })
    const page = await app.newPage()
    console.log(
      kind,
      app.version(),
      await page.evaluate(() => {
        const gl = document.createElement('canvas').getContext('webgl2')
        const ext = gl?.getExtension('WEBGL_debug_renderer_info')
        return {
          wasm: typeof WebAssembly,
          gpu: !!gl,
          render: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        }
      }),
    )
  } catch (e) {
    console.error(kind, String(e).slice(0, 900))
  } finally {
    await app?.close()
  }
}
