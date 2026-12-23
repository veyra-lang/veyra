package main
import "math"
import "unsafe"

func absI(x int32) int32 {if x<0{return -x};return x}
func absD(x float64) float64 {return math.Abs(x)}
var a [4096]int32
var b [4096]int32
var r [4096]int32
var t [4096]int32
var x [4096]float64
var y [4096]float64
var z [4096]float64
var w [4096]float64
//go:wasmexport ptr
func ptr(i int32)uint32{switch i{
case 0:return uint32(uintptr(unsafe.Pointer(&a)))
case 1:return uint32(uintptr(unsafe.Pointer(&b)))
case 2:return uint32(uintptr(unsafe.Pointer(&r)))
case 3:return uint32(uintptr(unsafe.Pointer(&t)))
case 4:return uint32(uintptr(unsafe.Pointer(&x)))
case 5:return uint32(uintptr(unsafe.Pointer(&y)))
case 6:return uint32(uintptr(unsafe.Pointer(&z)))
case 7:return uint32(uintptr(unsafe.Pointer(&w)))
};return 0}
func main(){}

// Sum of observations
//go:wasmexport task0
func task0() int32 {
    var v_s int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += a[v_i]
    }
    return v_s
}

// Minimum and maximum span
//go:wasmexport task1
func task1() int32 {
    var v_lo int32
    var v_hi int32
    v_lo = 255
    v_hi = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_lo = min(v_lo, a[v_i])
        v_hi = max(v_hi, a[v_i])
    }
    return (v_hi - v_lo)
}

// Squared error
//go:wasmexport task2
func task2() int32 {
    var v_s int32
    var v_d int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_d = (a[v_i] - b[v_i])
        v_s += (v_d * v_d)
    }
    return v_s
}

// Mean absolute deviation
//go:wasmexport task3
func task3() int32 {
    var v_s int32
    var v_avg int32
    var v_m int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += a[v_i]
    }
    v_avg = (v_s / 4096)
    v_m = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_m += absI((a[v_i] - v_avg))
    }
    return v_m
}

// Most frequent byte
//go:wasmexport task4
func task4() int32 {
    var v_k int32
    for v_i := int32(0); v_i < 256; v_i++ {
        r[v_i] = 0
    }
    for v_i := int32(0); v_i < 4096; v_i++ {
        r[a[v_i]] += 1
    }
    v_k = 0
    for v_i := int32(1); v_i < 256; v_i++ {
        if (r[v_i] > r[v_k]) {
            v_k = v_i
        }
    }
    return v_k
}

// Online variance
//go:wasmexport task5
func task5() float64 {
    var v_mean float64
    var v_s float64
    var v_d float64
    v_mean = 0.0
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_d = (x[v_i] - v_mean)
        v_mean += (v_d / float64((v_i + 1)))
        v_s += (v_d * (x[v_i] - v_mean))
    }
    return (v_s / 4095.0)
}

// Covariance
//go:wasmexport task6
func task6() float64 {
    var v_mx float64
    var v_my float64
    var v_s float64
    v_mx = 0.0
    v_my = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_mx += x[v_i]
        v_my += y[v_i]
    }
    v_mx /= 4096.0
    v_my /= 4096.0
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += ((x[v_i] - v_mx) * (y[v_i] - v_my))
    }
    return (v_s / 4095.0)
}

// Weighted mean
//go:wasmexport task7
func task7() float64 {
    var v_v float64
    var v_mass float64
    v_v = 0.0
    v_mass = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_mass += y[v_i]
        v_v += (x[v_i] * y[v_i])
    }
    return (v_v / max(v_mass, 1e-06))
}

// Root mean square
//go:wasmexport task8
func task8() float64 {
    var v_power float64
    v_power = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_power += (x[v_i] * x[v_i])
    }
    return math.Sqrt((v_power / 4096.0))
}

// Pair collision count
//go:wasmexport task9
func task9() int32 {
    var v_s int32
    for v_i := int32(0); v_i < 256; v_i++ {
        r[v_i] = 0
    }
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += r[a[v_i]]
        r[a[v_i]] += 1
    }
    return v_s
}

// Population count by clearing low bits
//go:wasmexport task10
func task10() int32 {
    var v_count int32
    var v_v int32
    v_count = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = a[v_i]
        for (v_v != 0) {
            v_v = (v_v & (v_v - 1))
            v_count += 1
        }
    }
    return v_count
}

// Parity folding
//go:wasmexport task11
func task11() int32 {
    var v_s int32
    var v_v int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = a[v_i]
        v_v ^= (v_v >> 4)
        v_v ^= (v_v >> 2)
        v_v ^= (v_v >> 1)
        v_s += (v_v & 1)
    }
    return v_s
}

// Decode Gray coordinates
//go:wasmexport task12
func task12() int32 {
    var v_s int32
    var v_k int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_k = a[v_i]
        v_k ^= (v_k >> 1)
        v_k ^= (v_k >> 2)
        v_k ^= (v_k >> 4)
        v_s += v_k
    }
    return v_s
}

// Morton interleaving
//go:wasmexport task13
func task13() int32 {
    var v_s int32
    var v_u int32
    var v_v int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_u = a[v_i]
        v_v = b[v_i]
        v_u = ((v_u | (v_u << 4)) & 3855)
        v_v = ((v_v | (v_v << 4)) & 3855)
        v_u = ((v_u | (v_u << 2)) & 13107)
        v_v = ((v_v | (v_v << 2)) & 13107)
        v_u = ((v_u | (v_u << 1)) & 21845)
        v_v = ((v_v | (v_v << 1)) & 21845)
        v_s += (v_u | (v_v << 1))
    }
    return v_s
}

// Longest contiguous low-plane run
//go:wasmexport task14
func task14() int32 {
    var v_best int32
    var v_span int32
    v_best = 0
    v_span = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        if ((a[v_i] & 1) != 0) {
            v_span += 1
            v_best = max(v_span, v_best)
        } else {
            v_span = 0
        }
    }
    return v_best
}

// Pack eight threshold flags
//go:wasmexport task15
func task15() int32 {
    var v_s int32
    var v_k int32
    v_s = 0
    for v_j := int32(0); v_j < 512; v_j++ {
        v_k = 0
        for v_i := int32(0); v_i < 8; v_i++ {
            v_k |= ((a[((v_j * 8) + v_i)] >> 7) << v_i)
        }
        v_s += v_k
    }
    return v_s
}

// Reverse bits within octets
//go:wasmexport task16
func task16() int32 {
    var v_s int32
    var v_v int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = a[v_i]
        v_v = (((v_v & 85) << 1) | ((v_v >> 1) & 85))
        v_v = (((v_v & 51) << 2) | ((v_v >> 2) & 51))
        v_s += (((v_v & 15) << 4) | (v_v >> 4))
    }
    return v_s
}

// Hamming distance by nibble table
//go:wasmexport task17
func task17() int32 {
    var v_s int32
    var v_v int32
    r[0] = 0
    for v_k := int32(1); v_k < 16; v_k++ {
        r[v_k] = (r[(v_k >> 1)] + (v_k & 1))
    }
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = (a[v_i] ^ b[v_i])
        v_s += (r[(v_v & 15)] + r[(v_v >> 4)])
    }
    return v_s
}

// Unique values in paged bitsets
//go:wasmexport task18
func task18() int32 {
    var v_n int32
    var v_w int32
    var v_flag int32
    for v_k := int32(0); v_k < 16; v_k++ {
        r[v_k] = 0
    }
    v_n = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_w = (a[v_i] >> 4)
        v_flag = (1 << (a[v_i] & 15))
        if ((r[v_w] & v_flag) == 0) {
            v_n += 1
            r[v_w] |= v_flag
        }
    }
    return v_n
}

// Byte transition edges
//go:wasmexport task19
func task19() int32 {
    var v_s int32
    var v_v int32
    var v_k int32
    v_s = 0
    for v_j := int32(1); v_j < 4096; v_j++ {
        v_v = ((a[v_j] << 1) | (a[(v_j - 1)] >> 7))
        v_k = ((v_v ^ a[v_j]) & 255)
        v_k = (v_k - ((v_k >> 1) & 85))
        v_k = ((v_k & 51) + ((v_k >> 2) & 51))
        v_s += ((v_k + (v_k >> 4)) & 15)
    }
    return v_s
}

