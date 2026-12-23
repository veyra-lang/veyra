// Hash the actual inline programs *after* bundling, placeholder expansion
// and HTML escaping. Third-party scripts and string compilation stay disabled.
import { createHash } from 'node:crypto'

export function protect(markup) {
  const sources = new Set()
  for (const [, attrs, text] of markup.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/.test(attrs) || /\btype="text\/plain"/.test(attrs)) continue
    const sum = createHash('sha256').update(text.replace(/\r\n?/g, '\n')).digest('base64')
    sources.add("'sha256-" + sum + "'")
  }
  const policy = [
    "default-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'",
    "script-src 'self' 'wasm-unsafe-eval' " + [...sources].join(' '),
    "script-src-attr 'none'",
    "worker-src 'self' blob:",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob:",
    "media-src 'self' blob: data:",
    "connect-src 'self' blob: data:",
  ].join('; ')
  const marker = '<meta charset="utf-8">'
  if (!markup.includes(marker)) throw Error('Missing charset before the security policy')
  return markup.replace(
    marker,
    marker +
      '<meta http-equiv="Content-Security-Policy" content="' +
      policy +
      '"><meta name="referrer" content="no-referrer">',
  )
}
