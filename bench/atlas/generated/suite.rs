#![allow(unused_parens,unused_mut,unused_assignments,unused_variables)]
static mut A: [i32;4096] = [0;4096];
static mut B: [i32;4096] = [0;4096];
static mut R: [i32;4096] = [0;4096];
static mut T: [i32;4096] = [0;4096];
static mut X: [f64;4096] = [0.0;4096];
static mut Y: [f64;4096] = [0.0;4096];
static mut Z: [f64;4096] = [0.0;4096];
static mut W: [f64;4096] = [0.0;4096];
#[no_mangle]
pub unsafe extern "C" fn ptr(i:i32)->*mut u8{match i{0=>core::ptr::addr_of_mut!(A).cast(),1=>core::ptr::addr_of_mut!(B).cast(),2=>core::ptr::addr_of_mut!(R).cast(),3=>core::ptr::addr_of_mut!(T).cast(),4=>core::ptr::addr_of_mut!(X).cast(),5=>core::ptr::addr_of_mut!(Y).cast(),6=>core::ptr::addr_of_mut!(Z).cast(),7=>core::ptr::addr_of_mut!(W).cast(),_=>core::ptr::null_mut()}}

// Sum of observations
#[no_mangle]
pub unsafe extern "C" fn task0() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_s += a[(v_i) as usize];
    }
    return v_s;
}

// Minimum and maximum span
#[no_mangle]
pub unsafe extern "C" fn task1() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_lo: i32 = 0;
    let mut v_hi: i32 = 0;
    v_lo = 255;
    v_hi = 0;
    for v_i in (0 as i32)..4096 {
        v_lo = core::cmp::min(v_lo, a[(v_i) as usize]);
        v_hi = core::cmp::max(v_hi, a[(v_i) as usize]);
    }
    return (v_hi - v_lo);
}

// Squared error
#[no_mangle]
pub unsafe extern "C" fn task2() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    let mut v_d: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_d = (a[(v_i) as usize] - b[(v_i) as usize]);
        v_s += (v_d * v_d);
    }
    return v_s;
}

// Mean absolute deviation
#[no_mangle]
pub unsafe extern "C" fn task3() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_avg: i32 = 0;
    let mut v_m: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_s += a[(v_i) as usize];
    }
    v_avg = (v_s / 4096);
    v_m = 0;
    for v_i in (0 as i32)..4096 {
        v_m += ((a[(v_i) as usize] - v_avg)).abs();
    }
    return v_m;
}

// Most frequent byte
#[no_mangle]
pub unsafe extern "C" fn task4() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_k: i32 = 0;
    for v_i in (0 as i32)..256 {
        r[(v_i) as usize] = 0;
    }
    for v_i in (0 as i32)..4096 {
        r[(a[(v_i) as usize]) as usize] += 1;
    }
    v_k = 0;
    for v_i in (1 as i32)..256 {
        if (r[(v_i) as usize] > r[(v_k) as usize]) {
            v_k = v_i;
        }
    }
    return v_k;
}

// Online variance
#[no_mangle]
pub unsafe extern "C" fn task5() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_mean: f64 = 0.0;
    let mut v_s: f64 = 0.0;
    let mut v_d: f64 = 0.0;
    v_mean = 0.0f64;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_d = (x[(v_i) as usize] - v_mean);
        v_mean += (v_d / ((v_i + 1) as f64));
        v_s += (v_d * (x[(v_i) as usize] - v_mean));
    }
    return (v_s / 4095.0f64);
}

// Covariance
#[no_mangle]
pub unsafe extern "C" fn task6() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_mx: f64 = 0.0;
    let mut v_my: f64 = 0.0;
    let mut v_s: f64 = 0.0;
    v_mx = 0.0f64;
    v_my = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_mx += x[(v_i) as usize];
        v_my += y[(v_i) as usize];
    }
    v_mx /= 4096.0f64;
    v_my /= 4096.0f64;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_s += ((x[(v_i) as usize] - v_mx) * (y[(v_i) as usize] - v_my));
    }
    return (v_s / 4095.0f64);
}

// Weighted mean
#[no_mangle]
pub unsafe extern "C" fn task7() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_v: f64 = 0.0;
    let mut v_mass: f64 = 0.0;
    v_v = 0.0f64;
    v_mass = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_mass += y[(v_i) as usize];
        v_v += (x[(v_i) as usize] * y[(v_i) as usize]);
    }
    return (v_v / (v_mass).max(1e-06f64));
}

// Root mean square
#[no_mangle]
pub unsafe extern "C" fn task8() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_power: f64 = 0.0;
    v_power = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_power += (x[(v_i) as usize] * x[(v_i) as usize]);
    }
    return ((v_power / 4096.0f64)).sqrt();
}

// Pair collision count
#[no_mangle]
pub unsafe extern "C" fn task9() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    for v_i in (0 as i32)..256 {
        r[(v_i) as usize] = 0;
    }
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_s += r[(a[(v_i) as usize]) as usize];
        r[(a[(v_i) as usize]) as usize] += 1;
    }
    return v_s;
}

// Population count by clearing low bits
#[no_mangle]
pub unsafe extern "C" fn task10() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_count: i32 = 0;
    let mut v_v: i32 = 0;
    v_count = 0;
    for v_i in (0 as i32)..4096 {
        v_v = a[(v_i) as usize];
        while (v_v != 0) {
            v_v = (v_v & (v_v - 1));
            v_count += 1;
        }
    }
    return v_count;
}

// Parity folding
#[no_mangle]
pub unsafe extern "C" fn task11() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_v = a[(v_i) as usize];
        v_v ^= (v_v >> 4);
        v_v ^= (v_v >> 2);
        v_v ^= (v_v >> 1);
        v_s += (v_v & 1);
    }
    return v_s;
}

// Decode Gray coordinates
#[no_mangle]
pub unsafe extern "C" fn task12() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_k = a[(v_i) as usize];
        v_k ^= (v_k >> 1);
        v_k ^= (v_k >> 2);
        v_k ^= (v_k >> 4);
        v_s += v_k;
    }
    return v_s;
}

// Morton interleaving
#[no_mangle]
pub unsafe extern "C" fn task13() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    let mut v_u: i32 = 0;
    let mut v_v: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_u = a[(v_i) as usize];
        v_v = b[(v_i) as usize];
        v_u = ((v_u | (v_u << 4)) & 3855);
        v_v = ((v_v | (v_v << 4)) & 3855);
        v_u = ((v_u | (v_u << 2)) & 13107);
        v_v = ((v_v | (v_v << 2)) & 13107);
        v_u = ((v_u | (v_u << 1)) & 21845);
        v_v = ((v_v | (v_v << 1)) & 21845);
        v_s += (v_u | (v_v << 1));
    }
    return v_s;
}

// Longest contiguous low-plane run
#[no_mangle]
pub unsafe extern "C" fn task14() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_best: i32 = 0;
    let mut v_span: i32 = 0;
    v_best = 0;
    v_span = 0;
    for v_i in (0 as i32)..4096 {
        if ((a[(v_i) as usize] & 1) != 0) {
            v_span += 1;
            v_best = core::cmp::max(v_span, v_best);
        } else {
            v_span = 0;
        }
    }
    return v_best;
}

// Pack eight threshold flags
#[no_mangle]
pub unsafe extern "C" fn task15() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    v_s = 0;
    for v_j in (0 as i32)..512 {
        v_k = 0;
        for v_i in (0 as i32)..8 {
            v_k |= ((a[(((v_j * 8) + v_i)) as usize] >> 7) << v_i);
        }
        v_s += v_k;
    }
    return v_s;
}

// Reverse bits within octets
#[no_mangle]
pub unsafe extern "C" fn task16() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_v = a[(v_i) as usize];
        v_v = (((v_v & 85) << 1) | ((v_v >> 1) & 85));
        v_v = (((v_v & 51) << 2) | ((v_v >> 2) & 51));
        v_s += (((v_v & 15) << 4) | (v_v >> 4));
    }
    return v_s;
}

// Hamming distance by nibble table
#[no_mangle]
pub unsafe extern "C" fn task17() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    r[(0) as usize] = 0;
    for v_k in (1 as i32)..16 {
        r[(v_k) as usize] = (r[((v_k >> 1)) as usize] + (v_k & 1));
    }
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_v = (a[(v_i) as usize] ^ b[(v_i) as usize]);
        v_s += (r[((v_v & 15)) as usize] + r[((v_v >> 4)) as usize]);
    }
    return v_s;
}

// Unique values in paged bitsets
#[no_mangle]
pub unsafe extern "C" fn task18() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_n: i32 = 0;
    let mut v_w: i32 = 0;
    let mut v_flag: i32 = 0;
    for v_k in (0 as i32)..16 {
        r[(v_k) as usize] = 0;
    }
    v_n = 0;
    for v_i in (0 as i32)..4096 {
        v_w = (a[(v_i) as usize] >> 4);
        v_flag = (1 << (a[(v_i) as usize] & 15));
        if ((r[(v_w) as usize] & v_flag) == 0) {
            v_n += 1;
            r[(v_w) as usize] |= v_flag;
        }
    }
    return v_n;
}

// Byte transition edges
#[no_mangle]
pub unsafe extern "C" fn task19() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    let mut v_k: i32 = 0;
    v_s = 0;
    for v_j in (1 as i32)..4096 {
        v_v = ((a[(v_j) as usize] << 1) | (a[((v_j - 1)) as usize] >> 7));
        v_k = ((v_v ^ a[(v_j) as usize]) & 255);
        v_k = (v_k - ((v_k >> 1) & 85));
        v_k = ((v_k & 51) + ((v_k >> 2) & 51));
        v_s += ((v_k + (v_k >> 4)) & 15);
    }
    return v_s;
}

