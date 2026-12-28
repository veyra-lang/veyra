package main

import (
	"fmt"
	"math"
)

func main() {
	var w [12]float64
	var h [4]float64
	var b [5]float64
	var odds [101][4]float64
	for i := range w {
		w[i] = float64((i*7+3)%17-8) / 8
	}
	predict := func(x, y int) float64 {
		z := b[4]
		for j := range h {
			h[j] = math.Tanh(w[2*j]*float64(x) + w[2*j+1]*float64(y) + b[j])
			z += w[8+j] * h[j]
		}
		return 1 / (1 + math.Exp(-z))
	}
	for epoch := 0; epoch <= 800; epoch++ {
		if epoch%8 == 0 {
			for i := 0; i < 4; i++ {
				odds[epoch/8][i] = predict(i&1, i>>1)
			}
		}
		if epoch == 800 {
			break
		}
		for i := 0; i < 4; i++ {
			x, y := i&1, i>>1
			p := predict(x, y)
			d := 0.25 * 2 * (p - float64(x^y)) * p * (1 - p)
			for j := range h {
				delta := d * w[8+j] * (1 - h[j]*h[j])
				w[2*j] -= delta * float64(x)
				w[2*j+1] -= delta * float64(y)
				b[j] -= delta
				w[8+j] -= d * h[j]
			}
			b[4] -= d
		}
	}
	correct := 0
	for i, p := range odds[100] {
		if (p >= 0.5) == (i == 1 || i == 2) {
			correct++
		}
	}
	fmt.Println(correct)
}
