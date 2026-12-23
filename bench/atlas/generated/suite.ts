// TypeScript uses number for scalar arithmetic and typed arrays for storage.
export const a=new Int32Array(4096);
export const b=new Int32Array(4096);
export const r=new Int32Array(4096);
export const t=new Int32Array(4096);
export const x=new Float64Array(4096);
export const y=new Float64Array(4096);
export const z=new Float64Array(4096);
export const w=new Float64Array(4096);

// Sum of observations
export function task0(): number {
    let v_s = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += a[v_i];
    }
    return v_s;
}

// Minimum and maximum span
export function task1(): number {
    let v_lo = 0;
    let v_hi = 0;
    v_lo = 255;
    v_hi = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_lo = Math.min(v_lo, a[v_i]);
        v_hi = Math.max(v_hi, a[v_i]);
    }
    return (v_hi - v_lo);
}

// Squared error
export function task2(): number {
    let v_s = 0;
    let v_d = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_d = (a[v_i] - b[v_i]);
        v_s += (v_d * v_d);
    }
    return v_s;
}

// Mean absolute deviation
export function task3(): number {
    let v_s = 0;
    let v_avg = 0;
    let v_m = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += a[v_i];
    }
    v_avg = ((v_s / 4096) | 0);
    v_m = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_m += Math.abs((a[v_i] - v_avg));
    }
    return v_m;
}

// Most frequent byte
export function task4(): number {
    let v_k = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    for (let v_i = 0; v_i < 4096; ++v_i) {
        r[a[v_i]] += 1;
    }
    v_k = 0;
    for (let v_i = 1; v_i < 256; ++v_i) {
        if (r[v_i] > r[v_k]) {
            v_k = v_i;
        }
    }
    return v_k;
}

// Online variance
export function task5(): number {
    let v_mean = 0.0;
    let v_s = 0.0;
    let v_d = 0.0;
    v_mean = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_d = (x[v_i] - v_mean);
        v_mean += (v_d / (v_i + 1));
        v_s += (v_d * (x[v_i] - v_mean));
    }
    return (v_s / 4095.0);
}

// Covariance
export function task6(): number {
    let v_mx = 0.0;
    let v_my = 0.0;
    let v_s = 0.0;
    v_mx = 0.0;
    v_my = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_mx += x[v_i];
        v_my += y[v_i];
    }
    v_mx /= 4096.0;
    v_my /= 4096.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += ((x[v_i] - v_mx) * (y[v_i] - v_my));
    }
    return (v_s / 4095.0);
}

// Weighted mean
export function task7(): number {
    let v_v = 0.0;
    let v_mass = 0.0;
    v_v = 0.0;
    v_mass = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_mass += y[v_i];
        v_v += (x[v_i] * y[v_i]);
    }
    return (v_v / Math.max(v_mass, 1e-06));
}

// Root mean square
export function task8(): number {
    let v_power = 0.0;
    v_power = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_power += (x[v_i] * x[v_i]);
    }
    return Math.sqrt((v_power / 4096.0));
}

// Pair collision count
export function task9(): number {
    let v_s = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += r[a[v_i]];
        r[a[v_i]] += 1;
    }
    return v_s;
}

// Population count by clearing low bits
export function task10(): number {
    let v_count = 0;
    let v_v = 0;
    v_count = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = a[v_i];
        while (v_v != 0) {
            v_v = (v_v & (v_v - 1));
            v_count += 1;
        }
    }
    return v_count;
}

// Parity folding
export function task11(): number {
    let v_s = 0;
    let v_v = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = a[v_i];
        v_v ^= (v_v >> 4);
        v_v ^= (v_v >> 2);
        v_v ^= (v_v >> 1);
        v_s += (v_v & 1);
    }
    return v_s;
}

// Decode Gray coordinates
export function task12(): number {
    let v_s = 0;
    let v_k = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_k = a[v_i];
        v_k ^= (v_k >> 1);
        v_k ^= (v_k >> 2);
        v_k ^= (v_k >> 4);
        v_s += v_k;
    }
    return v_s;
}

// Morton interleaving
export function task13(): number {
    let v_s = 0;
    let v_u = 0;
    let v_v = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_u = a[v_i];
        v_v = b[v_i];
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
export function task14(): number {
    let v_best = 0;
    let v_span = 0;
    v_best = 0;
    v_span = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        if ((a[v_i] & 1) != 0) {
            v_span += 1;
            v_best = Math.max(v_span, v_best);
        } else {
            v_span = 0;
        }
    }
    return v_best;
}

// Pack eight threshold flags
export function task15(): number {
    let v_s = 0;
    let v_k = 0;
    v_s = 0;
    for (let v_j = 0; v_j < 512; ++v_j) {
        v_k = 0;
        for (let v_i = 0; v_i < 8; ++v_i) {
            v_k |= ((a[((v_j * 8) + v_i)] >> 7) << v_i);
        }
        v_s += v_k;
    }
    return v_s;
}

// Reverse bits within octets
export function task16(): number {
    let v_s = 0;
    let v_v = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = a[v_i];
        v_v = (((v_v & 85) << 1) | ((v_v >> 1) & 85));
        v_v = (((v_v & 51) << 2) | ((v_v >> 2) & 51));
        v_s += (((v_v & 15) << 4) | (v_v >> 4));
    }
    return v_s;
}

// Hamming distance by nibble table
export function task17(): number {
    let v_s = 0;
    let v_v = 0;
    r[0] = 0;
    for (let v_k = 1; v_k < 16; ++v_k) {
        r[v_k] = (r[(v_k >> 1)] + (v_k & 1));
    }
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = (a[v_i] ^ b[v_i]);
        v_s += (r[(v_v & 15)] + r[(v_v >> 4)]);
    }
    return v_s;
}

// Unique values in paged bitsets
export function task18(): number {
    let v_n = 0;
    let v_w = 0;
    let v_flag = 0;
    for (let v_k = 0; v_k < 16; ++v_k) {
        r[v_k] = 0;
    }
    v_n = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_w = (a[v_i] >> 4);
        v_flag = (1 << (a[v_i] & 15));
        if ((r[v_w] & v_flag) == 0) {
            v_n += 1;
            r[v_w] |= v_flag;
        }
    }
    return v_n;
}

// Byte transition edges
export function task19(): number {
    let v_s = 0;
    let v_v = 0;
    let v_k = 0;
    v_s = 0;
    for (let v_j = 1; v_j < 4096; ++v_j) {
        v_v = ((a[v_j] << 1) | (a[(v_j - 1)] >> 7));
        v_k = ((v_v ^ a[v_j]) & 255);
        v_k = (v_k - ((v_k >> 1) & 85));
        v_k = ((v_k & 51) + ((v_k >> 2) & 51));
        v_s += ((v_k + (v_k >> 4)) & 15);
    }
    return v_s;
}

// Sort blocks by insertion
export function task20(): number {
    let v_s = 0;
    let v_v = 0;
    let v_k = 0;
    v_s = 0;
    for (let v_j = 0; v_j < 64; ++v_j) {
        for (let v_i = 0; v_i < 64; ++v_i) {
            v_v = a[((v_j * 64) + v_i)];
            v_k = v_i;
            while ((v_k > 0) && (r[(v_k - 1)] > v_v)) {
                r[v_k] = r[(v_k - 1)];
                v_k -= 1;
            }
            r[v_k] = v_v;
        }
        for (let v_i = 0; v_i < 64; ++v_i) {
            v_s += (r[v_i] * (v_i + 1));
        }
    }
    return v_s;
}

// Counting sort with rank checksum
export function task21(): number {
    let v_s = 0;
    let v_k = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    for (let v_i = 0; v_i < 4096; ++v_i) {
        r[a[v_i]] += 1;
    }
    v_s = 0;
    v_k = 1;
    for (let v_i = 0; v_i < 256; ++v_i) {
        for (let v_j = 0; v_j < r[v_i]; ++v_j) {
            v_s += (v_i * v_k);
            v_k += 1;
        }
    }
    return v_s;
}

