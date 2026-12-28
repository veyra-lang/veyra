// Two inputs, four hidden units, one output.
const w = Array.from({ length: 12 }, (_, i) => (((i * 7 + 3) % 17) - 8) / 8)
const b = [0, 0, 0, 0, 0]
const h = [0, 0, 0, 0]
export const odds: number[] = []

function predict(x: number, y: number) {
  let z = b[4]
  for (let j = 0; j < 4; j++) {
    h[j] = Math.tanh(w[2 * j] * x + w[2 * j + 1] * y + b[j])
    z += w[8 + j] * h[j]
  }
  return 1 / (1 + Math.exp(-z))
}

function train(x: number, y: number) {
  const p = predict(x, y)
  const d = 0.25 * 2 * (p - (x ^ y)) * p * (1 - p)
  for (let j = 0; j < 4; j++) {
    const delta = d * w[8 + j] * (1 - h[j] * h[j])
    w[2 * j] -= delta * x
    w[2 * j + 1] -= delta * y
    b[j] -= delta
    w[8 + j] -= d * h[j]
  }
  b[4] -= d
}

for (let epoch = 0; epoch <= 800; epoch++) {
  if (epoch % 8 === 0) for (let i = 0; i < 4; i++) odds.push(predict(i & 1, i >> 1))
  if (epoch < 800) for (let i = 0; i < 4; i++) train(i & 1, i >> 1)
}
export const result = odds.slice(-4).filter((p, i) => p >= 0.5 === (i === 1 || i === 2)).length
console.log(result)