// Sort blocks by insertion
//go:wasmexport task20
func task20() int32 {
    var v_s int32
    var v_v int32
    var v_k int32
    v_s = 0
    for v_j := int32(0); v_j < 64; v_j++ {
        for v_i := int32(0); v_i < 64; v_i++ {
            v_v = a[((v_j * 64) + v_i)]
            v_k = v_i
            for ((v_k > 0) && (r[(v_k - 1)] > v_v)) {
                r[v_k] = r[(v_k - 1)]
                v_k -= 1
            }
            r[v_k] = v_v
        }
        for v_i := int32(0); v_i < 64; v_i++ {
            v_s += (r[v_i] * (v_i + 1))
        }
    }
    return v_s
}

// Counting sort with rank checksum
//go:wasmexport task21
func task21() int32 {
    var v_s int32
    var v_k int32
    for v_i := int32(0); v_i < 256; v_i++ {
        r[v_i] = 0
    }
    for v_i := int32(0); v_i < 4096; v_i++ {
        r[a[v_i]] += 1
    }
    v_s = 0
    v_k = 1
    for v_i := int32(0); v_i < 256; v_i++ {
        for v_j := int32(0); v_j < r[v_i]; v_j++ {
            v_s += (v_i * v_k)
            v_k += 1
        }
    }
    return v_s
}

// Shell sort
//go:wasmexport task22
func task22() int32 {
    var v_gap int32
    var v_value int32
    var v_k int32
    var v_s int32
    for v_i := int32(0); v_i < 1024; v_i++ {
        r[v_i] = a[v_i]
    }
    v_gap = 512
    for (v_gap > 0) {
        for v_i := int32(v_gap); v_i < 1024; v_i++ {
            v_value = r[v_i]
            v_k = v_i
            for ((v_k >= v_gap) && (r[(v_k - v_gap)] > v_value)) {
                r[v_k] = r[(v_k - v_gap)]
                v_k -= v_gap
            }
            r[v_k] = v_value
        }
        v_gap = (v_gap / 2)
    }
    v_s = 0
    for v_i := int32(0); v_i < 1024; v_i++ {
        v_s += (r[v_i] * v_i)
    }
    return v_s
}

// Binary lower bound
//go:wasmexport task23
func task23() int32 {
    var v_s int32
    var v_v int32
    var v_l int32
    var v_h int32
    var v_q int32
    r[0] = 0
    for v_i := int32(1); v_i < 4096; v_i++ {
        r[v_i] = (r[(v_i - 1)] + (a[v_i] & 3))
    }
    v_s = 0
    for v_j := int32(0); v_j < 512; v_j++ {
        v_v = (b[v_j] * 24)
        v_l = 0
        v_h = 4096
        for (v_l < v_h) {
            v_q = ((v_l + v_h) / 2)
            if (r[v_q] < v_v) {
                v_l = (v_q + 1)
            } else {
                v_h = v_q
            }
        }
        v_s += v_l
    }
    return v_s
}

// Two-way merge
//go:wasmexport task24
func task24() int32 {
    var v_p int32
    var v_q int32
    var v_s int32
    r[0] = 0
    t[0] = 0
    for v_i := int32(1); v_i < 2048; v_i++ {
        r[v_i] = (r[(v_i - 1)] + (a[v_i] & 3))
        t[v_i] = (t[(v_i - 1)] + (b[v_i] & 3))
    }
    v_p = 0
    v_q = 0
    v_s = 0
    for v_k := int32(0); v_k < 4096; v_k++ {
        if ((v_q >= 2048) || ((v_p < 2048) && (r[v_p] <= t[v_q]))) {
            v_s += (r[v_p] * (v_k & 63))
            v_p += 1
        } else {
            v_s += (t[v_q] * (v_k & 63))
            v_q += 1
        }
    }
    return v_s
}

// Stable two-bin partition
//go:wasmexport task25
func task25() int32 {
    var v_k int32
    var v_s int32
    v_k = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        if (a[v_i] < 128) {
            r[v_k] = a[v_i]
            v_k += 1
        }
    }
    for v_i := int32(0); v_i < 4096; v_i++ {
        if (a[v_i] >= 128) {
            r[v_k] = a[v_i]
            v_k += 1
        }
    }
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += (r[v_i] * (v_i & 31))
    }
    return v_s
}

// Streaming top eight
//go:wasmexport task26
func task26() int32 {
    var v_v int32
    var v_k int32
    var v_s int32
    for v_i := int32(0); v_i < 8; v_i++ {
        r[v_i] = (-1)
    }
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = ((a[v_i] * 256) + b[v_i])
        if (v_v > r[7]) {
            v_k = 7
            for ((v_k > 0) && (v_v > r[(v_k - 1)])) {
                r[v_k] = r[(v_k - 1)]
                v_k -= 1
            }
            r[v_k] = v_v
        }
    }
    v_s = 0
    for v_rank := int32(0); v_rank < 8; v_rank++ {
        v_s += r[v_rank]
    }
    return v_s
}

// Nearest neighbour on a number line
//go:wasmexport task27
func task27() int32 {
    var v_s int32
    var v_d int32
    v_s = 0
    for v_j := int32(0); v_j < 128; v_j++ {
        v_d = 256
        for v_i := int32(0); v_i < 512; v_i++ {
            v_d = min(v_d, absI((a[v_i] - b[v_j])))
        }
        v_s += v_d
    }
    return v_s
}

// First match for each search key
//go:wasmexport task28
func task28() int32 {
    var v_s int32
    var v_i int32
    v_s = 0
    for v_j := int32(0); v_j < 128; v_j++ {
        v_i = 0
        for ((v_i < 512) && (a[v_i] != b[v_j])) {
            v_i += 1
        }
        v_s += v_i
    }
    return v_s
}

// Tournament selection
//go:wasmexport task29
func task29() int32 {
    var v_n int32
    var v_p int32
    var v_q int32
    for v_i := int32(0); v_i < 4096; v_i++ {
        r[v_i] = v_i
    }
    v_n = 4096
    for (v_n > 1) {
        v_n = (v_n / 2)
        for v_i := int32(0); v_i < v_n; v_i++ {
            v_p = r[(v_i * 2)]
            v_q = r[((v_i * 2) + 1)]
            if (((a[v_p] * 3) + b[v_p]) >= ((a[v_q] * 3) + b[v_q])) {
                r[v_i] = v_p
            } else {
                r[v_i] = v_q
            }
        }
    }
    return r[0]
}

// Run-length encoder size
//go:wasmexport task30
func task30() int32 {
    var v_prev int32
    var v_span int32
    var v_size int32
    var v_v int32
    v_prev = (-1)
    v_span = 0
    v_size = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = (a[v_i] >> 6)
        if ((v_prev != v_v) || (v_span == 255)) {
            v_size += 2
            v_span = 0
        }
        v_span += 1
        v_prev = v_v
    }
    return v_size
}

// Expand short runs
//go:wasmexport task31
func task31() int32 {
    var v_p int32
    var v_s int32
    v_p = 0
    for v_i := int32(0); v_i < 512; v_i++ {
        for v_j := int32(0); v_j < (1 + (b[v_i] & 7)); v_j++ {
            r[v_p] = a[v_i]
            v_p += 1
        }
    }
    v_s = 0
    for v_k := int32(0); v_k < v_p; v_k++ {
        v_s += (r[v_k] * (v_k & 15))
    }
    return v_s
}

// Delta decode byte stream
//go:wasmexport task32
func task32() int32 {
    var v_v int32
    var v_s int32
    v_v = 0
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = ((v_v + a[v_i]) & 255)
        v_s += v_v
    }
    return v_s
}

// UTF-8 leading-byte classes
//go:wasmexport task33
func task33() int32 {
    var v_s int32
    var v_v int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = a[v_i]
        if (v_v < 128) {
            v_s += 1
        } else {
            if ((v_v >= 194) && (v_v <= 223)) {
                v_s += 2
            } else {
                if ((v_v >= 224) && (v_v <= 239)) {
                    v_s += 3
                } else {
                    if ((v_v >= 240) && (v_v <= 244)) {
                        v_s += 4
                    }
                }
            }
        }
    }
    return v_s
}

// Bracket depth and missing closes
//go:wasmexport task34
func task34() int32 {
    var v_depth int32
    var v_peak int32
    var v_k int32
    v_depth = 0
    v_peak = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_k = (a[v_i] & 15)
        if (v_k < 3) {
            v_depth += 1
        } else {
            if (v_k < 6) {
                v_depth = max(0, (v_depth - 1))
            }
        }
        v_peak = max(v_peak, v_depth)
    }
    return ((v_peak * 4097) + v_depth)
}

