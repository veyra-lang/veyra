const width = 12
const cells = 96
const goal = cells - 1
export const walls = new Uint8Array(cells)
export const distance = new Int32Array(cells).fill(-1)
export const path = new Int32Array(cells)
const previous = new Int32Array(cells)
for (let cell = 0; cell < cells; cell++) {
  const x = cell % width
  const y = Math.floor(cell / width)
  walls[cell] = Number((x === 3 && y < 6) || (x === 7 && y > 1))
}

// Visit every open cell in order of distance from the start.
const queue = [0]
distance[0] = 0
for (let head = 0; head < queue.length; head++) {
  const here = queue[head]
  const x = here % width
  function visit(next: number) {
    if (walls[next] || distance[next] >= 0) return
    distance[next] = distance[here] + 1
    previous[next] = here
    queue.push(next)
  }
  if (x + 1 < width) visit(here + 1)
  if (here + width < cells) visit(here + width)
  if (x > 0) visit(here - 1)
  if (here >= width) visit(here - width)
}

// Follow the first arrival at each cell back to the start.
let cursor = goal
while (distance[cursor] > 0) {
  path[distance[cursor]] = cursor
  cursor = previous[cursor]
}
path[0] = 0
export const result = distance[goal]
console.log(result)