// Shell sort
export function task22(): number {
    let v_gap = 0;
    let v_value = 0;
    let v_k = 0;
    let v_s = 0;
    for (let v_i = 0; v_i < 1024; ++v_i) {
        r[v_i] = a[v_i];
    }
    v_gap = 512;
    while (v_gap > 0) {
        for (let v_i = v_gap; v_i < 1024; ++v_i) {
            v_value = r[v_i];
            v_k = v_i;
            while ((v_k >= v_gap) && (r[(v_k - v_gap)] > v_value)) {
                r[v_k] = r[(v_k - v_gap)];
                v_k -= v_gap;
            }
            r[v_k] = v_value;
        }
        v_gap = ((v_gap / 2) | 0);
    }
    v_s = 0;
    for (let v_i = 0; v_i < 1024; ++v_i) {
        v_s += (r[v_i] * v_i);
    }
    return v_s;
}

// Binary lower bound
export function task23(): number {
    let v_s = 0;
    let v_v = 0;
    let v_l = 0;
    let v_h = 0;
    let v_q = 0;
    r[0] = 0;
    for (let v_i = 1; v_i < 4096; ++v_i) {
        r[v_i] = (r[(v_i - 1)] + (a[v_i] & 3));
    }
    v_s = 0;
    for (let v_j = 0; v_j < 512; ++v_j) {
        v_v = (b[v_j] * 24);
        v_l = 0;
        v_h = 4096;
        while (v_l < v_h) {
            v_q = (((v_l + v_h) / 2) | 0);
            if (r[v_q] < v_v) {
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
export function task24(): number {
    let v_p = 0;
    let v_q = 0;
    let v_s = 0;
    r[0] = 0;
    t[0] = 0;
    for (let v_i = 1; v_i < 2048; ++v_i) {
        r[v_i] = (r[(v_i - 1)] + (a[v_i] & 3));
        t[v_i] = (t[(v_i - 1)] + (b[v_i] & 3));
    }
    v_p = 0;
    v_q = 0;
    v_s = 0;
    for (let v_k = 0; v_k < 4096; ++v_k) {
        if ((v_q >= 2048) || ((v_p < 2048) && (r[v_p] <= t[v_q]))) {
            v_s += (r[v_p] * (v_k & 63));
            v_p += 1;
        } else {
            v_s += (t[v_q] * (v_k & 63));
            v_q += 1;
        }
    }
    return v_s;
}

// Stable two-bin partition
export function task25(): number {
    let v_k = 0;
    let v_s = 0;
    v_k = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        if (a[v_i] < 128) {
            r[v_k] = a[v_i];
            v_k += 1;
        }
    }
    for (let v_i = 0; v_i < 4096; ++v_i) {
        if (a[v_i] >= 128) {
            r[v_k] = a[v_i];
            v_k += 1;
        }
    }
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += (r[v_i] * (v_i & 31));
    }
    return v_s;
}

// Streaming top eight
export function task26(): number {
    let v_v = 0;
    let v_k = 0;
    let v_s = 0;
    for (let v_i = 0; v_i < 8; ++v_i) {
        r[v_i] = (-1);
    }
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = ((a[v_i] * 256) + b[v_i]);
        if (v_v > r[7]) {
            v_k = 7;
            while ((v_k > 0) && (v_v > r[(v_k - 1)])) {
                r[v_k] = r[(v_k - 1)];
                v_k -= 1;
            }
            r[v_k] = v_v;
        }
    }
    v_s = 0;
    for (let v_rank = 0; v_rank < 8; ++v_rank) {
        v_s += r[v_rank];
    }
    return v_s;
}

// Nearest neighbour on a number line
export function task27(): number {
    let v_s = 0;
    let v_d = 0;
    v_s = 0;
    for (let v_j = 0; v_j < 128; ++v_j) {
        v_d = 256;
        for (let v_i = 0; v_i < 512; ++v_i) {
            v_d = Math.min(v_d, Math.abs((a[v_i] - b[v_j])));
        }
        v_s += v_d;
    }
    return v_s;
}

// First match for each search key
export function task28(): number {
    let v_s = 0;
    let v_i = 0;
    v_s = 0;
    for (let v_j = 0; v_j < 128; ++v_j) {
        v_i = 0;
        while ((v_i < 512) && (a[v_i] != b[v_j])) {
            v_i += 1;
        }
        v_s += v_i;
    }
    return v_s;
}

// Tournament selection
export function task29(): number {
    let v_n = 0;
    let v_p = 0;
    let v_q = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        r[v_i] = v_i;
    }
    v_n = 4096;
    while (v_n > 1) {
        v_n = ((v_n / 2) | 0);
        for (let v_i = 0; v_i < v_n; ++v_i) {
            v_p = r[(v_i * 2)];
            v_q = r[((v_i * 2) + 1)];
            if (((a[v_p] * 3) + b[v_p]) >= ((a[v_q] * 3) + b[v_q])) {
                r[v_i] = v_p;
            } else {
                r[v_i] = v_q;
            }
        }
    }
    return r[0];
}

// Run-length encoder size
export function task30(): number {
    let v_prev = 0;
    let v_span = 0;
    let v_size = 0;
    let v_v = 0;
    v_prev = (-1);
    v_span = 0;
    v_size = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = (a[v_i] >> 6);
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
export function task31(): number {
    let v_p = 0;
    let v_s = 0;
    v_p = 0;
    for (let v_i = 0; v_i < 512; ++v_i) {
        for (let v_j = 0; v_j < (1 + (b[v_i] & 7)); ++v_j) {
            r[v_p] = a[v_i];
            v_p += 1;
        }
    }
    v_s = 0;
    for (let v_k = 0; v_k < v_p; ++v_k) {
        v_s += (r[v_k] * (v_k & 15));
    }
    return v_s;
}

// Delta decode byte stream
export function task32(): number {
    let v_v = 0;
    let v_s = 0;
    v_v = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = ((v_v + a[v_i]) & 255);
        v_s += v_v;
    }
    return v_s;
}

// UTF-8 leading-byte classes
export function task33(): number {
    let v_s = 0;
    let v_v = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = a[v_i];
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
export function task34(): number {
    let v_depth = 0;
    let v_peak = 0;
    let v_k = 0;
    v_depth = 0;
    v_peak = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_k = (a[v_i] & 15);
        if (v_k < 3) {
            v_depth += 1;
        } else {
            if (v_k < 6) {
                v_depth = Math.max(0, (v_depth - 1));
            }
        }
        v_peak = Math.max(v_peak, v_depth);
    }
    return ((v_peak * 4097) + v_depth);
}

// Longest text line
export function task35(): number {
    let v_k = 0;
    let v_best = 0;
    v_k = 0;
    v_best = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        if ((a[v_i] & 31) == 10) {
            v_best = Math.max(v_k, v_best);
            v_k = 0;
        } else {
            v_k += 1;
        }
    }
    return Math.max(v_k, v_best);
}

// ASCII case folding
export function task36(): number {
    let v_s = 0;
    let v_ch = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_ch = a[v_i];
        if ((v_ch >= 97) && (v_ch <= 122)) {
            v_ch -= 32;
        }
        v_s += v_ch;
    }
    return v_s;
}

// Normalize line endings
export function task37(): number {
    let v_s = 0;
    let v_k = 0;
    let v_v = 0;
    v_s = 0;
    v_k = 0;
    while (v_k < 4096) {
        v_v = (a[v_k] & 31);
        if (v_v == 13) {
            v_v = 10;
            if (((v_k + 1) < 4096) && ((a[(v_k + 1)] & 31) == 10)) {
                v_k += 1;
            }
        }
        v_s += v_v;
        v_k += 1;
    }
    return v_s;
}