// Longest text line
//go:wasmexport task35
func task35() int32 {
    var v_k int32
    var v_best int32
    v_k = 0
    v_best = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        if ((a[v_i] & 31) == 10) {
            v_best = max(v_k, v_best)
            v_k = 0
        } else {
            v_k += 1
        }
    }
    return max(v_k, v_best)
}

// ASCII case folding
//go:wasmexport task36
func task36() int32 {
    var v_s int32
    var v_ch int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_ch = a[v_i]
        if ((v_ch >= 97) && (v_ch <= 122)) {
            v_ch -= 32
        }
        v_s += v_ch
    }
    return v_s
}

// Normalize line endings
//go:wasmexport task37
func task37() int32 {
    var v_s int32
    var v_k int32
    var v_v int32
    v_s = 0
    v_k = 0
    for (v_k < 4096) {
        v_v = (a[v_k] & 31)
        if (v_v == 13) {
            v_v = 10
            if (((v_k + 1) < 4096) && ((a[(v_k + 1)] & 31) == 10)) {
                v_k += 1
            }
        }
        v_s += v_v
        v_k += 1
    }
    return v_s
}

// Count separators outside quotes
//go:wasmexport task38
func task38() int32 {
    var v_inside int32
    var v_s int32
    var v_ch int32
    v_inside = 0
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_ch = (a[v_i] & 63)
        if (v_ch == 34) {
            v_inside = (1 - v_inside)
        }
        if ((v_ch == 44) && (v_inside == 0)) {
            v_s += 1
        }
    }
    return v_s
}

// Count ASCII word starts
//go:wasmexport task39
func task39() int32 {
    var v_word int32
    var v_n int32
    var v_v int32
    v_word = 0
    v_n = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = (a[v_i] & 127)
        if (((v_v >= 65) && (v_v <= 90)) || ((v_v >= 97) && (v_v <= 122))) {
            if (v_word == 0) {
                v_n += 1
            }
            v_word = 1
        } else {
            v_word = 0
        }
    }
    return v_n
}

// Cheapest monotone grid path
//go:wasmexport task40
func task40() int32 {
    r[0] = a[0]
    for v_i := int32(1); v_i < 64; v_i++ {
        r[v_i] = (r[(v_i - 1)] + a[v_i])
    }
    for v_j := int32(1); v_j < 64; v_j++ {
        r[0] += a[(v_j * 64)]
        for v_k := int32(1); v_k < 64; v_k++ {
            r[v_k] = (min(r[v_k], r[(v_k - 1)]) + a[((v_j * 64) + v_k)])
        }
    }
    return r[63]
}

// Levenshtein distance
//go:wasmexport task41
func task41() int32 {
    var v_old int32
    var v_swap int32
    var v_diff int32
    for v_j := int32(0); v_j < 129; v_j++ {
        r[v_j] = v_j
    }
    for v_i := int32(1); v_i < 129; v_i++ {
        v_old = r[0]
        r[0] = v_i
        for v_j := int32(1); v_j < 129; v_j++ {
            v_swap = r[v_j]
            v_diff = 0
            if (a[(v_i - 1)] != b[(v_j - 1)]) {
                v_diff = 1
            }
            r[v_j] = min((r[(v_j - 1)] + 1), min((v_swap + 1), (v_old + v_diff)))
            v_old = v_swap
        }
    }
    return r[128]
}

// Longest common subsequence
//go:wasmexport task42
func task42() int32 {
    var v_old int32
    var v_v int32
    for v_i := int32(0); v_i < 129; v_i++ {
        r[v_i] = 0
    }
    for v_i := int32(0); v_i < 128; v_i++ {
        v_old = 0
        for v_j := int32(1); v_j < 129; v_j++ {
            v_v = r[v_j]
            if ((a[v_i] % 16) == (b[(v_j - 1)] % 16)) {
                r[v_j] = (v_old + 1)
            } else {
                r[v_j] = max(r[v_j], r[(v_j - 1)])
            }
            v_old = v_v
        }
    }
    return r[128]
}

// Zero-one knapsack
//go:wasmexport task43
func task43() int32 {
    var v_weight int32
    var v_k int32
    for v_i := int32(0); v_i < 257; v_i++ {
        r[v_i] = 0
    }
    for v_j := int32(0); v_j < 96; v_j++ {
        v_weight = (1 + (a[v_j] & 31))
        v_k = 256
        for (v_k >= v_weight) {
            r[v_k] = max(r[v_k], (r[(v_k - v_weight)] + b[v_j]))
            v_k -= 1
        }
    }
    return r[256]
}

// Increasing subsequence length
//go:wasmexport task44
func task44() int32 {
    var v_k int32
    v_k = 0
    for v_i := int32(0); v_i < 256; v_i++ {
        r[v_i] = 1
        for v_j := int32(0); v_j < v_i; v_j++ {
            if (a[v_i] > a[v_j]) {
                r[v_i] = max(r[v_i], (r[v_j] + 1))
            }
        }
        v_k = max(v_k, r[v_i])
    }
    return v_k
}

// Breadth-first search depths
//go:wasmexport task45
func task45() int32 {
    var v_start int32
    var v_end int32
    var v_s int32
    var v_v int32
    for v_i := int32(0); v_i < 64; v_i++ {
        r[v_i] = (-1)
    }
    r[0] = 0
    t[0] = 0
    v_start = 0
    v_end = 1
    v_s = 0
    for (v_start < v_end) {
        v_v = t[v_start]
        v_start += 1
        for v_k := int32(0); v_k < 64; v_k++ {
            if ((a[((v_v * 64) + v_k)] < 19) && (r[v_k] < 0)) {
                r[v_k] = (r[v_v] + 1)
                t[v_end] = v_k
                v_end += 1
                v_s += r[v_k]
            }
        }
    }
    return v_s
}

// All-pairs shortest paths
//go:wasmexport task46
func task46() int32 {
    var v_p int32
    var v_s int32
    for v_i := int32(0); v_i < 1024; v_i++ {
        r[v_i] = (a[v_i] + 1)
    }
    for v_i := int32(0); v_i < 32; v_i++ {
        r[(v_i * 33)] = 0
    }
    for v_k := int32(0); v_k < 32; v_k++ {
        for v_i := int32(0); v_i < 32; v_i++ {
            for v_j := int32(0); v_j < 32; v_j++ {
                v_p = ((v_i * 32) + v_j)
                r[v_p] = min(r[v_p], (r[((v_i * 32) + v_k)] + r[((v_k * 32) + v_j)]))
            }
        }
    }
    v_s = 0
    for v_i := int32(0); v_i < 1024; v_i++ {
        v_s += r[v_i]
    }
    return v_s
}

// Dijkstra on a dense graph
//go:wasmexport task47
func task47() int32 {
    var v_s int32
    var v_best int32
    var v_v int32
    for v_i := int32(0); v_i < 64; v_i++ {
        r[v_i] = 100000
        t[v_i] = 0
    }
    r[0] = 0
    v_s = 0
    for v_j := int32(0); v_j < 64; v_j++ {
        v_best = 100001
        v_v = 0
        for v_k := int32(0); v_k < 64; v_k++ {
            if ((t[v_k] == 0) && (r[v_k] < v_best)) {
                v_v = v_k
                v_best = r[v_k]
            }
        }
        v_s += v_best
        t[v_v] = 1
        for v_k := int32(0); v_k < 64; v_k++ {
            r[v_k] = min(r[v_k], ((v_best + a[((v_v * 64) + v_k)]) + 1))
        }
    }
    return v_s
}

// Minimum spanning tree cost
//go:wasmexport task48
func task48() int32 {
    var v_s int32
    var v_v int32
    var v_best int32
    for v_i := int32(0); v_i < 64; v_i++ {
        r[v_i] = 500
        t[v_i] = 0
    }
    r[0] = 0
    v_s = 0
    for v_j := int32(0); v_j < 64; v_j++ {
        v_v = 0
        v_best = 501
        for v_i := int32(0); v_i < 64; v_i++ {
            if ((t[v_i] == 0) && (r[v_i] < v_best)) {
                v_best = r[v_i]
                v_v = v_i
            }
        }
        v_s += v_best
        t[v_v] = 1
        for v_i := int32(0); v_i < 64; v_i++ {
            r[v_i] = min(r[v_i], a[((min(v_i, v_v) * 64) + max(v_i, v_v))])
        }
    }
    return v_s
}