// Sort blocks by insertion
#[no_mangle]
pub unsafe extern "C" fn task20() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    let mut v_k: i32 = 0;
    v_s = 0;
    for v_j in (0 as i32)..64 {
        for v_i in (0 as i32)..64 {
            v_v = a[(((v_j * 64) + v_i)) as usize];
            v_k = v_i;
            while ((v_k > 0) && (r[((v_k - 1)) as usize] > v_v)) {
                r[(v_k) as usize] = r[((v_k - 1)) as usize];
                v_k -= 1;
            }
            r[(v_k) as usize] = v_v;
        }
        for v_i in (0 as i32)..64 {
            v_s += (r[(v_i) as usize] * (v_i + 1));
        }
    }
    return v_s;
}

// Counting sort with rank checksum
#[no_mangle]
pub unsafe extern "C" fn task21() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    for v_i in (0 as i32)..256 {
        r[(v_i) as usize] = 0;
    }
    for v_i in (0 as i32)..4096 {
        r[(a[(v_i) as usize]) as usize] += 1;
    }
    v_s = 0;
    v_k = 1;
    for v_i in (0 as i32)..256 {
        for v_j in (0 as i32)..r[(v_i) as usize] {
            v_s += (v_i * v_k);
            v_k += 1;
        }
    }
    return v_s;
}

// Shell sort
#[no_mangle]
pub unsafe extern "C" fn task22() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_gap: i32 = 0;
    let mut v_value: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_s: i32 = 0;
    for v_i in (0 as i32)..1024 {
        r[(v_i) as usize] = a[(v_i) as usize];
    }
    v_gap = 512;
    while (v_gap > 0) {
        for v_i in (v_gap as i32)..1024 {
            v_value = r[(v_i) as usize];
            v_k = v_i;
            while ((v_k >= v_gap) && (r[((v_k - v_gap)) as usize] > v_value)) {
                r[(v_k) as usize] = r[((v_k - v_gap)) as usize];
                v_k -= v_gap;
            }
            r[(v_k) as usize] = v_value;
        }
        v_gap = (v_gap / 2);
    }
    v_s = 0;
    for v_i in (0 as i32)..1024 {
        v_s += (r[(v_i) as usize] * v_i);
    }
    return v_s;
}

// Binary lower bound
#[no_mangle]
pub unsafe extern "C" fn task23() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    let mut v_l: i32 = 0;
    let mut v_h: i32 = 0;
    let mut v_q: i32 = 0;
    r[(0) as usize] = 0;
    for v_i in (1 as i32)..4096 {
        r[(v_i) as usize] = (r[((v_i - 1)) as usize] + (a[(v_i) as usize] & 3));
    }
    v_s = 0;
    for v_j in (0 as i32)..512 {
        v_v = (b[(v_j) as usize] * 24);
        v_l = 0;
        v_h = 4096;
        while (v_l < v_h) {
            v_q = ((v_l + v_h) / 2);
            if (r[(v_q) as usize] < v_v) {
                v_l = (v_q + 1);
            } else {
                v_h = v_q;
            }
        }
        v_s += v_l;
    }
    return v_s;
}

// Two-way merge
#[no_mangle]
pub unsafe extern "C" fn task24() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let t = &mut *core::ptr::addr_of_mut!(T);
    let mut v_p: i32 = 0;
    let mut v_q: i32 = 0;
    let mut v_s: i32 = 0;
    r[(0) as usize] = 0;
    t[(0) as usize] = 0;
    for v_i in (1 as i32)..2048 {
        r[(v_i) as usize] = (r[((v_i - 1)) as usize] + (a[(v_i) as usize] & 3));
        t[(v_i) as usize] = (t[((v_i - 1)) as usize] + (b[(v_i) as usize] & 3));
    }
    v_p = 0;
    v_q = 0;
    v_s = 0;
    for v_k in (0 as i32)..4096 {
        if ((v_q >= 2048) || ((v_p < 2048) && (r[(v_p) as usize] <= t[(v_q) as usize]))) {
            v_s += (r[(v_p) as usize] * (v_k & 63));
            v_p += 1;
        } else {
            v_s += (t[(v_q) as usize] * (v_k & 63));
            v_q += 1;
        }
    }
    return v_s;
}

// Stable two-bin partition
#[no_mangle]
pub unsafe extern "C" fn task25() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_k: i32 = 0;
    let mut v_s: i32 = 0;
    v_k = 0;
    for v_i in (0 as i32)..4096 {
        if (a[(v_i) as usize] < 128) {
            r[(v_k) as usize] = a[(v_i) as usize];
            v_k += 1;
        }
    }
    for v_i in (0 as i32)..4096 {
        if (a[(v_i) as usize] >= 128) {
            r[(v_k) as usize] = a[(v_i) as usize];
            v_k += 1;
        }
    }
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_s += (r[(v_i) as usize] * (v_i & 31));
    }
    return v_s;
}

// Streaming top eight
#[no_mangle]
pub unsafe extern "C" fn task26() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_v: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_s: i32 = 0;
    for v_i in (0 as i32)..8 {
        r[(v_i) as usize] = (-1);
    }
    for v_i in (0 as i32)..4096 {
        v_v = ((a[(v_i) as usize] * 256) + b[(v_i) as usize]);
        if (v_v > r[(7) as usize]) {
            v_k = 7;
            while ((v_k > 0) && (v_v > r[((v_k - 1)) as usize])) {
                r[(v_k) as usize] = r[((v_k - 1)) as usize];
                v_k -= 1;
            }
            r[(v_k) as usize] = v_v;
        }
    }
    v_s = 0;
    for v_rank in (0 as i32)..8 {
        v_s += r[(v_rank) as usize];
    }
    return v_s;
}

// Nearest neighbour on a number line
#[no_mangle]
pub unsafe extern "C" fn task27() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    let mut v_d: i32 = 0;
    v_s = 0;
    for v_j in (0 as i32)..128 {
        v_d = 256;
        for v_i in (0 as i32)..512 {
            v_d = core::cmp::min(v_d, ((a[(v_i) as usize] - b[(v_j) as usize])).abs());
        }
        v_s += v_d;
    }
    return v_s;
}

// First match for each search key
#[no_mangle]
pub unsafe extern "C" fn task28() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    let mut v_i: i32 = 0;
    v_s = 0;
    for v_j in (0 as i32)..128 {
        v_i = 0;
        while ((v_i < 512) && (a[(v_i) as usize] != b[(v_j) as usize])) {
            v_i += 1;
        }
        v_s += v_i;
    }
    return v_s;
}

// Tournament selection
#[no_mangle]
pub unsafe extern "C" fn task29() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_n: i32 = 0;
    let mut v_p: i32 = 0;
    let mut v_q: i32 = 0;
    for v_i in (0 as i32)..4096 {
        r[(v_i) as usize] = v_i;
    }
    v_n = 4096;
    while (v_n > 1) {
        v_n = (v_n / 2);
        for v_i in (0 as i32)..v_n {
            v_p = r[((v_i * 2)) as usize];
            v_q = r[(((v_i * 2) + 1)) as usize];
            if (((a[(v_p) as usize] * 3) + b[(v_p) as usize]) >= ((a[(v_q) as usize] * 3) + b[(v_q) as usize])) {
                r[(v_i) as usize] = v_p;
            } else {
                r[(v_i) as usize] = v_q;
            }
        }
    }
    return r[(0) as usize];
}

// Run-length encoder size
#[no_mangle]
pub unsafe extern "C" fn task30() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_prev: i32 = 0;
    let mut v_span: i32 = 0;
    let mut v_size: i32 = 0;
    let mut v_v: i32 = 0;
    v_prev = (-1);
    v_span = 0;
    v_size = 0;
    for v_i in (0 as i32)..4096 {
        v_v = (a[(v_i) as usize] >> 6);
        if ((v_prev != v_v) || (v_span == 255)) {
            v_size += 2;
            v_span = 0;
        }
        v_span += 1;
        v_prev = v_v;
    }
    return v_size;
}

// Expand short runs
#[no_mangle]
pub unsafe extern "C" fn task31() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_p: i32 = 0;
    let mut v_s: i32 = 0;
    v_p = 0;
    for v_i in (0 as i32)..512 {
        for v_j in (0 as i32)..(1 + (b[(v_i) as usize] & 7)) {
            r[(v_p) as usize] = a[(v_i) as usize];
            v_p += 1;
        }
    }
    v_s = 0;
    for v_k in (0 as i32)..v_p {
        v_s += (r[(v_k) as usize] * (v_k & 15));
    }
    return v_s;
}

// Delta decode byte stream
#[no_mangle]
pub unsafe extern "C" fn task32() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_v: i32 = 0;
    let mut v_s: i32 = 0;
    v_v = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_v = ((v_v + a[(v_i) as usize]) & 255);
        v_s += v_v;
    }
    return v_s;
}

// UTF-8 leading-byte classes
#[no_mangle]
pub unsafe extern "C" fn task33() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_v = a[(v_i) as usize];
        if (v_v < 128) {
            v_s += 1;
        } else {
            if ((v_v >= 194) && (v_v <= 223)) {
                v_s += 2;
            } else {
                if ((v_v >= 224) && (v_v <= 239)) {
                    v_s += 3;
                } else {
                    if ((v_v >= 240) && (v_v <= 244)) {
                        v_s += 4;
                    }
                }
            }
        }
    }
    return v_s;
}

// Bracket depth and missing closes
#[no_mangle]
pub unsafe extern "C" fn task34() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_depth: i32 = 0;
    let mut v_peak: i32 = 0;
    let mut v_k: i32 = 0;
    v_depth = 0;
    v_peak = 0;
    for v_i in (0 as i32)..4096 {
        v_k = (a[(v_i) as usize] & 15);
        if (v_k < 3) {
            v_depth += 1;
        } else {
            if (v_k < 6) {
                v_depth = core::cmp::max(0, (v_depth - 1));
            }
        }
        v_peak = core::cmp::max(v_peak, v_depth);
    }
    return ((v_peak * 4097) + v_depth);
}

// Longest text line
#[no_mangle]
pub unsafe extern "C" fn task35() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_k: i32 = 0;
    let mut v_best: i32 = 0;
    v_k = 0;
    v_best = 0;
    for v_i in (0 as i32)..4096 {
        if ((a[(v_i) as usize] & 31) == 10) {
            v_best = core::cmp::max(v_k, v_best);
            v_k = 0;
        } else {
            v_k += 1;
        }
    }
    return core::cmp::max(v_k, v_best);
}

