export const height = [1, 5, 1, 2, 0, 3, 7, 6, 2, 4, 0, 2, 5, 1, 2, 0]
export const level = new Array<number>(height.length)

// First record the highest ridge seen from the left.
let left = 0
for (let i = 0; i < height.length; i++) {
  left = Math.max(left, height[i])
  level[i] = left
}

// The lower of the two ridges sets the water line.
let right = 0
let water = 0
for (let i = height.length - 1; i >= 0; i--) {
  right = Math.max(right, height[i])
  level[i] = Math.min(level[i], right)
  water += level[i] - height[i]
}
export const result = water
console.log(result)