// Matrix-chain multiplication cost
//go:wasmexport task49
func task49() int32 {
    var v_j int32
    var v_value int32
    var v_c int32
    for v_i := int32(0); v_i < 32; v_i++ {
        r[((32 * v_i) + v_i)] = 0
    }
    for v_size := int32(1); v_size < 32; v_size++ {
        for v_i := int32(0); v_i < (32 - v_size); v_i++ {
            v_j = (v_i + v_size)
            v_value = 1000000000
            for v_k := int32(v_i); v_k < v_j; v_k++ {
                v_c = (((a[v_i] + 1) * (a[(v_k + 1)] + 1)) * (a[(v_j + 1)] + 1))
                v_value = min(v_value, ((r[((32 * v_i) + v_k)] + r[((32 * (v_k + 1)) + v_j)]) + v_c))
            }
            r[((32 * v_i) + v_j)] = v_value
        }
    }
    return r[31]
}

// 3 × 3 Gaussian blur
//go:wasmexport task50
func task50() int32 {
    var v_s int32
    var v_k int32
    var v_mid int32
    var v_up int32
    var v_down int32
    v_s = 0
    for v_j := int32(1); v_j < 63; v_j++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            v_k = ((v_j * 64) + v_i)
            v_mid = ((a[(v_k - 1)] + (2 * a[v_k])) + a[(v_k + 1)])
            v_up = ((a[(v_k - 65)] + (2 * a[(v_k - 64)])) + a[(v_k - 63)])
            v_down = ((a[(v_k + 63)] + (2 * a[(v_k + 64)])) + a[(v_k + 65)])
            v_s += ((((2 * v_mid) + v_up) + v_down) / 16)
        }
    }
    return v_s
}

// Sobel edge magnitude
//go:wasmexport task51
func task51() int32 {
    var v_s int32
    var v_k int32
    var v_dx int32
    var v_dy int32
    v_s = 0
    for v_j := int32(1); v_j < 63; v_j++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            v_k = ((v_j * 64) + v_i)
            v_dx = (((((a[(v_k - 63)] + (2 * a[(v_k + 1)])) + a[(v_k + 65)]) - a[(v_k - 65)]) - (2 * a[(v_k - 1)])) - a[(v_k + 63)])
            v_dy = (((((a[(v_k + 63)] + (2 * a[(v_k + 64)])) + a[(v_k + 65)]) - a[(v_k - 65)]) - (2 * a[(v_k - 64)])) - a[(v_k - 63)])
            v_s += (absI(v_dx) + absI(v_dy))
        }
    }
    return v_s
}

// Cross-shaped median filter
//go:wasmexport task52
func task52() int32 {
    var v_s int32
    var v_k int32
    var v_temp int32
    v_s = 0
    for v_j := int32(1); v_j < 63; v_j++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            v_k = ((v_j * 64) + v_i)
            r[0] = a[v_k]
            r[1] = a[(v_k - 1)]
            r[2] = a[(v_k + 1)]
            r[3] = a[(v_k - 64)]
            r[4] = a[(v_k + 64)]
            for v_p := int32(0); v_p < 3; v_p++ {
                for v_q := int32((v_p + 1)); v_q < 5; v_q++ {
                    if (r[v_p] > r[v_q]) {
                        v_temp = r[v_p]
                        r[v_p] = r[v_q]
                        r[v_q] = v_temp
                    }
                }
            }
            v_s += r[2]
        }
    }
    return v_s
}

// Morphological gradient
//go:wasmexport task53
func task53() int32 {
    var v_s int32
    var v_i int32
    var v_lo int32
    var v_hi int32
    var v_p int32
    v_s = 0
    for v_row := int32(1); v_row < 63; v_row++ {
        for v_col := int32(1); v_col < 63; v_col++ {
            v_i = ((v_row * 64) + v_col)
            v_lo = 255
            v_hi = 0
            for v_j := int32(0); v_j < 3; v_j++ {
                v_p = ((v_i + (v_j * 64)) - 65)
                for v_k := int32(0); v_k < 3; v_k++ {
                    v_lo = min(v_lo, a[(v_p + v_k)])
                    v_hi = max(v_hi, a[(v_p + v_k)])
                }
            }
            v_s += (v_hi - v_lo)
        }
    }
    return v_s
}

// Alpha compositing
//go:wasmexport task54
func task54() int32 {
    var v_s int32
    var v_alpha int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_alpha = (v_i & 255)
        v_s += ((((a[v_i] * v_alpha) + (b[v_i] * (255 - v_alpha))) + 127) / 255)
    }
    return v_s
}

// Error diffusion dithering
//go:wasmexport task55
func task55() int32 {
    var v_count int32
    var v_k int32
    var v_v int32
    var v_diff int32
    for v_i := int32(0); v_i < 4096; v_i++ {
        r[v_i] = a[v_i]
    }
    v_count = 0
    for v_j := int32(0); v_j < 63; v_j++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            v_k = ((v_j * 64) + v_i)
            v_v = 0
            if (r[v_k] > 127) {
                v_v = 255
                v_count += 1
            }
            v_diff = (r[v_k] - v_v)
            r[(v_k + 1)] += ((v_diff * 7) >> 4)
            r[(v_k + 63)] += ((v_diff * 3) >> 4)
            r[(v_k + 64)] += ((v_diff * 5) >> 4)
            r[(v_k + 65)] += (v_diff >> 4)
        }
    }
    return v_count
}

// RGB to luminance
//go:wasmexport task56
func task56() int32 {
    var v_s int32
    var v_j int32
    v_s = 0
    for v_i := int32(0); v_i < 1365; v_i++ {
        v_j = (3 * v_i)
        v_s += ((((77 * a[v_j]) + (150 * a[(v_j + 1)])) + (29 * a[(v_j + 2)])) >> 8)
    }
    return v_s
}

// Integral image and box sums
//go:wasmexport task57
func task57() int32 {
    var v_v int32
    var v_k int32
    var v_s int32
    for v_j := int32(0); v_j < 64; v_j++ {
        v_v = 0
        for v_i := int32(0); v_i < 64; v_i++ {
            v_k = ((v_j * 64) + v_i)
            v_v += a[v_k]
            r[v_k] = v_v
            if (v_j > 0) {
                r[v_k] += r[(v_k - 64)]
            }
        }
    }
    v_s = 0
    for v_j := int32(7); v_j < 64; v_j++ {
        for v_i := int32(7); v_i < 64; v_i++ {
            v_k = ((v_j * 64) + v_i)
            v_s += (((r[v_k] - r[(v_k - 7)]) - r[(v_k - 448)]) + r[(v_k - 455)])
        }
    }
    return v_s
}

// Histogram equalization
//go:wasmexport task58
func task58() int32 {
    var v_total int32
    var v_s int32
    for v_i := int32(0); v_i < 256; v_i++ {
        r[v_i] = 0
    }
    for v_i := int32(0); v_i < 4096; v_i++ {
        r[a[v_i]] += 1
    }
    v_total = 0
    for v_i := int32(0); v_i < 256; v_i++ {
        v_total += r[v_i]
        t[v_i] = ((v_total * 255) >> 12)
    }
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += t[a[v_i]]
    }
    return v_s
}

// Subpixel translation
//go:wasmexport task59
func task59() float64 {
    var v_s float64
    var v_p int32
    var v_a0 float64
    var v_a1 float64
    v_s = 0.0
    for v_j := int32(0); v_j < 63; v_j++ {
        for v_i := int32(0); v_i < 63; v_i++ {
            v_p = ((64 * v_j) + v_i)
            v_a0 = (x[v_p] + ((x[(v_p + 1)] - x[v_p]) * 0.35))
            v_a1 = (x[(v_p + 64)] + ((x[(v_p + 65)] - x[(v_p + 64)]) * 0.35))
            v_s += (v_a0 + ((v_a1 - v_a0) * 0.67))
        }
    }
    return v_s
}

// Symplectic spring step
//go:wasmexport task60
func task60() float64 {
    var v_s float64
    var v_v float64
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = (y[v_i] - (x[v_i] * 0.1))
        z[v_i] = (x[v_i] + (v_v * 0.016))
        v_s += z[v_i]
    }
    return v_s
}

// Verlet chain with damping
//go:wasmexport task61
func task61() float64 {
    var v_total float64
    var v_acceleration float64
    v_total = 0.0
    for v_i := int32(1); v_i < 4095; v_i++ {
        v_acceleration = ((x[(v_i - 1)] + x[(v_i + 1)]) - (2.0 * x[v_i]))
        z[v_i] = ((x[v_i] + ((x[v_i] - y[v_i]) * 0.935)) + (v_acceleration * 0.012))
        v_total += z[v_i]
    }
    return v_total
}

