package main

import "fmt"

func main() {
	height := []int{1, 5, 1, 2, 0, 3, 7, 6, 2, 4, 0, 2, 5, 1, 2, 0}
	level := make([]int, len(height))
	left := 0
	for i, h := range height {
		left = max(left, h)
		level[i] = left
	}

	// Water drains over the lower of the two enclosing ridges.
	right, water := 0, 0
	for i := len(height) - 1; i >= 0; i-- {
		right = max(right, height[i])
		level[i] = min(level[i], right)
		water += level[i] - height[i]
	}
	fmt.Println(water)
}
