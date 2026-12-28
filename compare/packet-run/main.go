package main

import (
	"encoding/binary"
	"fmt"
)

func readCommand(b []byte) int32 {
	le := binary.LittleEndian
	if len(b) != 20 || string(b[:2]) != "VY" || b[2] != 1 || b[3] != 42 {
		return -1
	}
	if int(le.Uint16(b[4:])) != len(b) {
		return -1
	}
	if int32(le.Uint32(b[10:])) != 12 || int32(le.Uint32(b[14:])) != -5 {
		return -1
	}
	if b[18] != 1 || b[19] != 3 {
		return -1
	}
	return int32(le.Uint32(b[6:]))
}

func main() {
	b := make([]byte, 20)
	copy(b, "VY")
	b[2], b[3] = 1, 42
	le := binary.LittleEndian
	le.PutUint16(b[4:], uint16(len(b)))
	for i, v := range []int32{513, 12, -5} {
		le.PutUint32(b[6+4*i:], uint32(v))
	}
	b[18], b[19] = 1, 3
	fmt.Println(readCommand(b))
}