// Softened pairwise gravity
//go:wasmexport task62
func task62() float64 {
    var v_s float64
    var v_force float64
    var v_dx float64
    var v_dy float64
    var v_d float64
    v_s = 0.0
    for v_i := int32(0); v_i < 96; v_i++ {
        v_force = 0.0
        for v_j := int32(0); v_j < 96; v_j++ {
            v_dx = (x[v_j] - x[v_i])
            v_dy = (y[v_j] - y[v_i])
            v_d = (((v_dx * v_dx) + (v_dy * v_dy)) + 0.001)
            v_force += (v_dx / (v_d * math.Sqrt(v_d)))
        }
        v_s += (v_force * v_force)
    }
    return v_s
}

// Pendulum with a cubic restoring term
//go:wasmexport task63
func task63() float64 {
    var v_total float64
    var v_p float64
    var v_v float64
    v_total = 0.0
    for v_i := int32(0); v_i < 128; v_i++ {
        v_p = x[v_i]
        v_v = y[v_i]
        for v_j := int32(0); v_j < 80; v_j++ {
            v_v -= (0.02 * (v_p - (((v_p * v_p) * v_p) / 6.0)))
            v_p += (0.02 * v_v)
        }
        v_total += v_p
    }
    return v_total
}

// One-dimensional collision impulses
//go:wasmexport task64
func task64() float64 {
    var v_s float64
    var v_gap float64
    v_s = 0.0
    for v_i := int32(0); v_i < 4095; v_i++ {
        v_gap = (x[v_i] - x[(v_i + 1)])
        if ((v_gap < 0.025) && (v_gap > (-0.025)) && (y[v_i] > y[(v_i + 1)])) {
            v_s += (((y[v_i] - y[(v_i + 1)]) * 1.9) / ((x[v_i] + x[(v_i + 1)]) + 0.01))
        }
    }
    return v_s
}

// Finite difference wave equation
//go:wasmexport task65
func task65() float64 {
    var v_s float64
    var v_k int32
    var v_lap float64
    v_s = 0.0
    for v_j := int32(1); v_j < 63; v_j++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            v_k = ((v_j * 64) + v_i)
            v_lap = ((((x[(v_k - 1)] + x[(v_k + 1)]) + x[(v_k - 64)]) + x[(v_k + 64)]) - (4.0 * x[v_k]))
            z[v_k] = (((2.0 * x[v_k]) - y[v_k]) + (0.15 * v_lap))
            v_s += (z[v_k] * z[v_k])
        }
    }
    return v_s
}

// Heat relaxation in place
//go:wasmexport task66
func task66() float64 {
    var v_k int32
    var v_s float64
    for v_i := int32(0); v_i < 4096; v_i++ {
        z[v_i] = x[v_i]
    }
    for v_passNo := int32(0); v_passNo < 4; v_passNo++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            for v_j := int32(1); v_j < 63; v_j++ {
                v_k = ((v_i * 64) + v_j)
                z[v_k] = (0.25 * (((z[(v_k - 1)] + z[(v_k + 1)]) + z[(v_k - 64)]) + z[(v_k + 64)]))
            }
        }
    }
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += z[v_i]
    }
    return v_s
}

// Rigid body moment of inertia
//go:wasmexport task67
func task67() float64 {
    var v_mass float64
    var v_mean float64
    var v_centre float64
    var v_s float64
    var v_dist float64
    v_mass = 0.0
    v_mean = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_mass += x[v_i]
        v_mean += (x[v_i] * y[v_i])
    }
    v_centre = (v_mean / max(1e-06, v_mass))
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_dist = (y[v_i] - v_centre)
        v_s += ((v_dist * v_dist) * x[v_i])
    }
    return v_s
}

// Runge-Kutta logistic trajectories
//go:wasmexport task68
func task68() float64 {
    var v_total float64
    var v_p float64
    var v_h float64
    var v_a0 float64
    var v_a1 float64
    var v_a2 float64
    var v_a3 float64
    v_total = 0.0
    for v_i := int32(0); v_i < 256; v_i++ {
        v_p = x[v_i]
        v_h = 0.03
        for v_j := int32(0); v_j < 32; v_j++ {
            v_a0 = (v_p * (1.0 - v_p))
            v_a1 = ((v_p + ((0.5 * v_h) * v_a0)) * ((1.0 - v_p) - ((0.5 * v_h) * v_a0)))
            v_a2 = ((v_p + ((0.5 * v_h) * v_a1)) * ((1.0 - v_p) - ((0.5 * v_h) * v_a1)))
            v_a3 = ((v_p + (v_h * v_a2)) * ((1.0 - v_p) - (v_h * v_a2)))
            v_p += ((v_h / 6.0) * (((v_a0 + (2.0 * v_a1)) + (2.0 * v_a2)) + v_a3))
        }
        v_total += v_p
    }
    return v_total
}

// Quadratic drag with ground bounce
//go:wasmexport task69
func task69() float64 {
    var v_total float64
    var v_p float64
    var v_v float64
    v_total = 0.0
    for v_i := int32(0); v_i < 256; v_i++ {
        v_p = x[v_i]
        v_v = y[v_i]
        for v_j := int32(0); v_j < 96; v_j++ {
            v_v -= ((9.81 + ((0.15 * v_v) * absD(v_v))) * 0.016)
            v_p += (v_v * 0.016)
            if (v_p < 0.0) {
                v_p = (-v_p)
                v_v = ((-v_v) * 0.75)
            }
        }
        v_total += v_p
    }
    return v_total
}

// Box overlap count
//go:wasmexport task70
func task70() int32 {
    var v_s int32
    v_s = 0
    for v_i := int32(0); v_i < 2048; v_i++ {
        if ((absI((a[v_i] - a[(v_i + 2048)])) < 31) && (absI((b[v_i] - b[(v_i + 2048)])) < 47)) {
            v_s += 1
        }
    }
    return v_s
}

// Points inside a disk
//go:wasmexport task71
func task71() int32 {
    var v_s int32
    var v_u int32
    var v_v int32
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_u = (a[v_i] - 122)
        v_v = (b[v_i] - 139)
        if (((v_u * v_u) + (v_v * v_v)) <= (72 * 72)) {
            v_s += 1
        }
    }
    return v_s
}

// Signed distance to a capsule
//go:wasmexport task72
func task72() float64 {
    var v_s float64
    var v_dx float64
    var v_dy float64
    var v_d float64
    var v_ux float64
    var v_uy float64
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_dx = (x[v_i] - 0.18)
        v_dy = (y[v_i] - 0.32)
        v_d = max(0.0, min(1.0, (((0.53 * v_dx) + (0.4 * v_dy)) / 0.4409)))
        v_ux = (v_dx - (v_d * 0.53))
        v_uy = (v_dy - (v_d * 0.4))
        v_s += (math.Sqrt(((v_ux * v_ux) + (v_uy * v_uy))) - 0.07)
    }
    return v_s
}

// Signed area of a polygon
//go:wasmexport task73
func task73() float64 {
    var v_s float64
    var v_j int32
    v_s = 0.0
    v_j = 4095
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += ((x[v_j] * y[v_i]) - (y[v_j] * x[v_i]))
        v_j = v_i
    }
    return (v_s * 0.5)
}

// Polyline arc length
//go:wasmexport task74
func task74() float64 {
    var v_s float64
    var v_u float64
    var v_v float64
    v_s = 0.0
    for v_i := int32(1); v_i < 4096; v_i++ {
        v_u = (x[v_i] - x[(v_i - 1)])
        v_v = (y[v_i] - y[(v_i - 1)])
        v_s += math.Sqrt(((v_u * v_u) + (v_v * v_v)))
    }
    return v_s
}

// Exposed faces in a voxel chunk
//go:wasmexport task75
func task75() int32 {
    var v_s int32
    v_s = 0
    for v_k := int32(0); v_k < 4096; v_k++ {
        if (a[v_k] >= 128) {
            if (((v_k % 16) == 0) || (a[(v_k - 1)] < 128)) {
                v_s += 1
            }
            if (((v_k % 16) == 15) || (a[(v_k + 1)] < 128)) {
                v_s += 1
            }
            if (((v_k % 256) < 16) || (a[(v_k - 16)] < 128)) {
                v_s += 1
            }
            if (((v_k % 256) >= 240) || (a[(v_k + 16)] < 128)) {
                v_s += 1
            }
            if ((v_k < 256) || (a[(v_k - 256)] < 128)) {
                v_s += 1
            }
            if ((v_k >= 3840) || (a[(v_k + 256)] < 128)) {
                v_s += 1
            }
        }
    }
    return v_s
}

