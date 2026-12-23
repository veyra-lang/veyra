export function prefix(xs: number[]): number {
    let sum = 0
    for (let i: number = 0; i < xs.length; ++i) {
        sum += xs[i]
        xs[i] = sum
    }
    return sum
}
export const total = prefix([1, 3, 5, 7])