// Count separators outside quotes
export function task38(): number {
    let v_inside = 0;
    let v_s = 0;
    let v_ch = 0;
    v_inside = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_ch = (a[v_i] & 63);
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
export function task39(): number {
    let v_word = 0;
    let v_n = 0;
    let v_v = 0;
    v_word = 0;
    v_n = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = (a[v_i] & 127);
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
export function task40(): number {
    r[0] = a[0];
    for (let v_i = 1; v_i < 64; ++v_i) {
        r[v_i] = (r[(v_i - 1)] + a[v_i]);
    }
    for (let v_j = 1; v_j < 64; ++v_j) {
        r[0] += a[(v_j * 64)];
        for (let v_k = 1; v_k < 64; ++v_k) {
            r[v_k] = (Math.min(r[v_k], r[(v_k - 1)]) + a[((v_j * 64) + v_k)]);
        }
    }
    return r[63];
}

// Levenshtein distance
export function task41(): number {
    let v_old = 0;
    let v_swap = 0;
    let v_diff = 0;
    for (let v_j = 0; v_j < 129; ++v_j) {
        r[v_j] = v_j;
    }
    for (let v_i = 1; v_i < 129; ++v_i) {
        v_old = r[0];
        r[0] = v_i;
        for (let v_j = 1; v_j < 129; ++v_j) {
            v_swap = r[v_j];
            v_diff = 0;
            if (a[(v_i - 1)] != b[(v_j - 1)]) {
                v_diff = 1;
            }
            r[v_j] = Math.min((r[(v_j - 1)] + 1), Math.min((v_swap + 1), (v_old + v_diff)));
            v_old = v_swap;
        }
    }
    return r[128];
}

// Longest common subsequence
export function task42(): number {
    let v_old = 0;
    let v_v = 0;
    for (let v_i = 0; v_i < 129; ++v_i) {
        r[v_i] = 0;
    }
    for (let v_i = 0; v_i < 128; ++v_i) {
        v_old = 0;
        for (let v_j = 1; v_j < 129; ++v_j) {
            v_v = r[v_j];
            if ((a[v_i] % 16) == (b[(v_j - 1)] % 16)) {
                r[v_j] = (v_old + 1);
            } else {
                r[v_j] = Math.max(r[v_j], r[(v_j - 1)]);
            }
            v_old = v_v;
        }
    }
    return r[128];
}

// Zero-one knapsack
export function task43(): number {
    let v_weight = 0;
    let v_k = 0;
    for (let v_i = 0; v_i < 257; ++v_i) {
        r[v_i] = 0;
    }
    for (let v_j = 0; v_j < 96; ++v_j) {
        v_weight = (1 + (a[v_j] & 31));
        v_k = 256;
        while (v_k >= v_weight) {
            r[v_k] = Math.max(r[v_k], (r[(v_k - v_weight)] + b[v_j]));
            v_k -= 1;
        }
    }
    return r[256];
}

// Increasing subsequence length
export function task44(): number {
    let v_k = 0;
    v_k = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 1;
        for (let v_j = 0; v_j < v_i; ++v_j) {
            if (a[v_i] > a[v_j]) {
                r[v_i] = Math.max(r[v_i], (r[v_j] + 1));
            }
        }
        v_k = Math.max(v_k, r[v_i]);
    }
    return v_k;
}

// Breadth-first search depths
export function task45(): number {
    let v_start = 0;
    let v_end = 0;
    let v_s = 0;
    let v_v = 0;
    for (let v_i = 0; v_i < 64; ++v_i) {
        r[v_i] = (-1);
    }
    r[0] = 0;
    t[0] = 0;
    v_start = 0;
    v_end = 1;
    v_s = 0;
    while (v_start < v_end) {
        v_v = t[v_start];
        v_start += 1;
        for (let v_k = 0; v_k < 64; ++v_k) {
            if ((a[((v_v * 64) + v_k)] < 19) && (r[v_k] < 0)) {
                r[v_k] = (r[v_v] + 1);
                t[v_end] = v_k;
                v_end += 1;
                v_s += r[v_k];
            }
        }
    }
    return v_s;
}

// All-pairs shortest paths
export function task46(): number {
    let v_p = 0;
    let v_s = 0;
    for (let v_i = 0; v_i < 1024; ++v_i) {
        r[v_i] = (a[v_i] + 1);
    }
    for (let v_i = 0; v_i < 32; ++v_i) {
        r[(v_i * 33)] = 0;
    }
    for (let v_k = 0; v_k < 32; ++v_k) {
        for (let v_i = 0; v_i < 32; ++v_i) {
            for (let v_j = 0; v_j < 32; ++v_j) {
                v_p = ((v_i * 32) + v_j);
                r[v_p] = Math.min(r[v_p], (r[((v_i * 32) + v_k)] + r[((v_k * 32) + v_j)]));
            }
        }
    }
    v_s = 0;
    for (let v_i = 0; v_i < 1024; ++v_i) {
        v_s += r[v_i];
    }
    return v_s;
}

// Dijkstra on a dense graph
export function task47(): number {
    let v_s = 0;
    let v_best = 0;
    let v_v = 0;
    for (let v_i = 0; v_i < 64; ++v_i) {
        r[v_i] = 100000;
        t[v_i] = 0;
    }
    r[0] = 0;
    v_s = 0;
    for (let v_j = 0; v_j < 64; ++v_j) {
        v_best = 100001;
        v_v = 0;
        for (let v_k = 0; v_k < 64; ++v_k) {
            if ((t[v_k] == 0) && (r[v_k] < v_best)) {
                v_v = v_k;
                v_best = r[v_k];
            }
        }
        v_s += v_best;
        t[v_v] = 1;
        for (let v_k = 0; v_k < 64; ++v_k) {
            r[v_k] = Math.min(r[v_k], ((v_best + a[((v_v * 64) + v_k)]) + 1));
        }
    }
    return v_s;
}

// Minimum spanning tree cost
export function task48(): number {
    let v_s = 0;
    let v_v = 0;
    let v_best = 0;
    for (let v_i = 0; v_i < 64; ++v_i) {
        r[v_i] = 500;
        t[v_i] = 0;
    }
    r[0] = 0;
    v_s = 0;
    for (let v_j = 0; v_j < 64; ++v_j) {
        v_v = 0;
        v_best = 501;
        for (let v_i = 0; v_i < 64; ++v_i) {
            if ((t[v_i] == 0) && (r[v_i] < v_best)) {
                v_best = r[v_i];
                v_v = v_i;
            }
        }
        v_s += v_best;
        t[v_v] = 1;
        for (let v_i = 0; v_i < 64; ++v_i) {
            r[v_i] = Math.min(r[v_i], a[((Math.min(v_i, v_v) * 64) + Math.max(v_i, v_v))]);
        }
    }
    return v_s;
}

// Matrix-chain multiplication cost
export function task49(): number {
    let v_j = 0;
    let v_value = 0;
    let v_c = 0;
    for (let v_i = 0; v_i < 32; ++v_i) {
        r[((32 * v_i) + v_i)] = 0;
    }
    for (let v_size = 1; v_size < 32; ++v_size) {
        for (let v_i = 0; v_i < (32 - v_size); ++v_i) {
            v_j = (v_i + v_size);
            v_value = 1000000000;
            for (let v_k = v_i; v_k < v_j; ++v_k) {
                v_c = (((a[v_i] + 1) * (a[(v_k + 1)] + 1)) * (a[(v_j + 1)] + 1));
                v_value = Math.min(v_value, ((r[((32 * v_i) + v_k)] + r[((32 * (v_k + 1)) + v_j)]) + v_c));
            }
            r[((32 * v_i) + v_j)] = v_value;
        }
    }
    return r[31];
}

// 3 × 3 Gaussian blur
export function task50(): number {
    let v_s = 0;
    let v_k = 0;
    let v_mid = 0;
    let v_up = 0;
    let v_down = 0;
    v_s = 0;
    for (let v_j = 1; v_j < 63; ++v_j) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_mid = ((a[(v_k - 1)] + (2 * a[v_k])) + a[(v_k + 1)]);
            v_up = ((a[(v_k - 65)] + (2 * a[(v_k - 64)])) + a[(v_k - 63)]);
            v_down = ((a[(v_k + 63)] + (2 * a[(v_k + 64)])) + a[(v_k + 65)]);
            v_s += (((((2 * v_mid) + v_up) + v_down) / 16) | 0);
        }
    }
    return v_s;
}