// ASCII case folding
#[no_mangle]
pub unsafe extern "C" fn task36() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_ch: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_ch = a[(v_i) as usize];
        if ((v_ch >= 97) && (v_ch <= 122)) {
            v_ch -= 32;
        }
        v_s += v_ch;
    }
    return v_s;
}

// Normalize line endings
#[no_mangle]
pub unsafe extern "C" fn task37() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_v: i32 = 0;
    v_s = 0;
    v_k = 0;
    while (v_k < 4096) {
        v_v = (a[(v_k) as usize] & 31);
        if (v_v == 13) {
            v_v = 10;
            if (((v_k + 1) < 4096) && ((a[((v_k + 1)) as usize] & 31) == 10)) {
                v_k += 1;
            }
        }
        v_s += v_v;
        v_k += 1;
    }
    return v_s;
}

// Count separators outside quotes
#[no_mangle]
pub unsafe extern "C" fn task38() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_inside: i32 = 0;
    let mut v_s: i32 = 0;
    let mut v_ch: i32 = 0;
    v_inside = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_ch = (a[(v_i) as usize] & 63);
        if (v_ch == 34) {
            v_inside = (1 - v_inside);
        }
        if ((v_ch == 44) && (v_inside == 0)) {
            v_s += 1;
        }
    }
    return v_s;
}

// Count ASCII word starts
#[no_mangle]
pub unsafe extern "C" fn task39() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_word: i32 = 0;
    let mut v_n: i32 = 0;
    let mut v_v: i32 = 0;
    v_word = 0;
    v_n = 0;
    for v_i in (0 as i32)..4096 {
        v_v = (a[(v_i) as usize] & 127);
        if (((v_v >= 65) && (v_v <= 90)) || ((v_v >= 97) && (v_v <= 122))) {
            if (v_word == 0) {
                v_n += 1;
            }
            v_word = 1;
        } else {
            v_word = 0;
        }
    }
    return v_n;
}

// Cheapest monotone grid path
#[no_mangle]
pub unsafe extern "C" fn task40() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    r[(0) as usize] = a[(0) as usize];
    for v_i in (1 as i32)..64 {
        r[(v_i) as usize] = (r[((v_i - 1)) as usize] + a[(v_i) as usize]);
    }
    for v_j in (1 as i32)..64 {
        r[(0) as usize] += a[((v_j * 64)) as usize];
        for v_k in (1 as i32)..64 {
            r[(v_k) as usize] = (core::cmp::min(r[(v_k) as usize], r[((v_k - 1)) as usize]) + a[(((v_j * 64) + v_k)) as usize]);
        }
    }
    return r[(63) as usize];
}

// Levenshtein distance
#[no_mangle]
pub unsafe extern "C" fn task41() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_old: i32 = 0;
    let mut v_swap: i32 = 0;
    let mut v_diff: i32 = 0;
    for v_j in (0 as i32)..129 {
        r[(v_j) as usize] = v_j;
    }
    for v_i in (1 as i32)..129 {
        v_old = r[(0) as usize];
        r[(0) as usize] = v_i;
        for v_j in (1 as i32)..129 {
            v_swap = r[(v_j) as usize];
            v_diff = 0;
            if (a[((v_i - 1)) as usize] != b[((v_j - 1)) as usize]) {
                v_diff = 1;
            }
            r[(v_j) as usize] = core::cmp::min((r[((v_j - 1)) as usize] + 1), core::cmp::min((v_swap + 1), (v_old + v_diff)));
            v_old = v_swap;
        }
    }
    return r[(128) as usize];
}

// Longest common subsequence
#[no_mangle]
pub unsafe extern "C" fn task42() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_old: i32 = 0;
    let mut v_v: i32 = 0;
    for v_i in (0 as i32)..129 {
        r[(v_i) as usize] = 0;
    }
    for v_i in (0 as i32)..128 {
        v_old = 0;
        for v_j in (1 as i32)..129 {
            v_v = r[(v_j) as usize];
            if ((a[(v_i) as usize] % 16) == (b[((v_j - 1)) as usize] % 16)) {
                r[(v_j) as usize] = (v_old + 1);
            } else {
                r[(v_j) as usize] = core::cmp::max(r[(v_j) as usize], r[((v_j - 1)) as usize]);
            }
            v_old = v_v;
        }
    }
    return r[(128) as usize];
}

// Zero-one knapsack
#[no_mangle]
pub unsafe extern "C" fn task43() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_weight: i32 = 0;
    let mut v_k: i32 = 0;
    for v_i in (0 as i32)..257 {
        r[(v_i) as usize] = 0;
    }
    for v_j in (0 as i32)..96 {
        v_weight = (1 + (a[(v_j) as usize] & 31));
        v_k = 256;
        while (v_k >= v_weight) {
            r[(v_k) as usize] = core::cmp::max(r[(v_k) as usize], (r[((v_k - v_weight)) as usize] + b[(v_j) as usize]));
            v_k -= 1;
        }
    }
    return r[(256) as usize];
}

// Increasing subsequence length
#[no_mangle]
pub unsafe extern "C" fn task44() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_k: i32 = 0;
    v_k = 0;
    for v_i in (0 as i32)..256 {
        r[(v_i) as usize] = 1;
        for v_j in (0 as i32)..v_i {
            if (a[(v_i) as usize] > a[(v_j) as usize]) {
                r[(v_i) as usize] = core::cmp::max(r[(v_i) as usize], (r[(v_j) as usize] + 1));
            }
        }
        v_k = core::cmp::max(v_k, r[(v_i) as usize]);
    }
    return v_k;
}

// Breadth-first search depths
#[no_mangle]
pub unsafe extern "C" fn task45() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let t = &mut *core::ptr::addr_of_mut!(T);
    let mut v_start: i32 = 0;
    let mut v_end: i32 = 0;
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    for v_i in (0 as i32)..64 {
        r[(v_i) as usize] = (-1);
    }
    r[(0) as usize] = 0;
    t[(0) as usize] = 0;
    v_start = 0;
    v_end = 1;
    v_s = 0;
    while (v_start < v_end) {
        v_v = t[(v_start) as usize];
        v_start += 1;
        for v_k in (0 as i32)..64 {
            if ((a[(((v_v * 64) + v_k)) as usize] < 19) && (r[(v_k) as usize] < 0)) {
                r[(v_k) as usize] = (r[(v_v) as usize] + 1);
                t[(v_end) as usize] = v_k;
                v_end += 1;
                v_s += r[(v_k) as usize];
            }
        }
    }
    return v_s;
}

// All-pairs shortest paths
#[no_mangle]
pub unsafe extern "C" fn task46() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_p: i32 = 0;
    let mut v_s: i32 = 0;
    for v_i in (0 as i32)..1024 {
        r[(v_i) as usize] = (a[(v_i) as usize] + 1);
    }
    for v_i in (0 as i32)..32 {
        r[((v_i * 33)) as usize] = 0;
    }
    for v_k in (0 as i32)..32 {
        for v_i in (0 as i32)..32 {
            for v_j in (0 as i32)..32 {
                v_p = ((v_i * 32) + v_j);
                r[(v_p) as usize] = core::cmp::min(r[(v_p) as usize], (r[(((v_i * 32) + v_k)) as usize] + r[(((v_k * 32) + v_j)) as usize]));
            }
        }
    }
    v_s = 0;
    for v_i in (0 as i32)..1024 {
        v_s += r[(v_i) as usize];
    }
    return v_s;
}

// Dijkstra on a dense graph
#[no_mangle]
pub unsafe extern "C" fn task47() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let t = &mut *core::ptr::addr_of_mut!(T);
    let mut v_s: i32 = 0;
    let mut v_best: i32 = 0;
    let mut v_v: i32 = 0;
    for v_i in (0 as i32)..64 {
        r[(v_i) as usize] = 100000;
        t[(v_i) as usize] = 0;
    }
    r[(0) as usize] = 0;
    v_s = 0;
    for v_j in (0 as i32)..64 {
        v_best = 100001;
        v_v = 0;
        for v_k in (0 as i32)..64 {
            if ((t[(v_k) as usize] == 0) && (r[(v_k) as usize] < v_best)) {
                v_v = v_k;
                v_best = r[(v_k) as usize];
            }
        }
        v_s += v_best;
        t[(v_v) as usize] = 1;
        for v_k in (0 as i32)..64 {
            r[(v_k) as usize] = core::cmp::min(r[(v_k) as usize], ((v_best + a[(((v_v * 64) + v_k)) as usize]) + 1));
        }
    }
    return v_s;
}

// Minimum spanning tree cost
#[no_mangle]
pub unsafe extern "C" fn task48() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let t = &mut *core::ptr::addr_of_mut!(T);
    let mut v_s: i32 = 0;
    let mut v_v: i32 = 0;
    let mut v_best: i32 = 0;
    for v_i in (0 as i32)..64 {
        r[(v_i) as usize] = 500;
        t[(v_i) as usize] = 0;
    }
    r[(0) as usize] = 0;
    v_s = 0;
    for v_j in (0 as i32)..64 {
        v_v = 0;
        v_best = 501;
        for v_i in (0 as i32)..64 {
            if ((t[(v_i) as usize] == 0) && (r[(v_i) as usize] < v_best)) {
                v_best = r[(v_i) as usize];
                v_v = v_i;
            }
        }
        v_s += v_best;
        t[(v_v) as usize] = 1;
        for v_i in (0 as i32)..64 {
            r[(v_i) as usize] = core::cmp::min(r[(v_i) as usize], a[(((core::cmp::min(v_i, v_v) * 64) + core::cmp::max(v_i, v_v))) as usize]);
        }
    }
    return v_s;
}

