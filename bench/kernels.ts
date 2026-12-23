export function kernels() {
  const N = 1 << 20,
    B = 1 << 18,
    W = 512
  const flags = new Uint8Array(N * 5),
    bits = new Uint32Array((5 * N) / 32)
  const body = new Float32Array(4 * B)
  const cost = new Int32Array(W * W),
    row = new Int32Array(W)
  const f = Math.fround
  return {
    flags,
    bits,
    body,
    cost,
    row,
    scan() {
      for (let i = 0; i < N; i++)
        flags[4 * N + i] = flags[i] & (flags[N + i] | flags[2 * N + i]) & ~flags[3 * N + i]
    },
    packed() {
      const m = N / 32
      for (let i = 0; i < m; i++)
        bits[4 * m + i] = bits[i] & (bits[m + i] | bits[2 * m + i]) & ~bits[3 * m + i]
    },
    move_bodies(cx: number, cy: number, dt: number, spring: number) {
      for (let i = 0; i < B; i++) {
        const vx = f(body[2 * B + i] + f(f(cx - body[i]) * spring))
        const vy = f(body[3 * B + i] + f(f(cy - body[B + i]) * spring))
        body[2 * B + i] = vx
        body[3 * B + i] = vy
        body[i] = f(body[i] + f(vx * dt))
        body[B + i] = f(body[B + i] + f(vy * dt))
      }
    },
    route() {
      row[0] = cost[0]
      for (let x = 1; x < W; x++) row[x] = row[x - 1] + cost[x]
      for (let y = 1; y < W; y++) {
        row[0] += cost[y * W]
        for (let x = 1; x < W; x++) row[x] = Math.min(row[x], row[x - 1]) + cost[y * W + x]
      }
      return row[W - 1]
    },
  }
}