// 3D six-neighbour stencil
//go:wasmexport task76
func task76() int32 {
    var v_s int32
    var v_k int32
    v_s = 0
    for v_h := int32(1); v_h < 15; v_h++ {
        for v_j := int32(1); v_j < 15; v_j++ {
            for v_i := int32(1); v_i < 15; v_i++ {
                v_k = (((256 * v_h) + (16 * v_j)) + v_i)
                v_s += absI((((((((6 * a[v_k]) - a[(v_k - 1)]) - a[(v_k + 1)]) - a[(v_k - 16)]) - a[(v_k + 16)]) - a[(v_k - 256)]) - a[(v_k + 256)]))
            }
        }
    }
    return v_s
}

// Height map from vertical occupancy
//go:wasmexport task77
func task77() int32 {
    var v_s int32
    var v_h int32
    v_s = 0
    for v_j := int32(0); v_j < 256; v_j++ {
        v_h = 15
        for ((v_h >= 0) && (a[(v_j + (256 * v_h))] < 236)) {
            v_h -= 1
        }
        v_s += (v_h + 1)
    }
    return v_s
}

// Depth buffer occlusion test
//go:wasmexport task78
func task78() int32 {
    var v_s int32
    var v_k int32
    for v_j := int32(0); v_j < 256; v_j++ {
        r[v_j] = 256
    }
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_k = a[v_i]
        if (b[v_i] < r[v_k]) {
            r[v_k] = b[v_i]
            v_s += 1
        }
    }
    return v_s
}

// Point-in-polygon ray crossing
//go:wasmexport task79
func task79() int32 {
    var v_s int32
    var v_odd int32
    var v_j int32
    var v_cross float64
    v_s = 0
    for v_k := int32(0); v_k < 128; v_k++ {
        v_odd = 0
        v_j = 63
        for v_i := int32(0); v_i < 64; v_i++ {
            if ((y[v_i] > y[(v_k + 64)]) != (y[v_j] > y[(v_k + 64)])) {
                v_cross = ((((x[v_j] - x[v_i]) * (y[(v_k + 64)] - y[v_i])) / (y[v_j] - y[v_i])) + x[v_i])
                if (x[(v_k + 64)] < v_cross) {
                    v_odd = (1 - v_odd)
                }
            }
            v_j = v_i
        }
        v_s += v_odd
    }
    return v_s
}

// Dense matrix-vector product
//go:wasmexport task80
func task80() float64 {
    var v_s float64
    var v_v float64
    v_s = 0.0
    for v_i := int32(0); v_i < 64; v_i++ {
        v_v = 0.0
        for v_j := int32(0); v_j < 64; v_j++ {
            v_v += (x[((v_i * 64) + v_j)] * y[v_j])
        }
        v_s += v_v
    }
    return v_s
}

// 32 by 32 matrix product
//go:wasmexport task81
func task81() float64 {
    var v_s float64
    var v_v float64
    v_s = 0.0
    for v_i := int32(0); v_i < 32; v_i++ {
        for v_j := int32(0); v_j < 32; v_j++ {
            v_v = 0.0
            for v_k := int32(0); v_k < 32; v_k++ {
                v_v += (x[((v_i * 32) + v_k)] * y[((v_k * 32) + v_j)])
            }
            z[((v_i * 32) + v_j)] = v_v
        }
    }
    for v_i := int32(0); v_i < 1024; v_i++ {
        v_s += (z[v_i] * z[v_i])
    }
    return v_s
}

// L2 normalization
//go:wasmexport task82
func task82() float64 {
    var v_power float64
    var v_length float64
    var v_total float64
    v_power = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_power += (x[v_i] * x[v_i])
    }
    v_length = math.Sqrt((v_power + 1e-05))
    v_total = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        z[v_i] = (x[v_i] / v_length)
        v_total += z[v_i]
    }
    return v_total
}

// Layer normalization with gain
//go:wasmexport task83
func task83() float64 {
    var v_s float64
    var v_avg float64
    var v_var0 float64
    var v_dif float64
    var v_scale float64
    v_s = 0.0
    for v_j := int32(0); v_j < 64; v_j++ {
        v_avg = 0.0
        v_var0 = 0.0
        for v_i := int32(0); v_i < 64; v_i++ {
            v_avg += x[((v_j * 64) + v_i)]
        }
        v_avg /= 64.0
        for v_i := int32(0); v_i < 64; v_i++ {
            v_dif = (x[((v_j * 64) + v_i)] - v_avg)
            v_var0 += (v_dif * v_dif)
        }
        v_scale = (1.0 / math.Sqrt((1e-05 + (v_var0 / 64.0))))
        for v_i := int32(0); v_i < 64; v_i++ {
            v_s += (((x[((v_j * 64) + v_i)] - v_avg) * y[v_i]) * v_scale)
        }
    }
    return v_s
}

// Hard sigmoid activation
//go:wasmexport task84
func task84() float64 {
    var v_total float64
    v_total = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_total += max(0.0, min(1.0, ((1.8 * x[v_i]) - 0.4)))
    }
    return v_total
}

// Symmetric per-row quantization
//go:wasmexport task85
func task85() int32 {
    var v_total int32
    var v_peak float64
    var v_scale float64
    v_total = 0
    for v_i := int32(0); v_i < 64; v_i++ {
        v_peak = 1e-05
        for v_k := int32(0); v_k < 64; v_k++ {
            v_peak = max(v_peak, absD((x[((v_i * 64) + v_k)] - 0.5)))
        }
        v_scale = (127.0 / v_peak)
        for v_k := int32(0); v_k < 64; v_k++ {
            v_total += int32(((x[((v_i * 64) + v_k)] - 0.5) * v_scale))
        }
    }
    return v_total
}

// Least squares gradient step
//go:wasmexport task86
func task86() float64 {
    var v_slope float64
    var v_bias float64
    var v_dm float64
    var v_db float64
    var v_err float64
    v_slope = 0.0
    v_bias = 0.0
    for v_j := int32(0); v_j < 12; v_j++ {
        v_dm = 0.0
        v_db = 0.0
        for v_i := int32(0); v_i < 1024; v_i++ {
            v_err = (((v_slope * x[v_i]) + v_bias) - y[v_i])
            v_dm += (v_err * x[v_i])
            v_db += v_err
        }
        v_slope -= (v_dm * 0.00025)
        v_bias -= (v_db * 0.00025)
    }
    return (v_slope + v_bias)
}

// K-means assignment
//go:wasmexport task87
func task87() float64 {
    var v_s float64
    var v_best float64
    var v_dx float64
    var v_dy float64
    v_s = 0.0
    for v_j := int32(8); v_j < 1024; v_j++ {
        v_best = 4.0
        for v_i := int32(0); v_i < 8; v_i++ {
            v_dx = (x[v_j] - x[v_i])
            v_dy = (y[v_j] - y[v_i])
            v_best = min(v_best, ((v_dx * v_dx) + (v_dy * v_dy)))
        }
        v_s += v_best
    }
    return v_s
}

// Pairwise cosine similarities
//go:wasmexport task88
func task88() float64 {
    var v_total float64
    var v_ab float64
    var v_aa float64
    var v_bb float64
    var v_u float64
    var v_v float64
    v_total = 0.0
    for v_j := int32(0); v_j < 64; v_j++ {
        v_ab = 0.0
        v_aa = 0.0
        v_bb = 0.0
        for v_i := int32(0); v_i < 64; v_i++ {
            v_u = x[((v_j * 64) + v_i)]
            v_v = y[((v_j * 64) + v_i)]
            v_ab += (v_u * v_v)
            v_aa += (v_u * v_u)
            v_bb += (v_v * v_v)
        }
        v_total += (v_ab / math.Sqrt(((v_aa * v_bb) + 1e-05)))
    }
    return v_total
}

// Positive linear attention head
//go:wasmexport task89
func task89() float64 {
    var v_s float64
    var v_num float64
    var v_den float64
    for v_k := int32(0); v_k < 16; v_k++ {
        z[v_k] = 0.0
        w[v_k] = 0.0
    }
    for v_j := int32(0); v_j < 128; v_j++ {
        for v_i := int32(0); v_i < 16; v_i++ {
            z[v_i] += (x[((v_j * 16) + v_i)] * y[v_j])
            w[v_i] += x[((v_j * 16) + v_i)]
        }
    }
    v_s = 0.0
    for v_j := int32(0); v_j < 128; v_j++ {
        v_num = 0.0
        v_den = 0.0
        for v_i := int32(0); v_i < 16; v_i++ {
            v_num += (y[((v_j * 16) + v_i)] * z[v_i])
            v_den += (y[((v_j * 16) + v_i)] * w[v_i])
        }
        v_s += (v_num / (v_den + 1e-05))
    }
    return v_s
}