// Matrix-chain multiplication cost
#[no_mangle]
pub unsafe extern "C" fn task49() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_j: i32 = 0;
    let mut v_value: i32 = 0;
    let mut v_c: i32 = 0;
    for v_i in (0 as i32)..32 {
        r[(((32 * v_i) + v_i)) as usize] = 0;
    }
    for v_size in (1 as i32)..32 {
        for v_i in (0 as i32)..(32 - v_size) {
            v_j = (v_i + v_size);
            v_value = 1000000000;
            for v_k in (v_i as i32)..v_j {
                v_c = (((a[(v_i) as usize] + 1) * (a[((v_k + 1)) as usize] + 1)) * (a[((v_j + 1)) as usize] + 1));
                v_value = core::cmp::min(v_value, ((r[(((32 * v_i) + v_k)) as usize] + r[(((32 * (v_k + 1)) + v_j)) as usize]) + v_c));
            }
            r[(((32 * v_i) + v_j)) as usize] = v_value;
        }
    }
    return r[(31) as usize];
}

// 3 × 3 Gaussian blur
#[no_mangle]
pub unsafe extern "C" fn task50() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_mid: i32 = 0;
    let mut v_up: i32 = 0;
    let mut v_down: i32 = 0;
    v_s = 0;
    for v_j in (1 as i32)..63 {
        for v_i in (1 as i32)..63 {
            v_k = ((v_j * 64) + v_i);
            v_mid = ((a[((v_k - 1)) as usize] + (2 * a[(v_k) as usize])) + a[((v_k + 1)) as usize]);
            v_up = ((a[((v_k - 65)) as usize] + (2 * a[((v_k - 64)) as usize])) + a[((v_k - 63)) as usize]);
            v_down = ((a[((v_k + 63)) as usize] + (2 * a[((v_k + 64)) as usize])) + a[((v_k + 65)) as usize]);
            v_s += ((((2 * v_mid) + v_up) + v_down) / 16);
        }
    }
    return v_s;
}

// Sobel edge magnitude
#[no_mangle]
pub unsafe extern "C" fn task51() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_dx: i32 = 0;
    let mut v_dy: i32 = 0;
    v_s = 0;
    for v_j in (1 as i32)..63 {
        for v_i in (1 as i32)..63 {
            v_k = ((v_j * 64) + v_i);
            v_dx = (((((a[((v_k - 63)) as usize] + (2 * a[((v_k + 1)) as usize])) + a[((v_k + 65)) as usize]) - a[((v_k - 65)) as usize]) - (2 * a[((v_k - 1)) as usize])) - a[((v_k + 63)) as usize]);
            v_dy = (((((a[((v_k + 63)) as usize] + (2 * a[((v_k + 64)) as usize])) + a[((v_k + 65)) as usize]) - a[((v_k - 65)) as usize]) - (2 * a[((v_k - 64)) as usize])) - a[((v_k - 63)) as usize]);
            v_s += ((v_dx).abs() + (v_dy).abs());
        }
    }
    return v_s;
}

// Cross-shaped median filter
#[no_mangle]
pub unsafe extern "C" fn task52() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_temp: i32 = 0;
    v_s = 0;
    for v_j in (1 as i32)..63 {
        for v_i in (1 as i32)..63 {
            v_k = ((v_j * 64) + v_i);
            r[(0) as usize] = a[(v_k) as usize];
            r[(1) as usize] = a[((v_k - 1)) as usize];
            r[(2) as usize] = a[((v_k + 1)) as usize];
            r[(3) as usize] = a[((v_k - 64)) as usize];
            r[(4) as usize] = a[((v_k + 64)) as usize];
            for v_p in (0 as i32)..3 {
                for v_q in ((v_p + 1) as i32)..5 {
                    if (r[(v_p) as usize] > r[(v_q) as usize]) {
                        v_temp = r[(v_p) as usize];
                        r[(v_p) as usize] = r[(v_q) as usize];
                        r[(v_q) as usize] = v_temp;
                    }
                }
            }
            v_s += r[(2) as usize];
        }
    }
    return v_s;
}

// Morphological gradient
#[no_mangle]
pub unsafe extern "C" fn task53() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_i: i32 = 0;
    let mut v_lo: i32 = 0;
    let mut v_hi: i32 = 0;
    let mut v_p: i32 = 0;
    v_s = 0;
    for v_row in (1 as i32)..63 {
        for v_col in (1 as i32)..63 {
            v_i = ((v_row * 64) + v_col);
            v_lo = 255;
            v_hi = 0;
            for v_j in (0 as i32)..3 {
                v_p = ((v_i + (v_j * 64)) - 65);
                for v_k in (0 as i32)..3 {
                    v_lo = core::cmp::min(v_lo, a[((v_p + v_k)) as usize]);
                    v_hi = core::cmp::max(v_hi, a[((v_p + v_k)) as usize]);
                }
            }
            v_s += (v_hi - v_lo);
        }
    }
    return v_s;
}

// Alpha compositing
#[no_mangle]
pub unsafe extern "C" fn task54() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    let mut v_alpha: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_alpha = (v_i & 255);
        v_s += ((((a[(v_i) as usize] * v_alpha) + (b[(v_i) as usize] * (255 - v_alpha))) + 127) / 255);
    }
    return v_s;
}

// Error diffusion dithering
#[no_mangle]
pub unsafe extern "C" fn task55() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_count: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_v: i32 = 0;
    let mut v_diff: i32 = 0;
    for v_i in (0 as i32)..4096 {
        r[(v_i) as usize] = a[(v_i) as usize];
    }
    v_count = 0;
    for v_j in (0 as i32)..63 {
        for v_i in (1 as i32)..63 {
            v_k = ((v_j * 64) + v_i);
            v_v = 0;
            if (r[(v_k) as usize] > 127) {
                v_v = 255;
                v_count += 1;
            }
            v_diff = (r[(v_k) as usize] - v_v);
            r[((v_k + 1)) as usize] += ((v_diff * 7) >> 4);
            r[((v_k + 63)) as usize] += ((v_diff * 3) >> 4);
            r[((v_k + 64)) as usize] += ((v_diff * 5) >> 4);
            r[((v_k + 65)) as usize] += (v_diff >> 4);
        }
    }
    return v_count;
}

// RGB to luminance
#[no_mangle]
pub unsafe extern "C" fn task56() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_j: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..1365 {
        v_j = (3 * v_i);
        v_s += ((((77 * a[(v_j) as usize]) + (150 * a[((v_j + 1)) as usize])) + (29 * a[((v_j + 2)) as usize])) >> 8);
    }
    return v_s;
}

// Integral image and box sums
#[no_mangle]
pub unsafe extern "C" fn task57() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_v: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_s: i32 = 0;
    for v_j in (0 as i32)..64 {
        v_v = 0;
        for v_i in (0 as i32)..64 {
            v_k = ((v_j * 64) + v_i);
            v_v += a[(v_k) as usize];
            r[(v_k) as usize] = v_v;
            if (v_j > 0) {
                r[(v_k) as usize] += r[((v_k - 64)) as usize];
            }
        }
    }
    v_s = 0;
    for v_j in (7 as i32)..64 {
        for v_i in (7 as i32)..64 {
            v_k = ((v_j * 64) + v_i);
            v_s += (((r[(v_k) as usize] - r[((v_k - 7)) as usize]) - r[((v_k - 448)) as usize]) + r[((v_k - 455)) as usize]);
        }
    }
    return v_s;
}

// Histogram equalization
#[no_mangle]
pub unsafe extern "C" fn task58() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let t = &mut *core::ptr::addr_of_mut!(T);
    let mut v_total: i32 = 0;
    let mut v_s: i32 = 0;
    for v_i in (0 as i32)..256 {
        r[(v_i) as usize] = 0;
    }
    for v_i in (0 as i32)..4096 {
        r[(a[(v_i) as usize]) as usize] += 1;
    }
    v_total = 0;
    for v_i in (0 as i32)..256 {
        v_total += r[(v_i) as usize];
        t[(v_i) as usize] = ((v_total * 255) >> 12);
    }
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_s += t[(a[(v_i) as usize]) as usize];
    }
    return v_s;
}

// Subpixel translation
#[no_mangle]
pub unsafe extern "C" fn task59() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_s: f64 = 0.0;
    let mut v_p: i32 = 0;
    let mut v_a0: f64 = 0.0;
    let mut v_a1: f64 = 0.0;
    v_s = 0.0f64;
    for v_j in (0 as i32)..63 {
        for v_i in (0 as i32)..63 {
            v_p = ((64 * v_j) + v_i);
            v_a0 = (x[(v_p) as usize] + ((x[((v_p + 1)) as usize] - x[(v_p) as usize]) * 0.35f64));
            v_a1 = (x[((v_p + 64)) as usize] + ((x[((v_p + 65)) as usize] - x[((v_p + 64)) as usize]) * 0.35f64));
            v_s += (v_a0 + ((v_a1 - v_a0) * 0.67f64));
        }
    }
    return v_s;
}

// Symplectic spring step
#[no_mangle]
pub unsafe extern "C" fn task60() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let mut v_s: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_v = (y[(v_i) as usize] - (x[(v_i) as usize] * 0.1f64));
        z[(v_i) as usize] = (x[(v_i) as usize] + (v_v * 0.016f64));
        v_s += z[(v_i) as usize];
    }
    return v_s;
}

// Verlet chain with damping
#[no_mangle]
pub unsafe extern "C" fn task61() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let mut v_total: f64 = 0.0;
    let mut v_acceleration: f64 = 0.0;
    v_total = 0.0f64;
    for v_i in (1 as i32)..4095 {
        v_acceleration = ((x[((v_i - 1)) as usize] + x[((v_i + 1)) as usize]) - (2.0f64 * x[(v_i) as usize]));
        z[(v_i) as usize] = ((x[(v_i) as usize] + ((x[(v_i) as usize] - y[(v_i) as usize]) * 0.935f64)) + (v_acceleration * 0.012f64));
        v_total += z[(v_i) as usize];
    }
    return v_total;
}

