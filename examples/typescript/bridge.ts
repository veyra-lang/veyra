import stars from '../compute.vey'

// @veyra size=65536
export function drift(x: Float32Array, vx: Float32Array, dt: number): void {
    for (let i=0; i<x.length; i++) {
        x[i] += vx[i] * dt
    }
}

const x = new Float32Array(65536)
const v = new Float32Array(65536).fill(2)
drift(x,v,0.5)
stars.advance(0.5)
console.log(x[123],stars.$arrays['star.y'][2])