// Sobel edge magnitude
export function task51(): number {
    let v_s = 0;
    let v_k = 0;
    let v_dx = 0;
    let v_dy = 0;
    v_s = 0;
    for (let v_j = 1; v_j < 63; ++v_j) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_dx = (((((a[(v_k - 63)] + (2 * a[(v_k + 1)])) + a[(v_k + 65)]) - a[(v_k - 65)]) - (2 * a[(v_k - 1)])) - a[(v_k + 63)]);
            v_dy = (((((a[(v_k + 63)] + (2 * a[(v_k + 64)])) + a[(v_k + 65)]) - a[(v_k - 65)]) - (2 * a[(v_k - 64)])) - a[(v_k - 63)]);
            v_s += (Math.abs(v_dx) + Math.abs(v_dy));
        }
    }
    return v_s;
}

// Cross-shaped median filter
export function task52(): number {
    let v_s = 0;
    let v_k = 0;
    let v_temp = 0;
    v_s = 0;
    for (let v_j = 1; v_j < 63; ++v_j) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            r[0] = a[v_k];
            r[1] = a[(v_k - 1)];
            r[2] = a[(v_k + 1)];
            r[3] = a[(v_k - 64)];
            r[4] = a[(v_k + 64)];
            for (let v_p = 0; v_p < 3; ++v_p) {
                for (let v_q = (v_p + 1); v_q < 5; ++v_q) {
                    if (r[v_p] > r[v_q]) {
                        v_temp = r[v_p];
                        r[v_p] = r[v_q];
                        r[v_q] = v_temp;
                    }
                }
            }
            v_s += r[2];
        }
    }
    return v_s;
}

// Morphological gradient
export function task53(): number {
    let v_s = 0;
    let v_i = 0;
    let v_lo = 0;
    let v_hi = 0;
    let v_p = 0;
    v_s = 0;
    for (let v_row = 1; v_row < 63; ++v_row) {
        for (let v_col = 1; v_col < 63; ++v_col) {
            v_i = ((v_row * 64) + v_col);
            v_lo = 255;
            v_hi = 0;
            for (let v_j = 0; v_j < 3; ++v_j) {
                v_p = ((v_i + (v_j * 64)) - 65);
                for (let v_k = 0; v_k < 3; ++v_k) {
                    v_lo = Math.min(v_lo, a[(v_p + v_k)]);
                    v_hi = Math.max(v_hi, a[(v_p + v_k)]);
                }
            }
            v_s += (v_hi - v_lo);
        }
    }
    return v_s;
}

// Alpha compositing
export function task54(): number {
    let v_s = 0;
    let v_alpha = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_alpha = (v_i & 255);
        v_s += (((((a[v_i] * v_alpha) + (b[v_i] * (255 - v_alpha))) + 127) / 255) | 0);
    }
    return v_s;
}

// Error diffusion dithering
export function task55(): number {
    let v_count = 0;
    let v_k = 0;
    let v_v = 0;
    let v_diff = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        r[v_i] = a[v_i];
    }
    v_count = 0;
    for (let v_j = 0; v_j < 63; ++v_j) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_v = 0;
            if (r[v_k] > 127) {
                v_v = 255;
                v_count += 1;
            }
            v_diff = (r[v_k] - v_v);
            r[(v_k + 1)] += ((v_diff * 7) >> 4);
            r[(v_k + 63)] += ((v_diff * 3) >> 4);
            r[(v_k + 64)] += ((v_diff * 5) >> 4);
            r[(v_k + 65)] += (v_diff >> 4);
        }
    }
    return v_count;
}

// RGB to luminance
export function task56(): number {
    let v_s = 0;
    let v_j = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 1365; ++v_i) {
        v_j = (3 * v_i);
        v_s += ((((77 * a[v_j]) + (150 * a[(v_j + 1)])) + (29 * a[(v_j + 2)])) >> 8);
    }
    return v_s;
}

// Integral image and box sums
export function task57(): number {
    let v_v = 0;
    let v_k = 0;
    let v_s = 0;
    for (let v_j = 0; v_j < 64; ++v_j) {
        v_v = 0;
        for (let v_i = 0; v_i < 64; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_v += a[v_k];
            r[v_k] = v_v;
            if (v_j > 0) {
                r[v_k] += r[(v_k - 64)];
            }
        }
    }
    v_s = 0;
    for (let v_j = 7; v_j < 64; ++v_j) {
        for (let v_i = 7; v_i < 64; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_s += (((r[v_k] - r[(v_k - 7)]) - r[(v_k - 448)]) + r[(v_k - 455)]);
        }
    }
    return v_s;
}

// Histogram equalization
export function task58(): number {
    let v_total = 0;
    let v_s = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    for (let v_i = 0; v_i < 4096; ++v_i) {
        r[a[v_i]] += 1;
    }
    v_total = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        v_total += r[v_i];
        t[v_i] = ((v_total * 255) >> 12);
    }
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += t[a[v_i]];
    }
    return v_s;
}

// Subpixel translation
export function task59(): number {
    let v_s = 0.0;
    let v_p = 0;
    let v_a0 = 0.0;
    let v_a1 = 0.0;
    v_s = 0.0;
    for (let v_j = 0; v_j < 63; ++v_j) {
        for (let v_i = 0; v_i < 63; ++v_i) {
            v_p = ((64 * v_j) + v_i);
            v_a0 = (x[v_p] + ((x[(v_p + 1)] - x[v_p]) * 0.35));
            v_a1 = (x[(v_p + 64)] + ((x[(v_p + 65)] - x[(v_p + 64)]) * 0.35));
            v_s += (v_a0 + ((v_a1 - v_a0) * 0.67));
        }
    }
    return v_s;
}

// Symplectic spring step
export function task60(): number {
    let v_s = 0.0;
    let v_v = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = (y[v_i] - (x[v_i] * 0.1));
        z[v_i] = (x[v_i] + (v_v * 0.016));
        v_s += z[v_i];
    }
    return v_s;
}

// Verlet chain with damping
export function task61(): number {
    let v_total = 0.0;
    let v_acceleration = 0.0;
    v_total = 0.0;
    for (let v_i = 1; v_i < 4095; ++v_i) {
        v_acceleration = ((x[(v_i - 1)] + x[(v_i + 1)]) - (2.0 * x[v_i]));
        z[v_i] = ((x[v_i] + ((x[v_i] - y[v_i]) * 0.935)) + (v_acceleration * 0.012));
        v_total += z[v_i];
    }
    return v_total;
}

// Softened pairwise gravity
export function task62(): number {
    let v_s = 0.0;
    let v_force = 0.0;
    let v_dx = 0.0;
    let v_dy = 0.0;
    let v_d = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 96; ++v_i) {
        v_force = 0.0;
        for (let v_j = 0; v_j < 96; ++v_j) {
            v_dx = (x[v_j] - x[v_i]);
            v_dy = (y[v_j] - y[v_i]);
            v_d = (((v_dx * v_dx) + (v_dy * v_dy)) + 0.001);
            v_force += (v_dx / (v_d * Math.sqrt(v_d)));
        }
        v_s += (v_force * v_force);
    }
    return v_s;
}

// Pendulum with a cubic restoring term
export function task63(): number {
    let v_total = 0.0;
    let v_p = 0.0;
    let v_v = 0.0;
    v_total = 0.0;
    for (let v_i = 0; v_i < 128; ++v_i) {
        v_p = x[v_i];
        v_v = y[v_i];
        for (let v_j = 0; v_j < 80; ++v_j) {
            v_v -= (0.02 * (v_p - (((v_p * v_p) * v_p) / 6.0)));
            v_p += (0.02 * v_v);
        }
        v_total += v_p;
    }
    return v_total;
}