// Softened pairwise gravity
#[no_mangle]
pub unsafe extern "C" fn task62() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_force: f64 = 0.0;
    let mut v_dx: f64 = 0.0;
    let mut v_dy: f64 = 0.0;
    let mut v_d: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (0 as i32)..96 {
        v_force = 0.0f64;
        for v_j in (0 as i32)..96 {
            v_dx = (x[(v_j) as usize] - x[(v_i) as usize]);
            v_dy = (y[(v_j) as usize] - y[(v_i) as usize]);
            v_d = (((v_dx * v_dx) + (v_dy * v_dy)) + 0.001f64);
            v_force += (v_dx / (v_d * (v_d).sqrt()));
        }
        v_s += (v_force * v_force);
    }
    return v_s;
}

// Pendulum with a cubic restoring term
#[no_mangle]
pub unsafe extern "C" fn task63() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_total: f64 = 0.0;
    let mut v_p: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_total = 0.0f64;
    for v_i in (0 as i32)..128 {
        v_p = x[(v_i) as usize];
        v_v = y[(v_i) as usize];
        for v_j in (0 as i32)..80 {
            v_v -= (0.02f64 * (v_p - (((v_p * v_p) * v_p) / 6.0f64)));
            v_p += (0.02f64 * v_v);
        }
        v_total += v_p;
    }
    return v_total;
}

// One-dimensional collision impulses
#[no_mangle]
pub unsafe extern "C" fn task64() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_gap: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4095 {
        v_gap = (x[(v_i) as usize] - x[((v_i + 1)) as usize]);
        if ((v_gap < 0.025f64) && (v_gap > (-0.025f64)) && (y[(v_i) as usize] > y[((v_i + 1)) as usize])) {
            v_s += (((y[(v_i) as usize] - y[((v_i + 1)) as usize]) * 1.9f64) / ((x[(v_i) as usize] + x[((v_i + 1)) as usize]) + 0.01f64));
        }
    }
    return v_s;
}

// Finite difference wave equation
#[no_mangle]
pub unsafe extern "C" fn task65() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let mut v_s: f64 = 0.0;
    let mut v_k: i32 = 0;
    let mut v_lap: f64 = 0.0;
    v_s = 0.0f64;
    for v_j in (1 as i32)..63 {
        for v_i in (1 as i32)..63 {
            v_k = ((v_j * 64) + v_i);
            v_lap = ((((x[((v_k - 1)) as usize] + x[((v_k + 1)) as usize]) + x[((v_k - 64)) as usize]) + x[((v_k + 64)) as usize]) - (4.0f64 * x[(v_k) as usize]));
            z[(v_k) as usize] = (((2.0f64 * x[(v_k) as usize]) - y[(v_k) as usize]) + (0.15f64 * v_lap));
            v_s += (z[(v_k) as usize] * z[(v_k) as usize]);
        }
    }
    return v_s;
}

// Heat relaxation in place
#[no_mangle]
pub unsafe extern "C" fn task66() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let mut v_k: i32 = 0;
    let mut v_s: f64 = 0.0;
    for v_i in (0 as i32)..4096 {
        z[(v_i) as usize] = x[(v_i) as usize];
    }
    for v_passNo in (0 as i32)..4 {
        for v_i in (1 as i32)..63 {
            for v_j in (1 as i32)..63 {
                v_k = ((v_i * 64) + v_j);
                z[(v_k) as usize] = (0.25f64 * (((z[((v_k - 1)) as usize] + z[((v_k + 1)) as usize]) + z[((v_k - 64)) as usize]) + z[((v_k + 64)) as usize]));
            }
        }
    }
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_s += z[(v_i) as usize];
    }
    return v_s;
}

// Rigid body moment of inertia
#[no_mangle]
pub unsafe extern "C" fn task67() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_mass: f64 = 0.0;
    let mut v_mean: f64 = 0.0;
    let mut v_centre: f64 = 0.0;
    let mut v_s: f64 = 0.0;
    let mut v_dist: f64 = 0.0;
    v_mass = 0.0f64;
    v_mean = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_mass += x[(v_i) as usize];
        v_mean += (x[(v_i) as usize] * y[(v_i) as usize]);
    }
    v_centre = (v_mean / (1e-06f64).max(v_mass));
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_dist = (y[(v_i) as usize] - v_centre);
        v_s += ((v_dist * v_dist) * x[(v_i) as usize]);
    }
    return v_s;
}

// Runge-Kutta logistic trajectories
#[no_mangle]
pub unsafe extern "C" fn task68() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_total: f64 = 0.0;
    let mut v_p: f64 = 0.0;
    let mut v_h: f64 = 0.0;
    let mut v_a0: f64 = 0.0;
    let mut v_a1: f64 = 0.0;
    let mut v_a2: f64 = 0.0;
    let mut v_a3: f64 = 0.0;
    v_total = 0.0f64;
    for v_i in (0 as i32)..256 {
        v_p = x[(v_i) as usize];
        v_h = 0.03f64;
        for v_j in (0 as i32)..32 {
            v_a0 = (v_p * (1.0f64 - v_p));
            v_a1 = ((v_p + ((0.5f64 * v_h) * v_a0)) * ((1.0f64 - v_p) - ((0.5f64 * v_h) * v_a0)));
            v_a2 = ((v_p + ((0.5f64 * v_h) * v_a1)) * ((1.0f64 - v_p) - ((0.5f64 * v_h) * v_a1)));
            v_a3 = ((v_p + (v_h * v_a2)) * ((1.0f64 - v_p) - (v_h * v_a2)));
            v_p += ((v_h / 6.0f64) * (((v_a0 + (2.0f64 * v_a1)) + (2.0f64 * v_a2)) + v_a3));
        }
        v_total += v_p;
    }
    return v_total;
}

// Quadratic drag with ground bounce
#[no_mangle]
pub unsafe extern "C" fn task69() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_total: f64 = 0.0;
    let mut v_p: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_total = 0.0f64;
    for v_i in (0 as i32)..256 {
        v_p = x[(v_i) as usize];
        v_v = y[(v_i) as usize];
        for v_j in (0 as i32)..96 {
            v_v -= ((9.81f64 + ((0.15f64 * v_v) * (v_v).abs())) * 0.016f64);
            v_p += (v_v * 0.016f64);
            if (v_p < 0.0f64) {
                v_p = (-v_p);
                v_v = ((-v_v) * 0.75f64);
            }
        }
        v_total += v_p;
    }
    return v_total;
}

// Box overlap count
#[no_mangle]
pub unsafe extern "C" fn task70() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..2048 {
        if ((((a[(v_i) as usize] - a[((v_i + 2048)) as usize])).abs() < 31) && (((b[(v_i) as usize] - b[((v_i + 2048)) as usize])).abs() < 47)) {
            v_s += 1;
        }
    }
    return v_s;
}

// Points inside a disk
#[no_mangle]
pub unsafe extern "C" fn task71() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    let mut v_u: i32 = 0;
    let mut v_v: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_u = (a[(v_i) as usize] - 122);
        v_v = (b[(v_i) as usize] - 139);
        if (((v_u * v_u) + (v_v * v_v)) <= (72 * 72)) {
            v_s += 1;
        }
    }
    return v_s;
}

// Signed distance to a capsule
#[no_mangle]
pub unsafe extern "C" fn task72() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_dx: f64 = 0.0;
    let mut v_dy: f64 = 0.0;
    let mut v_d: f64 = 0.0;
    let mut v_ux: f64 = 0.0;
    let mut v_uy: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_dx = (x[(v_i) as usize] - 0.18f64);
        v_dy = (y[(v_i) as usize] - 0.32f64);
        v_d = (0.0f64).max((1.0f64).min((((0.53f64 * v_dx) + (0.4f64 * v_dy)) / 0.4409f64)));
        v_ux = (v_dx - (v_d * 0.53f64));
        v_uy = (v_dy - (v_d * 0.4f64));
        v_s += ((((v_ux * v_ux) + (v_uy * v_uy))).sqrt() - 0.07f64);
    }
    return v_s;
}

// Signed area of a polygon
#[no_mangle]
pub unsafe extern "C" fn task73() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_j: i32 = 0;
    v_s = 0.0f64;
    v_j = 4095;
    for v_i in (0 as i32)..4096 {
        v_s += ((x[(v_j) as usize] * y[(v_i) as usize]) - (y[(v_j) as usize] * x[(v_i) as usize]));
        v_j = v_i;
    }
    return (v_s * 0.5f64);
}

// Polyline arc length
#[no_mangle]
pub unsafe extern "C" fn task74() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_u: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (1 as i32)..4096 {
        v_u = (x[(v_i) as usize] - x[((v_i - 1)) as usize]);
        v_v = (y[(v_i) as usize] - y[((v_i - 1)) as usize]);
        v_s += (((v_u * v_u) + (v_v * v_v))).sqrt();
    }
    return v_s;
}

// Exposed faces in a voxel chunk
#[no_mangle]
pub unsafe extern "C" fn task75() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    v_s = 0;
    for v_k in (0 as i32)..4096 {
        if (a[(v_k) as usize] >= 128) {
            if (((v_k % 16) == 0) || (a[((v_k - 1)) as usize] < 128)) {
                v_s += 1;
            }
            if (((v_k % 16) == 15) || (a[((v_k + 1)) as usize] < 128)) {
                v_s += 1;
            }
            if (((v_k % 256) < 16) || (a[((v_k - 16)) as usize] < 128)) {
                v_s += 1;
            }
            if (((v_k % 256) >= 240) || (a[((v_k + 16)) as usize] < 128)) {
                v_s += 1;
            }
            if ((v_k < 256) || (a[((v_k - 256)) as usize] < 128)) {
                v_s += 1;
            }
            if ((v_k >= 3840) || (a[((v_k + 256)) as usize] < 128)) {
                v_s += 1;
            }
        }
    }
    return v_s;
}

// 3D six-neighbour stencil
#[no_mangle]
pub unsafe extern "C" fn task76() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    v_s = 0;
    for v_h in (1 as i32)..15 {
        for v_j in (1 as i32)..15 {
            for v_i in (1 as i32)..15 {
                v_k = (((256 * v_h) + (16 * v_j)) + v_i);
                v_s += ((((((((6 * a[(v_k) as usize]) - a[((v_k - 1)) as usize]) - a[((v_k + 1)) as usize]) - a[((v_k - 16)) as usize]) - a[((v_k + 16)) as usize]) - a[((v_k - 256)) as usize]) - a[((v_k + 256)) as usize])).abs();
            }
        }
    }
    return v_s;
}

