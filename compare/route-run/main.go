package main

import "fmt"

func main() {
	const width, cells = 12, 96
	const goal = cells - 1
	var walls [cells]bool
	var distance, previous, path [cells]int
	for cell := range walls {
		x, y := cell%width, cell/width
		walls[cell] = (x == 3 && y < 6) || (x == 7 && y > 1)
		distance[cell] = -1
	}

	// Visit every open cell in order of distance from the start.
	queue := []int{0}
	distance[0] = 0
	for head := 0; head < len(queue); head++ {
		here := queue[head]
		x := here % width
		visit := func(next int) {
			if walls[next] || distance[next] >= 0 {
				return
			}
			distance[next] = distance[here] + 1
			previous[next] = here
			queue = append(queue, next)
		}
		if x+1 < width {
			visit(here + 1)
		}
		if here+width < cells {
			visit(here + width)
		}
		if x > 0 {
			visit(here - 1)
		}
		if here >= width {
			visit(here - width)
		}
	}

	// Follow the first arrival at each cell back to the start.
	for cursor := goal; distance[cursor] > 0; cursor = previous[cursor] {
		path[distance[cursor]] = cursor
	}
	path[0] = 0
	fmt.Println(distance[goal])
}