// One-dimensional collision impulses
export function task64(): number {
    let v_s = 0.0;
    let v_gap = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4095; ++v_i) {
        v_gap = (x[v_i] - x[(v_i + 1)]);
        if ((v_gap < 0.025) && (v_gap > (-0.025)) && (y[v_i] > y[(v_i + 1)])) {
            v_s += (((y[v_i] - y[(v_i + 1)]) * 1.9) / ((x[v_i] + x[(v_i + 1)]) + 0.01));
        }
    }
    return v_s;
}

// Finite difference wave equation
export function task65(): number {
    let v_s = 0.0;
    let v_k = 0;
    let v_lap = 0.0;
    v_s = 0.0;
    for (let v_j = 1; v_j < 63; ++v_j) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_lap = ((((x[(v_k - 1)] + x[(v_k + 1)]) + x[(v_k - 64)]) + x[(v_k + 64)]) - (4.0 * x[v_k]));
            z[v_k] = (((2.0 * x[v_k]) - y[v_k]) + (0.15 * v_lap));
            v_s += (z[v_k] * z[v_k]);
        }
    }
    return v_s;
}

// Heat relaxation in place
export function task66(): number {
    let v_k = 0;
    let v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        z[v_i] = x[v_i];
    }
    for (let v_passNo = 0; v_passNo < 4; ++v_passNo) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            for (let v_j = 1; v_j < 63; ++v_j) {
                v_k = ((v_i * 64) + v_j);
                z[v_k] = (0.25 * (((z[(v_k - 1)] + z[(v_k + 1)]) + z[(v_k - 64)]) + z[(v_k + 64)]));
            }
        }
    }
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += z[v_i];
    }
    return v_s;
}

// Rigid body moment of inertia
export function task67(): number {
    let v_mass = 0.0;
    let v_mean = 0.0;
    let v_centre = 0.0;
    let v_s = 0.0;
    let v_dist = 0.0;
    v_mass = 0.0;
    v_mean = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_mass += x[v_i];
        v_mean += (x[v_i] * y[v_i]);
    }
    v_centre = (v_mean / Math.max(1e-06, v_mass));
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_dist = (y[v_i] - v_centre);
        v_s += ((v_dist * v_dist) * x[v_i]);
    }
    return v_s;
}

// Runge-Kutta logistic trajectories
export function task68(): number {
    let v_total = 0.0;
    let v_p = 0.0;
    let v_h = 0.0;
    let v_a0 = 0.0;
    let v_a1 = 0.0;
    let v_a2 = 0.0;
    let v_a3 = 0.0;
    v_total = 0.0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        v_p = x[v_i];
        v_h = 0.03;
        for (let v_j = 0; v_j < 32; ++v_j) {
            v_a0 = (v_p * (1.0 - v_p));
            v_a1 = ((v_p + ((0.5 * v_h) * v_a0)) * ((1.0 - v_p) - ((0.5 * v_h) * v_a0)));
            v_a2 = ((v_p + ((0.5 * v_h) * v_a1)) * ((1.0 - v_p) - ((0.5 * v_h) * v_a1)));
            v_a3 = ((v_p + (v_h * v_a2)) * ((1.0 - v_p) - (v_h * v_a2)));
            v_p += ((v_h / 6.0) * (((v_a0 + (2.0 * v_a1)) + (2.0 * v_a2)) + v_a3));
        }
        v_total += v_p;
    }
    return v_total;
}

// Quadratic drag with ground bounce
export function task69(): number {
    let v_total = 0.0;
    let v_p = 0.0;
    let v_v = 0.0;
    v_total = 0.0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        v_p = x[v_i];
        v_v = y[v_i];
        for (let v_j = 0; v_j < 96; ++v_j) {
            v_v -= ((9.81 + ((0.15 * v_v) * Math.abs(v_v))) * 0.016);
            v_p += (v_v * 0.016);
            if (v_p < 0.0) {
                v_p = (-v_p);
                v_v = ((-v_v) * 0.75);
            }
        }
        v_total += v_p;
    }
    return v_total;
}

// Box overlap count
export function task70(): number {
    let v_s = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 2048; ++v_i) {
        if ((Math.abs((a[v_i] - a[(v_i + 2048)])) < 31) && (Math.abs((b[v_i] - b[(v_i + 2048)])) < 47)) {
            v_s += 1;
        }
    }
    return v_s;
}

// Points inside a disk
export function task71(): number {
    let v_s = 0;
    let v_u = 0;
    let v_v = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_u = (a[v_i] - 122);
        v_v = (b[v_i] - 139);
        if (((v_u * v_u) + (v_v * v_v)) <= (72 * 72)) {
            v_s += 1;
        }
    }
    return v_s;
}

// Signed distance to a capsule
export function task72(): number {
    let v_s = 0.0;
    let v_dx = 0.0;
    let v_dy = 0.0;
    let v_d = 0.0;
    let v_ux = 0.0;
    let v_uy = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_dx = (x[v_i] - 0.18);
        v_dy = (y[v_i] - 0.32);
        v_d = Math.max(0.0, Math.min(1.0, (((0.53 * v_dx) + (0.4 * v_dy)) / 0.4409)));
        v_ux = (v_dx - (v_d * 0.53));
        v_uy = (v_dy - (v_d * 0.4));
        v_s += (Math.sqrt(((v_ux * v_ux) + (v_uy * v_uy))) - 0.07);
    }
    return v_s;
}

// Signed area of a polygon
export function task73(): number {
    let v_s = 0.0;
    let v_j = 0;
    v_s = 0.0;
    v_j = 4095;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += ((x[v_j] * y[v_i]) - (y[v_j] * x[v_i]));
        v_j = v_i;
    }
    return (v_s * 0.5);
}

// Polyline arc length
export function task74(): number {
    let v_s = 0.0;
    let v_u = 0.0;
    let v_v = 0.0;
    v_s = 0.0;
    for (let v_i = 1; v_i < 4096; ++v_i) {
        v_u = (x[v_i] - x[(v_i - 1)]);
        v_v = (y[v_i] - y[(v_i - 1)]);
        v_s += Math.sqrt(((v_u * v_u) + (v_v * v_v)));
    }
    return v_s;
}

// Exposed faces in a voxel chunk
export function task75(): number {
    let v_s = 0;
    v_s = 0;
    for (let v_k = 0; v_k < 4096; ++v_k) {
        if (a[v_k] >= 128) {
            if (((v_k % 16) == 0) || (a[(v_k - 1)] < 128)) {
                v_s += 1;
            }
            if (((v_k % 16) == 15) || (a[(v_k + 1)] < 128)) {
                v_s += 1;
            }
            if (((v_k % 256) < 16) || (a[(v_k - 16)] < 128)) {
                v_s += 1;
            }
            if (((v_k % 256) >= 240) || (a[(v_k + 16)] < 128)) {
                v_s += 1;
            }
            if ((v_k < 256) || (a[(v_k - 256)] < 128)) {
                v_s += 1;
            }
            if ((v_k >= 3840) || (a[(v_k + 256)] < 128)) {
                v_s += 1;
            }
        }
    }
    return v_s;
}

// 3D six-neighbour stencil
export function task76(): number {
    let v_s = 0;
    let v_k = 0;
    v_s = 0;
    for (let v_h = 1; v_h < 15; ++v_h) {
        for (let v_j = 1; v_j < 15; ++v_j) {
            for (let v_i = 1; v_i < 15; ++v_i) {
                v_k = (((256 * v_h) + (16 * v_j)) + v_i);
                v_s += Math.abs((((((((6 * a[v_k]) - a[(v_k - 1)]) - a[(v_k + 1)]) - a[(v_k - 16)]) - a[(v_k + 16)]) - a[(v_k - 256)]) - a[(v_k + 256)]));
            }
        }
    }
    return v_s;
}

// Height map from vertical occupancy
export function task77(): number {
    let v_s = 0;
    let v_h = 0;
    v_s = 0;
    for (let v_j = 0; v_j < 256; ++v_j) {
        v_h = 15;
        while ((v_h >= 0) && (a[(v_j + (256 * v_h))] < 236)) {
            v_h -= 1;
        }
        v_s += (v_h + 1);
    }
    return v_s;
}

