package main

import "unsafe"

const N = 1 << 20
const B = 1 << 18
const W = 512

var flags [5][N]byte
var bits [5][N / 64]uint64
var body [4][B]float32
var cost [W][W]int32
var row [W]int32

//go:wasmexport ptr
func ptr(which int32) uint32 {
	var p unsafe.Pointer
	switch which {
	case 0:
		p = unsafe.Pointer(&flags)
	case 1:
		p = unsafe.Pointer(&bits)
	case 2:
		p = unsafe.Pointer(&body)
	case 3:
		p = unsafe.Pointer(&cost)
	default:
		p = unsafe.Pointer(&row)
	}
	return uint32(uintptr(p))
}

//go:wasmexport scan
func scan() {
	a, b, c, d, out := &flags[0], &flags[1], &flags[2], &flags[3], &flags[4]
	for i := range out {
		out[i] = a[i] & (b[i] | c[i]) &^ d[i]
	}
}

//go:wasmexport packed
func packed() {
	a, b, c, d, out := &bits[0], &bits[1], &bits[2], &bits[3], &bits[4]
	for i := range out {
		out[i] = a[i] & (b[i] | c[i]) &^ d[i]
	}
}

//go:wasmexport move_bodies
func move(cx, cy, dt, spring float32) {
	x, y, vx, vy := &body[0], &body[1], &body[2], &body[3]
	for i := range x {
		vx[i] += float32((cx - x[i]) * spring)
		vy[i] += float32((cy - y[i]) * spring)
		x[i] += float32(vx[i] * dt)
		y[i] += float32(vy[i] * dt)
	}
}

//go:wasmexport route
func route() int32 {
	row[0] = cost[0][0]
	for x := 1; x < W; x++ {
		row[x] = row[x-1] + cost[0][x]
	}
	for y := 1; y < W; y++ {
		row[0] += cost[y][0]
		for x := 1; x < W; x++ {
			row[x] = min(row[x], row[x-1]) + cost[y][x]
		}
	}
	return row[W-1]
}

func main() {}
