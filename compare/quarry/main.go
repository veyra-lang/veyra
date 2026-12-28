package main

import "fmt"

func main() {
	type point [3]int
	stone := map[point]bool{}
	for x := 0; x < 15; x++ {
		for z := 0; z < 11; z++ {
			dx, dz := x-7, z-5
			hill := 38 - dx*dx - 2*dz*dz
			if hill <= 0 {
				continue
			}
			for y := 0; y <= 2+hill/7; y++ {
				if y < 4 && x >= 5 && x < 10 || y == 4 && x >= 6 && x < 9 {
					continue
				}
				stone[point{x, y, z}] = true
			}
		}
	}
	stone[point{4, 2, 8}] = true
	faces := 0
	for p := range stone {
		for axis := range p {
			for _, dir := range []int{-1, 1} {
				q := p
				q[axis] += dir
				if !stone[q] {
					faces++
				}
			}
		}
	}
	fmt.Println(faces)
}
