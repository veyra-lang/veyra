package main

import "fmt"
import "math/big"

func main() {
	var even, blocked big.Int
	for i := 0; i < 1024; i++ {
		if i%2 == 0 {
			even.SetBit(&even, i, 1)
		}
		if i%3 == 0 {
			blocked.SetBit(&blocked, i, 1)
		}
	}
	bits := even.AndNot(&even, &blocked).Text(2)
	n := 0
	for _, b := range bits {
		if b == '1' {
			n++
		}
	}
	fmt.Println(n)
}
