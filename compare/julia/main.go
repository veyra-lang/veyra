package main

import "fmt"

func main() {
	var image [144][256]uint8
	kept := 0
	for y := range image {
		for x := range image[y] {
			a, b := float64(x-128)/80, float64(y-72)/80
			var n uint8
			for n < 64 && a*a+b*b < 4 {
				a, b = a*a-b*b-.8, 2*a*b+.156
				n++
			}
			image[y][x] = n
			if n == 64 {
				kept++
			}
		}
	}
	fmt.Println(kept)
}