// Depth buffer occlusion test
export function task78(): number {
    let v_s = 0;
    let v_k = 0;
    for (let v_j = 0; v_j < 256; ++v_j) {
        r[v_j] = 256;
    }
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_k = a[v_i];
        if (b[v_i] < r[v_k]) {
            r[v_k] = b[v_i];
            v_s += 1;
        }
    }
    return v_s;
}

// Point-in-polygon ray crossing
export function task79(): number {
    let v_s = 0;
    let v_odd = 0;
    let v_j = 0;
    let v_cross = 0.0;
    v_s = 0;
    for (let v_k = 0; v_k < 128; ++v_k) {
        v_odd = 0;
        v_j = 63;
        for (let v_i = 0; v_i < 64; ++v_i) {
            if ((y[v_i] > y[(v_k + 64)]) != (y[v_j] > y[(v_k + 64)])) {
                v_cross = ((((x[v_j] - x[v_i]) * (y[(v_k + 64)] - y[v_i])) / (y[v_j] - y[v_i])) + x[v_i]);
                if (x[(v_k + 64)] < v_cross) {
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
export function task80(): number {
    let v_s = 0.0;
    let v_v = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 64; ++v_i) {
        v_v = 0.0;
        for (let v_j = 0; v_j < 64; ++v_j) {
            v_v += (x[((v_i * 64) + v_j)] * y[v_j]);
        }
        v_s += v_v;
    }
    return v_s;
}

// 32 by 32 matrix product
export function task81(): number {
    let v_s = 0.0;
    let v_v = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 32; ++v_i) {
        for (let v_j = 0; v_j < 32; ++v_j) {
            v_v = 0.0;
            for (let v_k = 0; v_k < 32; ++v_k) {
                v_v += (x[((v_i * 32) + v_k)] * y[((v_k * 32) + v_j)]);
            }
            z[((v_i * 32) + v_j)] = v_v;
        }
    }
    for (let v_i = 0; v_i < 1024; ++v_i) {
        v_s += (z[v_i] * z[v_i]);
    }
    return v_s;
}

// L2 normalization
export function task82(): number {
    let v_power = 0.0;
    let v_length = 0.0;
    let v_total = 0.0;
    v_power = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_power += (x[v_i] * x[v_i]);
    }
    v_length = Math.sqrt((v_power + 1e-05));
    v_total = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        z[v_i] = (x[v_i] / v_length);
        v_total += z[v_i];
    }
    return v_total;
}

// Layer normalization with gain
export function task83(): number {
    let v_s = 0.0;
    let v_avg = 0.0;
    let v_var0 = 0.0;
    let v_dif = 0.0;
    let v_scale = 0.0;
    v_s = 0.0;
    for (let v_j = 0; v_j < 64; ++v_j) {
        v_avg = 0.0;
        v_var0 = 0.0;
        for (let v_i = 0; v_i < 64; ++v_i) {
            v_avg += x[((v_j * 64) + v_i)];
        }
        v_avg /= 64.0;
        for (let v_i = 0; v_i < 64; ++v_i) {
            v_dif = (x[((v_j * 64) + v_i)] - v_avg);
            v_var0 += (v_dif * v_dif);
        }
        v_scale = (1.0 / Math.sqrt((1e-05 + (v_var0 / 64.0))));
        for (let v_i = 0; v_i < 64; ++v_i) {
            v_s += (((x[((v_j * 64) + v_i)] - v_avg) * y[v_i]) * v_scale);
        }
    }
    return v_s;
}

// Hard sigmoid activation
export function task84(): number {
    let v_total = 0.0;
    v_total = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_total += Math.max(0.0, Math.min(1.0, ((1.8 * x[v_i]) - 0.4)));
    }
    return v_total;
}

// Symmetric per-row quantization
export function task85(): number {
    let v_total = 0;
    let v_peak = 0.0;
    let v_scale = 0.0;
    v_total = 0;
    for (let v_i = 0; v_i < 64; ++v_i) {
        v_peak = 1e-05;
        for (let v_k = 0; v_k < 64; ++v_k) {
            v_peak = Math.max(v_peak, Math.abs((x[((v_i * 64) + v_k)] - 0.5)));
        }
        v_scale = (127.0 / v_peak);
        for (let v_k = 0; v_k < 64; ++v_k) {
            v_total += Math.trunc(((x[((v_i * 64) + v_k)] - 0.5) * v_scale));
        }
    }
    return v_total;
}

// Least squares gradient step
export function task86(): number {
    let v_slope = 0.0;
    let v_bias = 0.0;
    let v_dm = 0.0;
    let v_db = 0.0;
    let v_err = 0.0;
    v_slope = 0.0;
    v_bias = 0.0;
    for (let v_j = 0; v_j < 12; ++v_j) {
        v_dm = 0.0;
        v_db = 0.0;
        for (let v_i = 0; v_i < 1024; ++v_i) {
            v_err = (((v_slope * x[v_i]) + v_bias) - y[v_i]);
            v_dm += (v_err * x[v_i]);
            v_db += v_err;
        }
        v_slope -= (v_dm * 0.00025);
        v_bias -= (v_db * 0.00025);
    }
    return (v_slope + v_bias);
}

// K-means assignment
export function task87(): number {
    let v_s = 0.0;
    let v_best = 0.0;
    let v_dx = 0.0;
    let v_dy = 0.0;
    v_s = 0.0;
    for (let v_j = 8; v_j < 1024; ++v_j) {
        v_best = 4.0;
        for (let v_i = 0; v_i < 8; ++v_i) {
            v_dx = (x[v_j] - x[v_i]);
            v_dy = (y[v_j] - y[v_i]);
            v_best = Math.min(v_best, ((v_dx * v_dx) + (v_dy * v_dy)));
        }
        v_s += v_best;
    }
    return v_s;
}

// Pairwise cosine similarities
export function task88(): number {
    let v_total = 0.0;
    let v_ab = 0.0;
    let v_aa = 0.0;
    let v_bb = 0.0;
    let v_u = 0.0;
    let v_v = 0.0;
    v_total = 0.0;
    for (let v_j = 0; v_j < 64; ++v_j) {
        v_ab = 0.0;
        v_aa = 0.0;
        v_bb = 0.0;
        for (let v_i = 0; v_i < 64; ++v_i) {
            v_u = x[((v_j * 64) + v_i)];
            v_v = y[((v_j * 64) + v_i)];
            v_ab += (v_u * v_v);
            v_aa += (v_u * v_u);
            v_bb += (v_v * v_v);
        }
        v_total += (v_ab / Math.sqrt(((v_aa * v_bb) + 1e-05)));
    }
    return v_total;
}

// Positive linear attention head
export function task89(): number {
    let v_s = 0.0;
    let v_num = 0.0;
    let v_den = 0.0;
    for (let v_k = 0; v_k < 16; ++v_k) {
        z[v_k] = 0.0;
        w[v_k] = 0.0;
    }
    for (let v_j = 0; v_j < 128; ++v_j) {
        for (let v_i = 0; v_i < 16; ++v_i) {
            z[v_i] += (x[((v_j * 16) + v_i)] * y[v_j]);
            w[v_i] += x[((v_j * 16) + v_i)];
        }
    }
    v_s = 0.0;
    for (let v_j = 0; v_j < 128; ++v_j) {
        v_num = 0.0;
        v_den = 0.0;
        for (let v_i = 0; v_i < 16; ++v_i) {
            v_num += (y[((v_j * 16) + v_i)] * z[v_i]);
            v_den += (y[((v_j * 16) + v_i)] * w[v_i]);
        }
        v_s += (v_num / (v_den + 1e-05));
    }
    return v_s;
}

// Moving average with rolling sum
export function task90(): number {
    let v_total = 0;
    let v_s = 0;
    v_total = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_s += a[v_i];
        if (v_i >= 32) {
            v_s -= a[(v_i - 32)];
        }
        v_total += (v_s >> 5);
    }
    return v_total;
}

