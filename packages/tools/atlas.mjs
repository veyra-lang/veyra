import variants from './gen/atlas.mjs'
import { engine, integer } from './runtime.mjs'
export function packSprites(sizes, { width = 1024, padding = 1 } = {}) {
  integer(width, 1, 8192, 'Width')
  integer(padding, 0, 4095, 'Padding')
  const n = integer(sizes.length, 0, 4096, 'Sprites')
  const order = Array.from(sizes, ({ width: w, height: h }, index) => ({
    width: integer(w, 1, width - 2 * padding, 'Sprite width'),
    height: integer(h, 1, 8192, 'Sprite height'),
    index,
  })).sort((a, b) => b.height - a.height || b.width - a.width || a.index - b.index)
  const { a, e, bytes } = engine(variants, n)
  order.forEach((s, i) => {
    a['sprite.w'][i] = s.width
    a['sprite.h'][i] = s.height
  })
  e.pack(n, width, padding)
  const sprites = new Array(n)
  let pixels = 0
  order.forEach((o, i) => {
    const { index, width, height } = o
    sprites[index] = { x: a['sprite.x'][i], y: a['sprite.y'][i], width, height }
    pixels += width * height
  })
  const height = e.height.value
  return { bytes, width, height, sprites, occupancy: height ? pixels / (width * height) : 0 }
}
