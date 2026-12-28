export const image = new Uint8Array(256 * 144)
for (let y = 0; y < 144; y++) {
  for (let x = 0; x < 256; x++) {
    let a = (x - 128) / 80
    let b = (y - 72) / 80
    let n = 0
    while (n < 64 && a * a + b * b < 4) {
      const next = a * a - b * b - 0.8
      b = 2 * a * b + 0.156
      a = next
      n++
    }
    image[y * 256 + x] = n
  }
}
export const result = image.filter(n => n === 64).length
console.log(result)