// Eight-tap FIR filter
export function task91(): number {
    let v_s = 0.0;
    let v_v = 0.0;
    v_s = 0.0;
    for (let v_i = 7; v_i < 4096; ++v_i) {
        v_v = 0.0;
        for (let v_j = 0; v_j < 8; ++v_j) {
            v_v += (x[(v_i - v_j)] * y[v_j]);
        }
        v_s += (v_v * v_v);
    }
    return v_s;
}

// First-order high pass
export function task92(): number {
    let v_last = 0.0;
    let v_s = 0.0;
    v_last = 0.0;
    v_s = 0.0;
    for (let v_i = 1; v_i < 4096; ++v_i) {
        v_last = (0.98 * ((v_last + x[v_i]) - x[(v_i - 1)]));
        v_s += Math.abs(v_last);
    }
    return v_s;
}

// Autocorrelation lag bank
export function task93(): number {
    let v_s = 0.0;
    let v_q = 0.0;
    v_s = 0.0;
    for (let v_lag = 1; v_lag < 33; ++v_lag) {
        v_q = 0.0;
        for (let v_i = v_lag; v_i < 1024; ++v_i) {
            v_q += (x[v_i] * x[(v_i - v_lag)]);
        }
        v_s += (v_q * v_q);
    }
    return v_s;
}

// Matched-filter peak
export function task94(): number {
    let v_best = 0.0;
    let v_v = 0.0;
    v_best = 0.0;
    for (let v_i = 0; v_i < 512; ++v_i) {
        v_v = 0.0;
        for (let v_j = 0; v_j < 64; ++v_j) {
            v_v += (x[(v_i + v_j)] * y[v_j]);
        }
        v_best = Math.max(v_best, v_v);
    }
    return v_best;
}

// Haar multiscale detail energy
export function task95(): number {
    let v_n = 0;
    let v_s = 0.0;
    let v_diff = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        z[v_i] = x[v_i];
    }
    v_n = 4096;
    v_s = 0.0;
    while (v_n > 1) {
        v_n = ((v_n / 2) | 0);
        for (let v_j = 0; v_j < v_n; ++v_j) {
            v_diff = (z[(2 * v_j)] - z[((2 * v_j) + 1)]);
            v_s += (v_diff * v_diff);
            z[v_j] = ((z[(2 * v_j)] + z[((2 * v_j) + 1)]) * 0.5);
        }
    }
    return v_s;
}

// Local peak detection
export function task96(): number {
    let v_n = 0;
    v_n = 0;
    for (let v_i = 1; v_i < 4095; ++v_i) {
        if ((a[v_i] > a[(v_i - 1)]) && (a[v_i] > a[(v_i + 1)]) && (a[v_i] > 160)) {
            v_n += 1;
        }
    }
    return v_n;
}

// Envelope follower
export function task97(): number {
    let v_env = 0.0;
    let v_s = 0.0;
    let v_inp = 0.0;
    v_env = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_inp = Math.abs((x[v_i] - 0.5));
        if (v_inp > v_env) {
            v_env += (0.4 * (v_inp - v_env));
        } else {
            v_env += (0.02 * (v_inp - v_env));
        }
        v_s += v_env;
    }
    return v_s;
}

// Soft clipper
export function task98(): number {
    let v_s = 0.0;
    let v_u = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_u = ((x[v_i] * 4.0) - 2.0);
        v_s += (v_u / (1.0 + Math.abs(v_u)));
    }
    return v_s;
}

// Second-order recursive filter
export function task99(): number {
    let v_d1 = 0.0;
    let v_d2 = 0.0;
    let v_s = 0.0;
    let v_v = 0.0;
    v_d1 = 0.0;
    v_d2 = 0.0;
    v_s = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_v = ((0.25 * x[v_i]) + v_d1);
        v_d1 = (((0.125 * x[v_i]) - (0.31 * v_v)) + v_d2);
        v_d2 = ((0.0625 * x[v_i]) - (0.19 * v_v));
        v_s += (v_v * v_v);
    }
    return v_s;
}

// Sieve of Eratosthenes
export function task100(): number {
    let v_n = 0;
    let v_count = 0;
    let v_j = 0;
    v_n = (3800 + a[0]);
    for (let v_i = 0; v_i < v_n; ++v_i) {
        r[v_i] = 1;
    }
    v_count = 0;
    for (let v_i = 2; v_i < v_n; ++v_i) {
        if (r[v_i] != 0) {
            v_count += 1;
            v_j = (v_i * v_i);
            while (v_j < v_n) {
                r[v_j] = 0;
                v_j += v_i;
            }
        }
    }
    return v_count;
}

// Direct-mapped cache misses
export function task101(): number {
    let v_misses = 0;
    let v_slot = 0;
    for (let v_k = 0; v_k < 32; ++v_k) {
        r[v_k] = (-1);
    }
    v_misses = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_slot = (a[v_i] & 31);
        if (r[v_slot] != a[v_i]) {
            r[v_slot] = a[v_i];
            v_misses += 1;
        }
    }
    return v_misses;
}

// Round-robin scheduler
export function task102(): number {
    let v_s = 0;
    let v_clock = 0;
    let v_q = 0;
    v_s = 0;
    v_clock = 0;
    for (let v_i = 0; v_i < 128; ++v_i) {
        r[v_i] = (a[v_i] + 1);
    }
    for (let v_j = 0; v_j < 32; ++v_j) {
        for (let v_i = 0; v_i < 128; ++v_i) {
            if (r[v_i] > 0) {
                v_q = Math.min(8, r[v_i]);
                v_clock += v_q;
                r[v_i] -= v_q;
                if (r[v_i] == 0) {
                    v_s += v_clock;
                }
            }
        }
    }
    return v_s;
}

// Fenwick tree prefix queries
export function task103(): number {
    let v_k = 0;
    let v_s = 0;
    for (let v_i = 0; v_i < 1025; ++v_i) {
        r[v_i] = 0;
    }
    for (let v_i = 0; v_i < 1024; ++v_i) {
        v_k = (v_i + 1);
        while (v_k <= 1024) {
            r[v_k] += a[v_i];
            v_k += (v_k & (-v_k));
        }
    }
    v_s = 0;
    for (let v_i = 0; v_i < 1024; ++v_i) {
        v_k = ((4 * b[v_i]) + 1);
        while (v_k > 0) {
            v_s += r[v_k];
            v_k -= (v_k & (-v_k));
        }
    }
    return v_s;
}

// Disjoint-set union with path halving
export function task104(): number {
    let v_components = 0;
    let v_p = 0;
    let v_q = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = v_i;
    }
    v_components = 256;
    for (let v_k = 0; v_k < 512; ++v_k) {
        v_p = a[v_k];
        v_q = b[v_k];
        while (v_p != r[v_p]) {
            r[v_p] = r[r[v_p]];
            v_p = r[v_p];
        }
        while (v_q != r[v_q]) {
            r[v_q] = r[r[v_q]];
            v_q = r[v_q];
        }
        if (v_p != v_q) {
            r[v_p] = v_q;
            v_components -= 1;
        }
    }
    return v_components;
}

// Aligned arena packing
export function task105(): number {
    let v_offset = 0;
    let v_size = 0;
    v_offset = 0;
    for (let v_j = 0; v_j < 4096; ++v_j) {
        v_size = (1 << (b[v_j] & 7));
        v_offset = (((v_offset + v_size) - 1) & (-v_size));
        v_offset += (a[v_j] + 1);
    }
    return v_offset;
}

// Linear probing table
export function task106(): number {
    let v_probes = 0;
    let v_key = 0;
    let v_p = 0;
    for (let v_i = 0; v_i < 2048; ++v_i) {
        r[v_i] = (-1);
    }
    v_probes = 0;
    for (let v_j = 0; v_j < 1536; ++v_j) {
        v_key = ((256 * a[v_j]) + b[v_j]);
        v_p = (v_key & 2047);
        while ((r[v_p] >= 0) && (r[v_p] != v_key)) {
            v_p = ((v_p + 1) & 2047);
            v_probes += 1;
        }
        r[v_p] = v_key;
    }
    return v_probes;
}