// Moving average with rolling sum
//go:wasmexport task90
func task90() int32 {
    var v_total int32
    var v_s int32
    v_total = 0
    v_s = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_s += a[v_i]
        if (v_i >= 32) {
            v_s -= a[(v_i - 32)]
        }
        v_total += (v_s >> 5)
    }
    return v_total
}

// Eight-tap FIR filter
//go:wasmexport task91
func task91() float64 {
    var v_s float64
    var v_v float64
    v_s = 0.0
    for v_i := int32(7); v_i < 4096; v_i++ {
        v_v = 0.0
        for v_j := int32(0); v_j < 8; v_j++ {
            v_v += (x[(v_i - v_j)] * y[v_j])
        }
        v_s += (v_v * v_v)
    }
    return v_s
}

// First-order high pass
//go:wasmexport task92
func task92() float64 {
    var v_last float64
    var v_s float64
    v_last = 0.0
    v_s = 0.0
    for v_i := int32(1); v_i < 4096; v_i++ {
        v_last = (0.98 * ((v_last + x[v_i]) - x[(v_i - 1)]))
        v_s += absD(v_last)
    }
    return v_s
}

// Autocorrelation lag bank
//go:wasmexport task93
func task93() float64 {
    var v_s float64
    var v_q float64
    v_s = 0.0
    for v_lag := int32(1); v_lag < 33; v_lag++ {
        v_q = 0.0
        for v_i := int32(v_lag); v_i < 1024; v_i++ {
            v_q += (x[v_i] * x[(v_i - v_lag)])
        }
        v_s += (v_q * v_q)
    }
    return v_s
}

// Matched-filter peak
//go:wasmexport task94
func task94() float64 {
    var v_best float64
    var v_v float64
    v_best = 0.0
    for v_i := int32(0); v_i < 512; v_i++ {
        v_v = 0.0
        for v_j := int32(0); v_j < 64; v_j++ {
            v_v += (x[(v_i + v_j)] * y[v_j])
        }
        v_best = max(v_best, v_v)
    }
    return v_best
}

// Haar multiscale detail energy
//go:wasmexport task95
func task95() float64 {
    var v_n int32
    var v_s float64
    var v_diff float64
    for v_i := int32(0); v_i < 4096; v_i++ {
        z[v_i] = x[v_i]
    }
    v_n = 4096
    v_s = 0.0
    for (v_n > 1) {
        v_n = (v_n / 2)
        for v_j := int32(0); v_j < v_n; v_j++ {
            v_diff = (z[(2 * v_j)] - z[((2 * v_j) + 1)])
            v_s += (v_diff * v_diff)
            z[v_j] = ((z[(2 * v_j)] + z[((2 * v_j) + 1)]) * 0.5)
        }
    }
    return v_s
}

// Local peak detection
//go:wasmexport task96
func task96() int32 {
    var v_n int32
    v_n = 0
    for v_i := int32(1); v_i < 4095; v_i++ {
        if ((a[v_i] > a[(v_i - 1)]) && (a[v_i] > a[(v_i + 1)]) && (a[v_i] > 160)) {
            v_n += 1
        }
    }
    return v_n
}

// Envelope follower
//go:wasmexport task97
func task97() float64 {
    var v_env float64
    var v_s float64
    var v_inp float64
    v_env = 0.0
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_inp = absD((x[v_i] - 0.5))
        if (v_inp > v_env) {
            v_env += (0.4 * (v_inp - v_env))
        } else {
            v_env += (0.02 * (v_inp - v_env))
        }
        v_s += v_env
    }
    return v_s
}

// Soft clipper
//go:wasmexport task98
func task98() float64 {
    var v_s float64
    var v_u float64
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_u = ((x[v_i] * 4.0) - 2.0)
        v_s += (v_u / (1.0 + absD(v_u)))
    }
    return v_s
}

// Second-order recursive filter
//go:wasmexport task99
func task99() float64 {
    var v_d1 float64
    var v_d2 float64
    var v_s float64
    var v_v float64
    v_d1 = 0.0
    v_d2 = 0.0
    v_s = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_v = ((0.25 * x[v_i]) + v_d1)
        v_d1 = (((0.125 * x[v_i]) - (0.31 * v_v)) + v_d2)
        v_d2 = ((0.0625 * x[v_i]) - (0.19 * v_v))
        v_s += (v_v * v_v)
    }
    return v_s
}

// Sieve of Eratosthenes
//go:wasmexport task100
func task100() int32 {
    var v_n int32
    var v_count int32
    var v_j int32
    v_n = (3800 + a[0])
    for v_i := int32(0); v_i < v_n; v_i++ {
        r[v_i] = 1
    }
    v_count = 0
    for v_i := int32(2); v_i < v_n; v_i++ {
        if (r[v_i] != 0) {
            v_count += 1
            v_j = (v_i * v_i)
            for (v_j < v_n) {
                r[v_j] = 0
                v_j += v_i
            }
        }
    }
    return v_count
}

// Direct-mapped cache misses
//go:wasmexport task101
func task101() int32 {
    var v_misses int32
    var v_slot int32
    for v_k := int32(0); v_k < 32; v_k++ {
        r[v_k] = (-1)
    }
    v_misses = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_slot = (a[v_i] & 31)
        if (r[v_slot] != a[v_i]) {
            r[v_slot] = a[v_i]
            v_misses += 1
        }
    }
    return v_misses
}

// Round-robin scheduler
//go:wasmexport task102
func task102() int32 {
    var v_s int32
    var v_clock int32
    var v_q int32
    v_s = 0
    v_clock = 0
    for v_i := int32(0); v_i < 128; v_i++ {
        r[v_i] = (a[v_i] + 1)
    }
    for v_j := int32(0); v_j < 32; v_j++ {
        for v_i := int32(0); v_i < 128; v_i++ {
            if (r[v_i] > 0) {
                v_q = min(8, r[v_i])
                v_clock += v_q
                r[v_i] -= v_q
                if (r[v_i] == 0) {
                    v_s += v_clock
                }
            }
        }
    }
    return v_s
}

// Fenwick tree prefix queries
//go:wasmexport task103
func task103() int32 {
    var v_k int32
    var v_s int32
    for v_i := int32(0); v_i < 1025; v_i++ {
        r[v_i] = 0
    }
    for v_i := int32(0); v_i < 1024; v_i++ {
        v_k = (v_i + 1)
        for (v_k <= 1024) {
            r[v_k] += a[v_i]
            v_k += (v_k & (-v_k))
        }
    }
    v_s = 0
    for v_i := int32(0); v_i < 1024; v_i++ {
        v_k = ((4 * b[v_i]) + 1)
        for (v_k > 0) {
            v_s += r[v_k]
            v_k -= (v_k & (-v_k))
        }
    }
    return v_s
}

// Disjoint-set union with path halving
//go:wasmexport task104
func task104() int32 {
    var v_components int32
    var v_p int32
    var v_q int32
    for v_i := int32(0); v_i < 256; v_i++ {
        r[v_i] = v_i
    }
    v_components = 256
    for v_k := int32(0); v_k < 512; v_k++ {
        v_p = a[v_k]
        v_q = b[v_k]
        for (v_p != r[v_p]) {
            r[v_p] = r[r[v_p]]
            v_p = r[v_p]
        }
        for (v_q != r[v_q]) {
            r[v_q] = r[r[v_q]]
            v_q = r[v_q]
        }
        if (v_p != v_q) {
            r[v_p] = v_q
            v_components -= 1
        }
    }
    return v_components
}

// Aligned arena packing
//go:wasmexport task105
func task105() int32 {
    var v_offset int32
    var v_size int32
    v_offset = 0
    for v_j := int32(0); v_j < 4096; v_j++ {
        v_size = (1 << (b[v_j] & 7))
        v_offset = (((v_offset + v_size) - 1) & (-v_size))
        v_offset += (a[v_j] + 1)
    }
    return v_offset
}

// Linear probing table
//go:wasmexport task106
func task106() int32 {
    var v_probes int32
    var v_key int32
    var v_p int32
    for v_i := int32(0); v_i < 2048; v_i++ {
        r[v_i] = (-1)
    }
    v_probes = 0
    for v_j := int32(0); v_j < 1536; v_j++ {
        v_key = ((256 * a[v_j]) + b[v_j])
        v_p = (v_key & 2047)
        for ((r[v_p] >= 0) && (r[v_p] != v_key)) {
            v_p = ((v_p + 1) & 2047)
            v_probes += 1
        }
        r[v_p] = v_key
    }
    return v_probes
}

