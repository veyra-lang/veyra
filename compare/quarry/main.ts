export const blocks = new Uint8Array(15 * 10 * 11)
const at = (x: number, y: number, z: number) => x + 15 * (z + y * 11)

for (let x = 0; x < 15; x++) {
  for (let z = 0; z < 11; z++) {
    const hill = 38 - (x - 7) ** 2 - 2 * (z - 5) ** 2
    if (hill <= 0) continue
    const h = 2 + Math.floor(hill / 7)
    for (let y = 0; y <= h; y++) {
      if (y < 4 && x >= 5 && x < 10) continue
      if (y === 4 && x >= 6 && x < 9) continue
      blocks[at(x, y, z)] = y === h ? 2 : 1
    }
  }
}
blocks[at(4, 2, 8)] = 3

function solid(x: number, y: number, z: number) {
  if (x < 0 || x >= 15 || y < 0 || y >= 10 || z < 0 || z >= 11) return 0
  return Number(blocks[at(x, y, z)] !== 0)
}
let faces = 0
for (let y = 0; y < 10; y++)
  for (let z = 0; z < 11; z++)
    for (let x = 0; x < 15; x++) {
      if (!solid(x, y, z)) continue
      faces +=
        6 -
        solid(x - 1, y, z) -
        solid(x + 1, y, z) -
        solid(x, y - 1, z) -
        solid(x, y + 1, z) -
        solid(x, y, z - 1) -
        solid(x, y, z + 1)
    }
export const result = faces
console.log(result)