// Height map from vertical occupancy
#[no_mangle]
pub unsafe extern "C" fn task77() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_h: i32 = 0;
    v_s = 0;
    for v_j in (0 as i32)..256 {
        v_h = 15;
        while ((v_h >= 0) && (a[((v_j + (256 * v_h))) as usize] < 236)) {
            v_h -= 1;
        }
        v_s += (v_h + 1);
    }
    return v_s;
}

// Depth buffer occlusion test
#[no_mangle]
pub unsafe extern "C" fn task78() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    for v_j in (0 as i32)..256 {
        r[(v_j) as usize] = 256;
    }
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_k = a[(v_i) as usize];
        if (b[(v_i) as usize] < r[(v_k) as usize]) {
            r[(v_k) as usize] = b[(v_i) as usize];
            v_s += 1;
        }
    }
    return v_s;
}

// Point-in-polygon ray crossing
#[no_mangle]
pub unsafe extern "C" fn task79() -> i32 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: i32 = 0;
    let mut v_odd: i32 = 0;
    let mut v_j: i32 = 0;
    let mut v_cross: f64 = 0.0;
    v_s = 0;
    for v_k in (0 as i32)..128 {
        v_odd = 0;
        v_j = 63;
        for v_i in (0 as i32)..64 {
            if ((y[(v_i) as usize] > y[((v_k + 64)) as usize]) != (y[(v_j) as usize] > y[((v_k + 64)) as usize])) {
                v_cross = ((((x[(v_j) as usize] - x[(v_i) as usize]) * (y[((v_k + 64)) as usize] - y[(v_i) as usize])) / (y[(v_j) as usize] - y[(v_i) as usize])) + x[(v_i) as usize]);
                if (x[((v_k + 64)) as usize] < v_cross) {
                    v_odd = (1 - v_odd);
                }
            }
            v_j = v_i;
        }
        v_s += v_odd;
    }
    return v_s;
}

// Dense matrix-vector product
#[no_mangle]
pub unsafe extern "C" fn task80() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (0 as i32)..64 {
        v_v = 0.0f64;
        for v_j in (0 as i32)..64 {
            v_v += (x[(((v_i * 64) + v_j)) as usize] * y[(v_j) as usize]);
        }
        v_s += v_v;
    }
    return v_s;
}

// 32 by 32 matrix product
#[no_mangle]
pub unsafe extern "C" fn task81() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let mut v_s: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (0 as i32)..32 {
        for v_j in (0 as i32)..32 {
            v_v = 0.0f64;
            for v_k in (0 as i32)..32 {
                v_v += (x[(((v_i * 32) + v_k)) as usize] * y[(((v_k * 32) + v_j)) as usize]);
            }
            z[(((v_i * 32) + v_j)) as usize] = v_v;
        }
    }
    for v_i in (0 as i32)..1024 {
        v_s += (z[(v_i) as usize] * z[(v_i) as usize]);
    }
    return v_s;
}

// L2 normalization
#[no_mangle]
pub unsafe extern "C" fn task82() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let mut v_power: f64 = 0.0;
    let mut v_length: f64 = 0.0;
    let mut v_total: f64 = 0.0;
    v_power = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_power += (x[(v_i) as usize] * x[(v_i) as usize]);
    }
    v_length = ((v_power + 1e-05f64)).sqrt();
    v_total = 0.0f64;
    for v_i in (0 as i32)..4096 {
        z[(v_i) as usize] = (x[(v_i) as usize] / v_length);
        v_total += z[(v_i) as usize];
    }
    return v_total;
}

// Layer normalization with gain
#[no_mangle]
pub unsafe extern "C" fn task83() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_avg: f64 = 0.0;
    let mut v_var0: f64 = 0.0;
    let mut v_dif: f64 = 0.0;
    let mut v_scale: f64 = 0.0;
    v_s = 0.0f64;
    for v_j in (0 as i32)..64 {
        v_avg = 0.0f64;
        v_var0 = 0.0f64;
        for v_i in (0 as i32)..64 {
            v_avg += x[(((v_j * 64) + v_i)) as usize];
        }
        v_avg /= 64.0f64;
        for v_i in (0 as i32)..64 {
            v_dif = (x[(((v_j * 64) + v_i)) as usize] - v_avg);
            v_var0 += (v_dif * v_dif);
        }
        v_scale = (1.0f64 / ((1e-05f64 + (v_var0 / 64.0f64))).sqrt());
        for v_i in (0 as i32)..64 {
            v_s += (((x[(((v_j * 64) + v_i)) as usize] - v_avg) * y[(v_i) as usize]) * v_scale);
        }
    }
    return v_s;
}

// Hard sigmoid activation
#[no_mangle]
pub unsafe extern "C" fn task84() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_total: f64 = 0.0;
    v_total = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_total += (0.0f64).max((1.0f64).min(((1.8f64 * x[(v_i) as usize]) - 0.4f64)));
    }
    return v_total;
}

// Symmetric per-row quantization
#[no_mangle]
pub unsafe extern "C" fn task85() -> i32 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_total: i32 = 0;
    let mut v_peak: f64 = 0.0;
    let mut v_scale: f64 = 0.0;
    v_total = 0;
    for v_i in (0 as i32)..64 {
        v_peak = 1e-05f64;
        for v_k in (0 as i32)..64 {
            v_peak = (v_peak).max(((x[(((v_i * 64) + v_k)) as usize] - 0.5f64)).abs());
        }
        v_scale = (127.0f64 / v_peak);
        for v_k in (0 as i32)..64 {
            v_total += (((x[(((v_i * 64) + v_k)) as usize] - 0.5f64) * v_scale) as i32);
        }
    }
    return v_total;
}

// Least squares gradient step
#[no_mangle]
pub unsafe extern "C" fn task86() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_slope: f64 = 0.0;
    let mut v_bias: f64 = 0.0;
    let mut v_dm: f64 = 0.0;
    let mut v_db: f64 = 0.0;
    let mut v_err: f64 = 0.0;
    v_slope = 0.0f64;
    v_bias = 0.0f64;
    for v_j in (0 as i32)..12 {
        v_dm = 0.0f64;
        v_db = 0.0f64;
        for v_i in (0 as i32)..1024 {
            v_err = (((v_slope * x[(v_i) as usize]) + v_bias) - y[(v_i) as usize]);
            v_dm += (v_err * x[(v_i) as usize]);
            v_db += v_err;
        }
        v_slope -= (v_dm * 0.00025f64);
        v_bias -= (v_db * 0.00025f64);
    }
    return (v_slope + v_bias);
}

// K-means assignment
#[no_mangle]
pub unsafe extern "C" fn task87() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_best: f64 = 0.0;
    let mut v_dx: f64 = 0.0;
    let mut v_dy: f64 = 0.0;
    v_s = 0.0f64;
    for v_j in (8 as i32)..1024 {
        v_best = 4.0f64;
        for v_i in (0 as i32)..8 {
            v_dx = (x[(v_j) as usize] - x[(v_i) as usize]);
            v_dy = (y[(v_j) as usize] - y[(v_i) as usize]);
            v_best = (v_best).min(((v_dx * v_dx) + (v_dy * v_dy)));
        }
        v_s += v_best;
    }
    return v_s;
}

// Pairwise cosine similarities
#[no_mangle]
pub unsafe extern "C" fn task88() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_total: f64 = 0.0;
    let mut v_ab: f64 = 0.0;
    let mut v_aa: f64 = 0.0;
    let mut v_bb: f64 = 0.0;
    let mut v_u: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_total = 0.0f64;
    for v_j in (0 as i32)..64 {
        v_ab = 0.0f64;
        v_aa = 0.0f64;
        v_bb = 0.0f64;
        for v_i in (0 as i32)..64 {
            v_u = x[(((v_j * 64) + v_i)) as usize];
            v_v = y[(((v_j * 64) + v_i)) as usize];
            v_ab += (v_u * v_v);
            v_aa += (v_u * v_u);
            v_bb += (v_v * v_v);
        }
        v_total += (v_ab / (((v_aa * v_bb) + 1e-05f64)).sqrt());
    }
    return v_total;
}

// Positive linear attention head
#[no_mangle]
pub unsafe extern "C" fn task89() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let w = &mut *core::ptr::addr_of_mut!(W);
    let mut v_s: f64 = 0.0;
    let mut v_num: f64 = 0.0;
    let mut v_den: f64 = 0.0;
    for v_k in (0 as i32)..16 {
        z[(v_k) as usize] = 0.0f64;
        w[(v_k) as usize] = 0.0f64;
    }
    for v_j in (0 as i32)..128 {
        for v_i in (0 as i32)..16 {
            z[(v_i) as usize] += (x[(((v_j * 16) + v_i)) as usize] * y[(v_j) as usize]);
            w[(v_i) as usize] += x[(((v_j * 16) + v_i)) as usize];
        }
    }
    v_s = 0.0f64;
    for v_j in (0 as i32)..128 {
        v_num = 0.0f64;
        v_den = 0.0f64;
        for v_i in (0 as i32)..16 {
            v_num += (y[(((v_j * 16) + v_i)) as usize] * z[(v_i) as usize]);
            v_den += (y[(((v_j * 16) + v_i)) as usize] * w[(v_i) as usize]);
        }
        v_s += (v_num / (v_den + 1e-05f64));
    }
    return v_s;
}

// Moving average with rolling sum
#[no_mangle]
pub unsafe extern "C" fn task90() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_total: i32 = 0;
    let mut v_s: i32 = 0;
    v_total = 0;
    v_s = 0;
    for v_i in (0 as i32)..4096 {
        v_s += a[(v_i) as usize];
        if (v_i >= 32) {
            v_s -= a[((v_i - 32)) as usize];
        }
        v_total += (v_s >> 5);
    }
    return v_total;
}

