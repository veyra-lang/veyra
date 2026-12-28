package main

import "fmt"

func hit(damage, armour int, critical bool) int {
	value := max(0, damage-armour)
	if critical {
		return 2 * value
	}
	return value
}
func main() { fmt.Println(hit(14, 7, true)) }
