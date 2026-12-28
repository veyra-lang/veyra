function hit(damage: number, armour = 0, critical = false) {
  const value = Math.max(0, damage - armour)
  return critical ? 2 * value : value
}
export const result = hit(14, 7, true)
console.log(result)
