export const path: [number, number][] = []
let x = 120,
  y = 0
let vx = 0,
  vy = 1.6
let nearest = x
for (let i = 0; i <= 480; i++) {
  path.push([x, y])
  const r = Math.sqrt(x * x + y * y)
  nearest = Math.min(nearest, r)
  if (i === 125) vy += 0.9
  const g = 400 / (r * r * r)
  vx -= g * x
  vy -= g * y
  x += vx
  y += vy
}
export const result = Math.round(nearest)
console.log(result)
