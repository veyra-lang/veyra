const even = new Set<number>()
const blocked = new Set<number>()
for (let i = 0; i < 1024; i++) {
  if (i % 2 === 0) even.add(i)
  if (i % 3 === 0) blocked.add(i)
}
export const evens = [...even]
export const exclusions = [...blocked]
export const allowed = evens.filter(i => !blocked.has(i))
export const result = allowed.length
console.log(result)