// Eight-tap FIR filter
#[no_mangle]
pub unsafe extern "C" fn task91() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_s: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (7 as i32)..4096 {
        v_v = 0.0f64;
        for v_j in (0 as i32)..8 {
            v_v += (x[((v_i - v_j)) as usize] * y[(v_j) as usize]);
        }
        v_s += (v_v * v_v);
    }
    return v_s;
}

// First-order high pass
#[no_mangle]
pub unsafe extern "C" fn task92() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_last: f64 = 0.0;
    let mut v_s: f64 = 0.0;
    v_last = 0.0f64;
    v_s = 0.0f64;
    for v_i in (1 as i32)..4096 {
        v_last = (0.98f64 * ((v_last + x[(v_i) as usize]) - x[((v_i - 1)) as usize]));
        v_s += (v_last).abs();
    }
    return v_s;
}

// Autocorrelation lag bank
#[no_mangle]
pub unsafe extern "C" fn task93() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_s: f64 = 0.0;
    let mut v_q: f64 = 0.0;
    v_s = 0.0f64;
    for v_lag in (1 as i32)..33 {
        v_q = 0.0f64;
        for v_i in (v_lag as i32)..1024 {
            v_q += (x[(v_i) as usize] * x[((v_i - v_lag)) as usize]);
        }
        v_s += (v_q * v_q);
    }
    return v_s;
}

// Matched-filter peak
#[no_mangle]
pub unsafe extern "C" fn task94() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_best: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_best = 0.0f64;
    for v_i in (0 as i32)..512 {
        v_v = 0.0f64;
        for v_j in (0 as i32)..64 {
            v_v += (x[((v_i + v_j)) as usize] * y[(v_j) as usize]);
        }
        v_best = (v_best).max(v_v);
    }
    return v_best;
}

// Haar multiscale detail energy
#[no_mangle]
pub unsafe extern "C" fn task95() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let z = &mut *core::ptr::addr_of_mut!(Z);
    let mut v_n: i32 = 0;
    let mut v_s: f64 = 0.0;
    let mut v_diff: f64 = 0.0;
    for v_i in (0 as i32)..4096 {
        z[(v_i) as usize] = x[(v_i) as usize];
    }
    v_n = 4096;
    v_s = 0.0f64;
    while (v_n > 1) {
        v_n = (v_n / 2);
        for v_j in (0 as i32)..v_n {
            v_diff = (z[((2 * v_j)) as usize] - z[(((2 * v_j) + 1)) as usize]);
            v_s += (v_diff * v_diff);
            z[(v_j) as usize] = ((z[((2 * v_j)) as usize] + z[(((2 * v_j) + 1)) as usize]) * 0.5f64);
        }
    }
    return v_s;
}

// Local peak detection
#[no_mangle]
pub unsafe extern "C" fn task96() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_n: i32 = 0;
    v_n = 0;
    for v_i in (1 as i32)..4095 {
        if ((a[(v_i) as usize] > a[((v_i - 1)) as usize]) && (a[(v_i) as usize] > a[((v_i + 1)) as usize]) && (a[(v_i) as usize] > 160)) {
            v_n += 1;
        }
    }
    return v_n;
}

// Envelope follower
#[no_mangle]
pub unsafe extern "C" fn task97() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_env: f64 = 0.0;
    let mut v_s: f64 = 0.0;
    let mut v_inp: f64 = 0.0;
    v_env = 0.0f64;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_inp = ((x[(v_i) as usize] - 0.5f64)).abs();
        if (v_inp > v_env) {
            v_env += (0.4f64 * (v_inp - v_env));
        } else {
            v_env += (0.02f64 * (v_inp - v_env));
        }
        v_s += v_env;
    }
    return v_s;
}

// Soft clipper
#[no_mangle]
pub unsafe extern "C" fn task98() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_s: f64 = 0.0;
    let mut v_u: f64 = 0.0;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_u = ((x[(v_i) as usize] * 4.0f64) - 2.0f64);
        v_s += (v_u / (1.0f64 + (v_u).abs()));
    }
    return v_s;
}

// Second-order recursive filter
#[no_mangle]
pub unsafe extern "C" fn task99() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_d1: f64 = 0.0;
    let mut v_d2: f64 = 0.0;
    let mut v_s: f64 = 0.0;
    let mut v_v: f64 = 0.0;
    v_d1 = 0.0f64;
    v_d2 = 0.0f64;
    v_s = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_v = ((0.25f64 * x[(v_i) as usize]) + v_d1);
        v_d1 = (((0.125f64 * x[(v_i) as usize]) - (0.31f64 * v_v)) + v_d2);
        v_d2 = ((0.0625f64 * x[(v_i) as usize]) - (0.19f64 * v_v));
        v_s += (v_v * v_v);
    }
    return v_s;
}

// Sieve of Eratosthenes
#[no_mangle]
pub unsafe extern "C" fn task100() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_n: i32 = 0;
    let mut v_count: i32 = 0;
    let mut v_j: i32 = 0;
    v_n = (3800 + a[(0) as usize]);
    for v_i in (0 as i32)..v_n {
        r[(v_i) as usize] = 1;
    }
    v_count = 0;
    for v_i in (2 as i32)..v_n {
        if (r[(v_i) as usize] != 0) {
            v_count += 1;
            v_j = (v_i * v_i);
            while (v_j < v_n) {
                r[(v_j) as usize] = 0;
                v_j += v_i;
            }
        }
    }
    return v_count;
}

// Direct-mapped cache misses
#[no_mangle]
pub unsafe extern "C" fn task101() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_misses: i32 = 0;
    let mut v_slot: i32 = 0;
    for v_k in (0 as i32)..32 {
        r[(v_k) as usize] = (-1);
    }
    v_misses = 0;
    for v_i in (0 as i32)..4096 {
        v_slot = (a[(v_i) as usize] & 31);
        if (r[(v_slot) as usize] != a[(v_i) as usize]) {
            r[(v_slot) as usize] = a[(v_i) as usize];
            v_misses += 1;
        }
    }
    return v_misses;
}

// Round-robin scheduler
#[no_mangle]
pub unsafe extern "C" fn task102() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_clock: i32 = 0;
    let mut v_q: i32 = 0;
    v_s = 0;
    v_clock = 0;
    for v_i in (0 as i32)..128 {
        r[(v_i) as usize] = (a[(v_i) as usize] + 1);
    }
    for v_j in (0 as i32)..32 {
        for v_i in (0 as i32)..128 {
            if (r[(v_i) as usize] > 0) {
                v_q = core::cmp::min(8, r[(v_i) as usize]);
                v_clock += v_q;
                r[(v_i) as usize] -= v_q;
                if (r[(v_i) as usize] == 0) {
                    v_s += v_clock;
                }
            }
        }
    }
    return v_s;
}

// Fenwick tree prefix queries
#[no_mangle]
pub unsafe extern "C" fn task103() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_k: i32 = 0;
    let mut v_s: i32 = 0;
    for v_i in (0 as i32)..1025 {
        r[(v_i) as usize] = 0;
    }
    for v_i in (0 as i32)..1024 {
        v_k = (v_i + 1);
        while (v_k <= 1024) {
            r[(v_k) as usize] += a[(v_i) as usize];
            v_k += (v_k & (-v_k));
        }
    }
    v_s = 0;
    for v_i in (0 as i32)..1024 {
        v_k = ((4 * b[(v_i) as usize]) + 1);
        while (v_k > 0) {
            v_s += r[(v_k) as usize];
            v_k -= (v_k & (-v_k));
        }
    }
    return v_s;
}

// Disjoint-set union with path halving
#[no_mangle]
pub unsafe extern "C" fn task104() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_components: i32 = 0;
    let mut v_p: i32 = 0;
    let mut v_q: i32 = 0;
    for v_i in (0 as i32)..256 {
        r[(v_i) as usize] = v_i;
    }
    v_components = 256;
    for v_k in (0 as i32)..512 {
        v_p = a[(v_k) as usize];
        v_q = b[(v_k) as usize];
        while (v_p != r[(v_p) as usize]) {
            r[(v_p) as usize] = r[(r[(v_p) as usize]) as usize];
            v_p = r[(v_p) as usize];
        }
        while (v_q != r[(v_q) as usize]) {
            r[(v_q) as usize] = r[(r[(v_q) as usize]) as usize];
            v_q = r[(v_q) as usize];
        }
        if (v_p != v_q) {
            r[(v_p) as usize] = v_q;
            v_components -= 1;
        }
    }
    return v_components;
}

// Aligned arena packing
#[no_mangle]
pub unsafe extern "C" fn task105() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_offset: i32 = 0;
    let mut v_size: i32 = 0;
    v_offset = 0;
    for v_j in (0 as i32)..4096 {
        v_size = (1 << (b[(v_j) as usize] & 7));
        v_offset = (((v_offset + v_size) - 1) & (-v_size));
        v_offset += (a[(v_j) as usize] + 1);
    }
    return v_offset;
}

// Linear probing table
#[no_mangle]
pub unsafe extern "C" fn task106() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_probes: i32 = 0;
    let mut v_key: i32 = 0;
    let mut v_p: i32 = 0;
    for v_i in (0 as i32)..2048 {
        r[(v_i) as usize] = (-1);
    }
    v_probes = 0;
    for v_j in (0 as i32)..1536 {
        v_key = ((256 * a[(v_j) as usize]) + b[(v_j) as usize]);
        v_p = (v_key & 2047);
        while ((r[(v_p) as usize] >= 0) && (r[(v_p) as usize] != v_key)) {
            v_p = ((v_p + 1) & 2047);
            v_probes += 1;
        }
        r[(v_p) as usize] = v_key;
    }
    return v_probes;
}

// Binary heap insertion
#[no_mangle]
pub unsafe extern "C" fn task107() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_steps: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_p: i32 = 0;
    v_steps = 0;
    for v_i in (0 as i32)..4096 {
        v_k = v_i;
        while (v_k > 0) {
            v_p = ((v_k - 1) / 2);
            if (r[(v_p) as usize] <= a[(v_i) as usize]) {
                break;
            }
            r[(v_k) as usize] = r[(v_p) as usize];
            v_k = v_p;
            v_steps += 1;
        }
        r[(v_k) as usize] = a[(v_i) as usize];
    }
    return v_steps;
}

