package main

import (
	"fmt"
	"math"
)

func main() {
	x, y := 120.0, 0.0
	vx, vy := 0.0, 1.6
	nearest := x
	var path [481][2]float64
	for i := range path {
		path[i] = [2]float64{x, y}
		r := math.Sqrt(x*x + y*y)
		nearest = math.Min(nearest, r)
		if i == 125 {
			vy += .9
		}
		g := 400 / (r * r * r)
		vx -= g * x
		vy -= g * y
		x += vx
		y += vy
	}
	fmt.Println(math.Round(nearest))
}
