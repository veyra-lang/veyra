import { surface } from './paint.mjs'
export const pictureTypes = 'image/png,image/jpeg,image/webp'
export async function picture(src, w, h) {
  let image
  if (typeof src === 'string') {
    image = new Image()
    image.src = src
    await image.decode()
  } else {
    if (src.size > 20 * 1024 * 1024 || !pictureTypes.split(',').includes(src.type))
      throw Error('Use a JPG, WebP or PNG up to 20 MiB.')
    image = await createImageBitmap(src)
  }
  try {
    if (!image.width || !image.height || image.width * image.height > 36000000)
      throw Error('Source exceeds 36 megapixels.')
    const ratio = Math.max(w / image.width, h / image.height)
    const p = surface(w, h)
    p.fillStyle = 'white'
    p.fillRect(0, 0, w, h)
    p.imageSmoothingQuality = 'high'
    p.drawImage(
      image,
      (w - image.width * ratio) / 2,
      (h - image.height * ratio) / 2,
      ratio * image.width,
      ratio * image.height,
    )
    return p
  } finally {
    image.close?.()
  }
}