// Binary heap insertion
export function task107(): number {
    let v_steps = 0;
    let v_k = 0;
    let v_p = 0;
    v_steps = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_k = v_i;
        while (v_k > 0) {
            v_p = (((v_k - 1) / 2) | 0);
            if (r[v_p] <= a[v_i]) {
                break;
            }
            r[v_k] = r[v_p];
            v_k = v_p;
            v_steps += 1;
        }
        r[v_k] = a[v_i];
    }
    return v_steps;
}

// Busy interval coverage
export function task108(): number {
    let v_active = 0;
    let v_peak = 0;
    for (let v_i = 0; v_i < 512; ++v_i) {
        r[v_i] = 0;
    }
    for (let v_i = 0; v_i < 2048; ++v_i) {
        r[a[v_i]] += 1;
        r[((a[v_i] + b[v_i]) + 1)] -= 1;
    }
    v_active = 0;
    v_peak = 0;
    for (let v_i = 0; v_i < 512; ++v_i) {
        v_active += r[v_i];
        v_peak = Math.max(v_peak, v_active);
    }
    return v_peak;
}

// Token bucket admissions
export function task109(): number {
    let v_tokens = 0;
    let v_accepted = 0;
    v_tokens = 1024;
    v_accepted = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_tokens = Math.min(1024, (v_tokens + (b[v_i] >> 1)));
        if (v_tokens >= a[v_i]) {
            v_tokens -= a[v_i];
            v_accepted += 1;
        }
    }
    return v_accepted;
}

// Binary cellular automaton step
export function task110(): number {
    let v_s = 0;
    let v_k = 0;
    let v_n = 0;
    let v_alive = 0;
    v_s = 0;
    for (let v_j = 1; v_j < 63; ++v_j) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_n = 0;
            for (let v_y0 = 0; v_y0 < 3; ++v_y0) {
                for (let v_x0 = 0; v_x0 < 3; ++v_x0) {
                    v_n += (a[(((v_k - 65) + (64 * v_y0)) + v_x0)] & 1);
                }
            }
            v_alive = (a[v_k] & 1);
            v_n -= v_alive;
            if ((v_n == 3) || ((v_n == 2) && (v_alive == 1))) {
                v_s += 1;
            }
        }
    }
    return v_s;
}

// Conway-style sandpile redistribution
export function task111(): number {
    let v_s = 0;
    let v_k = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        r[v_i] = (a[v_i] & 7);
    }
    v_s = 0;
    for (let v_j = 1; v_j < 63; ++v_j) {
        for (let v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            if (r[v_k] > 3) {
                r[v_k] -= 4;
                r[(v_k - 64)] += 1;
                r[(v_k + 64)] += 1;
                r[(v_k - 1)] += 1;
                r[(v_k + 1)] += 1;
                v_s += 1;
            }
        }
    }
    return v_s;
}

// Inventory reorder policy
export function task112(): number {
    let v_stock = 0;
    let v_cost = 0;
    let v_demand = 0;
    let v_lost = 0;
    v_stock = 340;
    v_cost = 0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        if (v_stock < 56) {
            v_stock += 200;
            v_cost += 20;
        }
        v_demand = (a[v_i] & 63);
        v_lost = Math.max(0, (v_demand - v_stock));
        v_stock = Math.max(0, (v_stock - v_demand));
        v_cost += ((v_lost * 5) + ((v_stock / 16) | 0));
    }
    return v_cost;
}

// Reservoir spill and discharge
export function task113(): number {
    let v_level = 0.0;
    let v_spill = 0.0;
    v_level = 0.25;
    v_spill = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_level += (0.12 * x[v_i]);
        v_spill += Math.max(0.0, (v_level - 1.0));
        v_level = Math.max(0.0, (Math.min(v_level, 1.0) - (y[v_i] * 0.1)));
    }
    return (v_spill + v_level);
}

// Traffic cellular rule
export function task114(): number {
    let v_moves = 0;
    let v_k = 0;
    for (let v_i = 0; v_i < 1024; ++v_i) {
        r[v_i] = (a[v_i] & 1);
    }
    v_moves = 0;
    for (let v_j = 0; v_j < 12; ++v_j) {
        for (let v_i = 0; v_i < 1024; ++v_i) {
            t[v_i] = 0;
        }
        for (let v_i = 0; v_i < 1024; ++v_i) {
            if (r[v_i] == 1) {
                v_k = ((v_i + 1) & 1023);
                if (r[v_k] == 0) {
                    t[v_k] = 1;
                    v_moves += 1;
                } else {
                    t[v_i] = 1;
                }
            }
        }
        for (let v_i = 0; v_i < 1024; ++v_i) {
            r[v_i] = t[v_i];
        }
    }
    return v_moves;
}

// PID tracking controller
export function task115(): number {
    let v_value = 0.0;
    let v_prior = 0.0;
    let v_integral = 0.0;
    let v_total = 0.0;
    let v_diff = 0.0;
    v_value = 0.0;
    v_prior = 0.0;
    v_integral = 0.0;
    v_total = 0.0;
    for (let v_i = 0; v_i < 4096; ++v_i) {
        v_diff = (x[v_i] - v_value);
        v_integral = Math.max((-1.0), Math.min((v_integral + v_diff), 1.0));
        v_value += (((0.17 * v_diff) + (0.006 * v_integral)) + (0.03 * (v_diff - v_prior)));
        v_prior = v_diff;
        v_total += (v_diff * v_diff);
    }
    return v_total;
}

// Bresenham line rasterization
export function task116(): number {
    let v_s = 0;
    let v_x0 = 0;
    let v_y0 = 0;
    let v_dx = 0;
    let v_dy = 0;
    let v_err = 0;
    let v_twice = 0;
    v_s = 0;
    for (let v_i = 0; v_i < 256; ++v_i) {
        v_x0 = 0;
        v_y0 = 0;
        v_dx = a[v_i];
        v_dy = (-b[v_i]);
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
export function task117(): number {
    let v_s = 0;
    let v_curr = 0;
    let v_nearest = 0;
    let v_chosen = 0;
    let v_dist = 0;
    for (let v_i = 0; v_i < 96; ++v_i) {
        r[v_i] = 0;
    }
    v_s = 0;
    v_curr = 0;
    r[0] = 1;
    for (let v_j = 1; v_j < 96; ++v_j) {
        v_nearest = 1000;
        v_chosen = 0;
        for (let v_k = 0; v_k < 96; ++v_k) {
            if (r[v_k] == 0) {
                v_dist = (Math.abs((a[v_curr] - a[v_k])) + Math.abs((b[v_curr] - b[v_k])));
                if (v_dist < v_nearest) {
                    v_nearest = v_dist;
                    v_chosen = v_k;
                }
            }
        }
        r[v_chosen] = 1;
        v_curr = v_chosen;
        v_s += v_nearest;
    }
    return v_s;
}

// Particle lifetime recycling
export function task118(): number {
    let v_n = 0;
    v_n = 0;
    for (let v_i = 0; v_i < 2048; ++v_i) {
        r[v_i] = a[v_i];
    }
    for (let v_j = 0; v_j < 16; ++v_j) {
        for (let v_i = 0; v_i < 2048; ++v_i) {
            r[v_i] -= 9;
            if (r[v_i] < 0) {
                r[v_i] += (b[v_i] + 16);
                v_n += 1;
            }
        }
    }
    return v_n;
}

// Capacity-constrained bin packing
export function task119(): number {
    let v_used = 0;
    let v_size = 0;
    let v_j = 0;
    v_used = 0;
    for (let v_i = 0; v_i < 384; ++v_i) {
        v_size = (1 + (a[v_i] & 127));
        v_j = 0;
        while ((v_j < v_used) && ((r[v_j] + v_size) > 256)) {
            v_j += 1;
        }
        if (v_j == v_used) {
            r[v_j] = 0;
            v_used += 1;
        }
        r[v_j] += v_size;
    }
    return v_used;
}
