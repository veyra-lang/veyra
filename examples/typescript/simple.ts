export type Mass = number
export function energy(speed: number, mass: Mass): number {
  return (mass * speed * speed) / 2
}
export const joules: number = energy(4, 3)