// Binary heap insertion
//go:wasmexport task107
func task107() int32 {
    var v_steps int32
    var v_k int32
    var v_p int32
    v_steps = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_k = v_i
        for (v_k > 0) {
            v_p = ((v_k - 1) / 2)
            if (r[v_p] <= a[v_i]) {
                break
            }
            r[v_k] = r[v_p]
            v_k = v_p
            v_steps += 1
        }
        r[v_k] = a[v_i]
    }
    return v_steps
}

// Busy interval coverage
//go:wasmexport task108
func task108() int32 {
    var v_active int32
    var v_peak int32
    for v_i := int32(0); v_i < 512; v_i++ {
        r[v_i] = 0
    }
    for v_i := int32(0); v_i < 2048; v_i++ {
        r[a[v_i]] += 1
        r[((a[v_i] + b[v_i]) + 1)] -= 1
    }
    v_active = 0
    v_peak = 0
    for v_i := int32(0); v_i < 512; v_i++ {
        v_active += r[v_i]
        v_peak = max(v_peak, v_active)
    }
    return v_peak
}

// Token bucket admissions
//go:wasmexport task109
func task109() int32 {
    var v_tokens int32
    var v_accepted int32
    v_tokens = 1024
    v_accepted = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_tokens = min(1024, (v_tokens + (b[v_i] >> 1)))
        if (v_tokens >= a[v_i]) {
            v_tokens -= a[v_i]
            v_accepted += 1
        }
    }
    return v_accepted
}

// Binary cellular automaton step
//go:wasmexport task110
func task110() int32 {
    var v_s int32
    var v_k int32
    var v_n int32
    var v_alive int32
    v_s = 0
    for v_j := int32(1); v_j < 63; v_j++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            v_k = ((v_j * 64) + v_i)
            v_n = 0
            for v_y0 := int32(0); v_y0 < 3; v_y0++ {
                for v_x0 := int32(0); v_x0 < 3; v_x0++ {
                    v_n += (a[(((v_k - 65) + (64 * v_y0)) + v_x0)] & 1)
                }
            }
            v_alive = (a[v_k] & 1)
            v_n -= v_alive
            if ((v_n == 3) || ((v_n == 2) && (v_alive == 1))) {
                v_s += 1
            }
        }
    }
    return v_s
}

// Conway-style sandpile redistribution
//go:wasmexport task111
func task111() int32 {
    var v_s int32
    var v_k int32
    for v_i := int32(0); v_i < 4096; v_i++ {
        r[v_i] = (a[v_i] & 7)
    }
    v_s = 0
    for v_j := int32(1); v_j < 63; v_j++ {
        for v_i := int32(1); v_i < 63; v_i++ {
            v_k = ((v_j * 64) + v_i)
            if (r[v_k] > 3) {
                r[v_k] -= 4
                r[(v_k - 64)] += 1
                r[(v_k + 64)] += 1
                r[(v_k - 1)] += 1
                r[(v_k + 1)] += 1
                v_s += 1
            }
        }
    }
    return v_s
}

// Inventory reorder policy
//go:wasmexport task112
func task112() int32 {
    var v_stock int32
    var v_cost int32
    var v_demand int32
    var v_lost int32
    v_stock = 340
    v_cost = 0
    for v_i := int32(0); v_i < 4096; v_i++ {
        if (v_stock < 56) {
            v_stock += 200
            v_cost += 20
        }
        v_demand = (a[v_i] & 63)
        v_lost = max(0, (v_demand - v_stock))
        v_stock = max(0, (v_stock - v_demand))
        v_cost += ((v_lost * 5) + (v_stock / 16))
    }
    return v_cost
}

// Reservoir spill and discharge
//go:wasmexport task113
func task113() float64 {
    var v_level float64
    var v_spill float64
    v_level = 0.25
    v_spill = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_level += (0.12 * x[v_i])
        v_spill += max(0.0, (v_level - 1.0))
        v_level = max(0.0, (min(v_level, 1.0) - (y[v_i] * 0.1)))
    }
    return (v_spill + v_level)
}

// Traffic cellular rule
//go:wasmexport task114
func task114() int32 {
    var v_moves int32
    var v_k int32
    for v_i := int32(0); v_i < 1024; v_i++ {
        r[v_i] = (a[v_i] & 1)
    }
    v_moves = 0
    for v_j := int32(0); v_j < 12; v_j++ {
        for v_i := int32(0); v_i < 1024; v_i++ {
            t[v_i] = 0
        }
        for v_i := int32(0); v_i < 1024; v_i++ {
            if (r[v_i] == 1) {
                v_k = ((v_i + 1) & 1023)
                if (r[v_k] == 0) {
                    t[v_k] = 1
                    v_moves += 1
                } else {
                    t[v_i] = 1
                }
            }
        }
        for v_i := int32(0); v_i < 1024; v_i++ {
            r[v_i] = t[v_i]
        }
    }
    return v_moves
}

// PID tracking controller
//go:wasmexport task115
func task115() float64 {
    var v_value float64
    var v_prior float64
    var v_integral float64
    var v_total float64
    var v_diff float64
    v_value = 0.0
    v_prior = 0.0
    v_integral = 0.0
    v_total = 0.0
    for v_i := int32(0); v_i < 4096; v_i++ {
        v_diff = (x[v_i] - v_value)
        v_integral = max((-1.0), min((v_integral + v_diff), 1.0))
        v_value += (((0.17 * v_diff) + (0.006 * v_integral)) + (0.03 * (v_diff - v_prior)))
        v_prior = v_diff
        v_total += (v_diff * v_diff)
    }
    return v_total
}

// Bresenham line rasterization
//go:wasmexport task116
func task116() int32 {
    var v_s int32
    var v_x0 int32
    var v_y0 int32
    var v_dx int32
    var v_dy int32
    var v_err int32
    var v_twice int32
    v_s = 0
    for v_i := int32(0); v_i < 256; v_i++ {
        v_x0 = 0
        v_y0 = 0
        v_dx = a[v_i]
        v_dy = (-b[v_i])
        v_err = (v_dx + v_dy)
        for ((v_x0 < v_dx) || (v_y0 < (-v_dy))) {
            v_twice = (2 * v_err)
            if (v_twice >= v_dy) {
                v_err += v_dy
                v_x0 += 1
            }
            if (v_twice <= v_dx) {
                v_err += v_dx
                v_y0 += 1
            }
            v_s += (v_x0 ^ v_y0)
        }
    }
    return v_s
}

// Greedy delivery tour
//go:wasmexport task117
func task117() int32 {
    var v_s int32
    var v_curr int32
    var v_nearest int32
    var v_chosen int32
    var v_dist int32
    for v_i := int32(0); v_i < 96; v_i++ {
        r[v_i] = 0
    }
    v_s = 0
    v_curr = 0
    r[0] = 1
    for v_j := int32(1); v_j < 96; v_j++ {
        v_nearest = 1000
        v_chosen = 0
        for v_k := int32(0); v_k < 96; v_k++ {
            if (r[v_k] == 0) {
                v_dist = (absI((a[v_curr] - a[v_k])) + absI((b[v_curr] - b[v_k])))
                if (v_dist < v_nearest) {
                    v_nearest = v_dist
                    v_chosen = v_k
                }
            }
        }
        r[v_chosen] = 1
        v_curr = v_chosen
        v_s += v_nearest
    }
    return v_s
}

// Particle lifetime recycling
//go:wasmexport task118
func task118() int32 {
    var v_n int32
    v_n = 0
    for v_i := int32(0); v_i < 2048; v_i++ {
        r[v_i] = a[v_i]
    }
    for v_j := int32(0); v_j < 16; v_j++ {
        for v_i := int32(0); v_i < 2048; v_i++ {
            r[v_i] -= 9
            if (r[v_i] < 0) {
                r[v_i] += (b[v_i] + 16)
                v_n += 1
            }
        }
    }
    return v_n
}

// Capacity-constrained bin packing
//go:wasmexport task119
func task119() int32 {
    var v_used int32
    var v_size int32
    var v_j int32
    v_used = 0
    for v_i := int32(0); v_i < 384; v_i++ {
        v_size = (1 + (a[v_i] & 127))
        v_j = 0
        for ((v_j < v_used) && ((r[v_j] + v_size) > 256)) {
            v_j += 1
        }
        if (v_j == v_used) {
            r[v_j] = 0
            v_used += 1
        }
        r[v_j] += v_size
    }
    return v_used
}
