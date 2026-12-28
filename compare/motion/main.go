package main

import "fmt"

func main() {
	x, vx := make([]float32, 65536), make([]float32, 65536)
	for i := range x {
		vx[i] = 8
		x[i] += vx[i] * 0.25
	}
	fmt.Println(x[65535])
}
