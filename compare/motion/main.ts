const x = new Float32Array(65_536)
const vx = new Float32Array(65_536)

for (let i = 0; i < x.length; i++) {
  vx[i] = 8
  x[i] += vx[i] * 0.25
}
export const count = x.length
export const speed = vx[65_535]
export const result = x[65_535]
console.log(result)