// Busy interval coverage
#[no_mangle]
pub unsafe extern "C" fn task108() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_active: i32 = 0;
    let mut v_peak: i32 = 0;
    for v_i in (0 as i32)..512 {
        r[(v_i) as usize] = 0;
    }
    for v_i in (0 as i32)..2048 {
        r[(a[(v_i) as usize]) as usize] += 1;
        r[(((a[(v_i) as usize] + b[(v_i) as usize]) + 1)) as usize] -= 1;
    }
    v_active = 0;
    v_peak = 0;
    for v_i in (0 as i32)..512 {
        v_active += r[(v_i) as usize];
        v_peak = core::cmp::max(v_peak, v_active);
    }
    return v_peak;
}

// Token bucket admissions
#[no_mangle]
pub unsafe extern "C" fn task109() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_tokens: i32 = 0;
    let mut v_accepted: i32 = 0;
    v_tokens = 1024;
    v_accepted = 0;
    for v_i in (0 as i32)..4096 {
        v_tokens = core::cmp::min(1024, (v_tokens + (b[(v_i) as usize] >> 1)));
        if (v_tokens >= a[(v_i) as usize]) {
            v_tokens -= a[(v_i) as usize];
            v_accepted += 1;
        }
    }
    return v_accepted;
}

// Binary cellular automaton step
#[no_mangle]
pub unsafe extern "C" fn task110() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    let mut v_n: i32 = 0;
    let mut v_alive: i32 = 0;
    v_s = 0;
    for v_j in (1 as i32)..63 {
        for v_i in (1 as i32)..63 {
            v_k = ((v_j * 64) + v_i);
            v_n = 0;
            for v_y0 in (0 as i32)..3 {
                for v_x0 in (0 as i32)..3 {
                    v_n += (a[((((v_k - 65) + (64 * v_y0)) + v_x0)) as usize] & 1);
                }
            }
            v_alive = (a[(v_k) as usize] & 1);
            v_n -= v_alive;
            if ((v_n == 3) || ((v_n == 2) && (v_alive == 1))) {
                v_s += 1;
            }
        }
    }
    return v_s;
}

// Conway-style sandpile redistribution
#[no_mangle]
pub unsafe extern "C" fn task111() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_k: i32 = 0;
    for v_i in (0 as i32)..4096 {
        r[(v_i) as usize] = (a[(v_i) as usize] & 7);
    }
    v_s = 0;
    for v_j in (1 as i32)..63 {
        for v_i in (1 as i32)..63 {
            v_k = ((v_j * 64) + v_i);
            if (r[(v_k) as usize] > 3) {
                r[(v_k) as usize] -= 4;
                r[((v_k - 64)) as usize] += 1;
                r[((v_k + 64)) as usize] += 1;
                r[((v_k - 1)) as usize] += 1;
                r[((v_k + 1)) as usize] += 1;
                v_s += 1;
            }
        }
    }
    return v_s;
}

// Inventory reorder policy
#[no_mangle]
pub unsafe extern "C" fn task112() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let mut v_stock: i32 = 0;
    let mut v_cost: i32 = 0;
    let mut v_demand: i32 = 0;
    let mut v_lost: i32 = 0;
    v_stock = 340;
    v_cost = 0;
    for v_i in (0 as i32)..4096 {
        if (v_stock < 56) {
            v_stock += 200;
            v_cost += 20;
        }
        v_demand = (a[(v_i) as usize] & 63);
        v_lost = core::cmp::max(0, (v_demand - v_stock));
        v_stock = core::cmp::max(0, (v_stock - v_demand));
        v_cost += ((v_lost * 5) + (v_stock / 16));
    }
    return v_cost;
}

// Reservoir spill and discharge
#[no_mangle]
pub unsafe extern "C" fn task113() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let y = &mut *core::ptr::addr_of_mut!(Y);
    let mut v_level: f64 = 0.0;
    let mut v_spill: f64 = 0.0;
    v_level = 0.25f64;
    v_spill = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_level += (0.12f64 * x[(v_i) as usize]);
        v_spill += (0.0f64).max((v_level - 1.0f64));
        v_level = (0.0f64).max(((v_level).min(1.0f64) - (y[(v_i) as usize] * 0.1f64)));
    }
    return (v_spill + v_level);
}

// Traffic cellular rule
#[no_mangle]
pub unsafe extern "C" fn task114() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let t = &mut *core::ptr::addr_of_mut!(T);
    let mut v_moves: i32 = 0;
    let mut v_k: i32 = 0;
    for v_i in (0 as i32)..1024 {
        r[(v_i) as usize] = (a[(v_i) as usize] & 1);
    }
    v_moves = 0;
    for v_j in (0 as i32)..12 {
        for v_i in (0 as i32)..1024 {
            t[(v_i) as usize] = 0;
        }
        for v_i in (0 as i32)..1024 {
            if (r[(v_i) as usize] == 1) {
                v_k = ((v_i + 1) & 1023);
                if (r[(v_k) as usize] == 0) {
                    t[(v_k) as usize] = 1;
                    v_moves += 1;
                } else {
                    t[(v_i) as usize] = 1;
                }
            }
        }
        for v_i in (0 as i32)..1024 {
            r[(v_i) as usize] = t[(v_i) as usize];
        }
    }
    return v_moves;
}

// PID tracking controller
#[no_mangle]
pub unsafe extern "C" fn task115() -> f64 {
    let x = &mut *core::ptr::addr_of_mut!(X);
    let mut v_value: f64 = 0.0;
    let mut v_prior: f64 = 0.0;
    let mut v_integral: f64 = 0.0;
    let mut v_total: f64 = 0.0;
    let mut v_diff: f64 = 0.0;
    v_value = 0.0f64;
    v_prior = 0.0f64;
    v_integral = 0.0f64;
    v_total = 0.0f64;
    for v_i in (0 as i32)..4096 {
        v_diff = (x[(v_i) as usize] - v_value);
        v_integral = ((-1.0f64)).max(((v_integral + v_diff)).min(1.0f64));
        v_value += (((0.17f64 * v_diff) + (0.006f64 * v_integral)) + (0.03f64 * (v_diff - v_prior)));
        v_prior = v_diff;
        v_total += (v_diff * v_diff);
    }
    return v_total;
}

// Bresenham line rasterization
#[no_mangle]
pub unsafe extern "C" fn task116() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let mut v_s: i32 = 0;
    let mut v_x0: i32 = 0;
    let mut v_y0: i32 = 0;
    let mut v_dx: i32 = 0;
    let mut v_dy: i32 = 0;
    let mut v_err: i32 = 0;
    let mut v_twice: i32 = 0;
    v_s = 0;
    for v_i in (0 as i32)..256 {
        v_x0 = 0;
        v_y0 = 0;
        v_dx = a[(v_i) as usize];
        v_dy = (-b[(v_i) as usize]);
        v_err = (v_dx + v_dy);
        while ((v_x0 < v_dx) || (v_y0 < (-v_dy))) {
            v_twice = (2 * v_err);
            if (v_twice >= v_dy) {
                v_err += v_dy;
                v_x0 += 1;
            }
            if (v_twice <= v_dx) {
                v_err += v_dx;
                v_y0 += 1;
            }
            v_s += (v_x0 ^ v_y0);
        }
    }
    return v_s;
}

// Greedy delivery tour
#[no_mangle]
pub unsafe extern "C" fn task117() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_s: i32 = 0;
    let mut v_curr: i32 = 0;
    let mut v_nearest: i32 = 0;
    let mut v_chosen: i32 = 0;
    let mut v_dist: i32 = 0;
    for v_i in (0 as i32)..96 {
        r[(v_i) as usize] = 0;
    }
    v_s = 0;
    v_curr = 0;
    r[(0) as usize] = 1;
    for v_j in (1 as i32)..96 {
        v_nearest = 1000;
        v_chosen = 0;
        for v_k in (0 as i32)..96 {
            if (r[(v_k) as usize] == 0) {
                v_dist = (((a[(v_curr) as usize] - a[(v_k) as usize])).abs() + ((b[(v_curr) as usize] - b[(v_k) as usize])).abs());
                if (v_dist < v_nearest) {
                    v_nearest = v_dist;
                    v_chosen = v_k;
                }
            }
        }
        r[(v_chosen) as usize] = 1;
        v_curr = v_chosen;
        v_s += v_nearest;
    }
    return v_s;
}

// Particle lifetime recycling
#[no_mangle]
pub unsafe extern "C" fn task118() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let b = &mut *core::ptr::addr_of_mut!(B);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_n: i32 = 0;
    v_n = 0;
    for v_i in (0 as i32)..2048 {
        r[(v_i) as usize] = a[(v_i) as usize];
    }
    for v_j in (0 as i32)..16 {
        for v_i in (0 as i32)..2048 {
            r[(v_i) as usize] -= 9;
            if (r[(v_i) as usize] < 0) {
                r[(v_i) as usize] += (b[(v_i) as usize] + 16);
                v_n += 1;
            }
        }
    }
    return v_n;
}

// Capacity-constrained bin packing
#[no_mangle]
pub unsafe extern "C" fn task119() -> i32 {
    let a = &mut *core::ptr::addr_of_mut!(A);
    let r = &mut *core::ptr::addr_of_mut!(R);
    let mut v_used: i32 = 0;
    let mut v_size: i32 = 0;
    let mut v_j: i32 = 0;
    v_used = 0;
    for v_i in (0 as i32)..384 {
        v_size = (1 + (a[(v_i) as usize] & 127));
        v_j = 0;
        while ((v_j < v_used) && ((r[(v_j) as usize] + v_size) > 256)) {
            v_j += 1;
        }
        if (v_j == v_used) {
            r[(v_j) as usize] = 0;
            v_used += 1;
        }
        r[(v_j) as usize] += v_size;
    }
    return v_used;
}
