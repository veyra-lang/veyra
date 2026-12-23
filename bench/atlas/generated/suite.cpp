template<typename T> inline T min(T x,T y){return x<y?x:y;}
template<typename T> inline T max(T x,T y){return x>y?x:y;}
inline int absI(int x){return x<0?-x:x;}
inline double absD(double x){return __builtin_fabs(x);}
alignas(16) static int a[4096];
alignas(16) static int b[4096];
alignas(16) static int r[4096];
alignas(16) static int t[4096];
alignas(16) static double x[4096];
alignas(16) static double y[4096];
alignas(16) static double z[4096];
alignas(16) static double w[4096];
extern "C" void* ptr(int i){switch(i){case 0:return a;case 1:return b;case 2:return r;case 3:return t;case 4:return x;case 5:return y;case 6:return z;case 7:return w;default:return nullptr;}}

// Sum of observations
extern "C" int task0() {
    int v_s = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += a[v_i];
    }
    return v_s;
}

// Minimum and maximum span
extern "C" int task1() {
    int v_lo = 0;
    int v_hi = 0;
    v_lo = 255;
    v_hi = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_lo = min(v_lo, a[v_i]);
        v_hi = max(v_hi, a[v_i]);
    }
    return (v_hi - v_lo);
}

// Squared error
extern "C" int task2() {
    int v_s = 0;
    int v_d = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_d = (a[v_i] - b[v_i]);
        v_s += (v_d * v_d);
    }
    return v_s;
}

// Mean absolute deviation
extern "C" int task3() {
    int v_s = 0;
    int v_avg = 0;
    int v_m = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += a[v_i];
    }
    v_avg = (v_s / 4096);
    v_m = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_m += absI((a[v_i] - v_avg));
    }
    return v_m;
}

// Most frequent byte
extern "C" int task4() {
    int v_k = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    for (int v_i = 0; v_i < 4096; ++v_i) {
        r[a[v_i]] += 1;
    }
    v_k = 0;
    for (int v_i = 1; v_i < 256; ++v_i) {
        if (r[v_i] > r[v_k]) {
            v_k = v_i;
        }
    }
    return v_k;
}

// Online variance
extern "C" double task5() {
    double v_mean = 0.0;
    double v_s = 0.0;
    double v_d = 0.0;
    v_mean = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_d = (x[v_i] - v_mean);
        v_mean += (v_d / double((v_i + 1)));
        v_s += (v_d * (x[v_i] - v_mean));
    }
    return (v_s / 4095.0);
}

// Covariance
extern "C" double task6() {
    double v_mx = 0.0;
    double v_my = 0.0;
    double v_s = 0.0;
    v_mx = 0.0;
    v_my = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_mx += x[v_i];
        v_my += y[v_i];
    }
    v_mx /= 4096.0;
    v_my /= 4096.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += ((x[v_i] - v_mx) * (y[v_i] - v_my));
    }
    return (v_s / 4095.0);
}

// Weighted mean
extern "C" double task7() {
    double v_v = 0.0;
    double v_mass = 0.0;
    v_v = 0.0;
    v_mass = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_mass += y[v_i];
        v_v += (x[v_i] * y[v_i]);
    }
    return (v_v / max(v_mass, 1e-06));
}

// Root mean square
extern "C" double task8() {
    double v_power = 0.0;
    v_power = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_power += (x[v_i] * x[v_i]);
    }
    return __builtin_sqrt((v_power / 4096.0));
}

// Pair collision count
extern "C" int task9() {
    int v_s = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += r[a[v_i]];
        r[a[v_i]] += 1;
    }
    return v_s;
}

// Population count by clearing low bits
extern "C" int task10() {
    int v_count = 0;
    int v_v = 0;
    v_count = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_v = a[v_i];
        while (v_v != 0) {
            v_v = (v_v & (v_v - 1));
            v_count += 1;
        }
    }
    return v_count;
}

// Parity folding
extern "C" int task11() {
    int v_s = 0;
    int v_v = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_v = a[v_i];
        v_v ^= (v_v >> 4);
        v_v ^= (v_v >> 2);
        v_v ^= (v_v >> 1);
        v_s += (v_v & 1);
    }
    return v_s;
}

// Decode Gray coordinates
extern "C" int task12() {
    int v_s = 0;
    int v_k = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_k = a[v_i];
        v_k ^= (v_k >> 1);
        v_k ^= (v_k >> 2);
        v_k ^= (v_k >> 4);
        v_s += v_k;
    }
    return v_s;
}

// Morton interleaving
extern "C" int task13() {
    int v_s = 0;
    int v_u = 0;
    int v_v = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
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
extern "C" int task14() {
    int v_best = 0;
    int v_span = 0;
    v_best = 0;
    v_span = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        if ((a[v_i] & 1) != 0) {
            v_span += 1;
            v_best = max(v_span, v_best);
        } else {
            v_span = 0;
        }
    }
    return v_best;
}

// Pack eight threshold flags
extern "C" int task15() {
    int v_s = 0;
    int v_k = 0;
    v_s = 0;
    for (int v_j = 0; v_j < 512; ++v_j) {
        v_k = 0;
        for (int v_i = 0; v_i < 8; ++v_i) {
            v_k |= ((a[((v_j * 8) + v_i)] >> 7) << v_i);
        }
        v_s += v_k;
    }
    return v_s;
}

// Reverse bits within octets
extern "C" int task16() {
    int v_s = 0;
    int v_v = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_v = a[v_i];
        v_v = (((v_v & 85) << 1) | ((v_v >> 1) & 85));
        v_v = (((v_v & 51) << 2) | ((v_v >> 2) & 51));
        v_s += (((v_v & 15) << 4) | (v_v >> 4));
    }
    return v_s;
}

// Hamming distance by nibble table
extern "C" int task17() {
    int v_s = 0;
    int v_v = 0;
    r[0] = 0;
    for (int v_k = 1; v_k < 16; ++v_k) {
        r[v_k] = (r[(v_k >> 1)] + (v_k & 1));
    }
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_v = (a[v_i] ^ b[v_i]);
        v_s += (r[(v_v & 15)] + r[(v_v >> 4)]);
    }
    return v_s;
}

// Unique values in paged bitsets
extern "C" int task18() {
    int v_n = 0;
    int v_w = 0;
    int v_flag = 0;
    for (int v_k = 0; v_k < 16; ++v_k) {
        r[v_k] = 0;
    }
    v_n = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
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
extern "C" int task19() {
    int v_s = 0;
    int v_v = 0;
    int v_k = 0;
    v_s = 0;
    for (int v_j = 1; v_j < 4096; ++v_j) {
        v_v = ((a[v_j] << 1) | (a[(v_j - 1)] >> 7));
        v_k = ((v_v ^ a[v_j]) & 255);
        v_k = (v_k - ((v_k >> 1) & 85));
        v_k = ((v_k & 51) + ((v_k >> 2) & 51));
        v_s += ((v_k + (v_k >> 4)) & 15);
    }
    return v_s;
}

// Sort blocks by insertion
extern "C" int task20() {
    int v_s = 0;
    int v_v = 0;
    int v_k = 0;
    v_s = 0;
    for (int v_j = 0; v_j < 64; ++v_j) {
        for (int v_i = 0; v_i < 64; ++v_i) {
            v_v = a[((v_j * 64) + v_i)];
            v_k = v_i;
            while ((v_k > 0) && (r[(v_k - 1)] > v_v)) {
                r[v_k] = r[(v_k - 1)];
                v_k -= 1;
            }
            r[v_k] = v_v;
        }
        for (int v_i = 0; v_i < 64; ++v_i) {
            v_s += (r[v_i] * (v_i + 1));
        }
    }
    return v_s;
}

// Counting sort with rank checksum
extern "C" int task21() {
    int v_s = 0;
    int v_k = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    for (int v_i = 0; v_i < 4096; ++v_i) {
        r[a[v_i]] += 1;
    }
    v_s = 0;
    v_k = 1;
    for (int v_i = 0; v_i < 256; ++v_i) {
        for (int v_j = 0; v_j < r[v_i]; ++v_j) {
            v_s += (v_i * v_k);
            v_k += 1;
        }
    }
    return v_s;
}

// Shell sort
extern "C" int task22() {
    int v_gap = 0;
    int v_value = 0;
    int v_k = 0;
    int v_s = 0;
    for (int v_i = 0; v_i < 1024; ++v_i) {
        r[v_i] = a[v_i];
    }
    v_gap = 512;
    while (v_gap > 0) {
        for (int v_i = v_gap; v_i < 1024; ++v_i) {
            v_value = r[v_i];
            v_k = v_i;
            while ((v_k >= v_gap) && (r[(v_k - v_gap)] > v_value)) {
                r[v_k] = r[(v_k - v_gap)];
                v_k -= v_gap;
            }
            r[v_k] = v_value;
        }
        v_gap = (v_gap / 2);
    }
    v_s = 0;
    for (int v_i = 0; v_i < 1024; ++v_i) {
        v_s += (r[v_i] * v_i);
    }
    return v_s;
}

// Binary lower bound
extern "C" int task23() {
    int v_s = 0;
    int v_v = 0;
    int v_l = 0;
    int v_h = 0;
    int v_q = 0;
    r[0] = 0;
    for (int v_i = 1; v_i < 4096; ++v_i) {
        r[v_i] = (r[(v_i - 1)] + (a[v_i] & 3));
    }
    v_s = 0;
    for (int v_j = 0; v_j < 512; ++v_j) {
        v_v = (b[v_j] * 24);
        v_l = 0;
        v_h = 4096;
        while (v_l < v_h) {
            v_q = ((v_l + v_h) / 2);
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
extern "C" int task24() {
    int v_p = 0;
    int v_q = 0;
    int v_s = 0;
    r[0] = 0;
    t[0] = 0;
    for (int v_i = 1; v_i < 2048; ++v_i) {
        r[v_i] = (r[(v_i - 1)] + (a[v_i] & 3));
        t[v_i] = (t[(v_i - 1)] + (b[v_i] & 3));
    }
    v_p = 0;
    v_q = 0;
    v_s = 0;
    for (int v_k = 0; v_k < 4096; ++v_k) {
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
extern "C" int task25() {
    int v_k = 0;
    int v_s = 0;
    v_k = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        if (a[v_i] < 128) {
            r[v_k] = a[v_i];
            v_k += 1;
        }
    }
    for (int v_i = 0; v_i < 4096; ++v_i) {
        if (a[v_i] >= 128) {
            r[v_k] = a[v_i];
            v_k += 1;
        }
    }
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += (r[v_i] * (v_i & 31));
    }
    return v_s;
}

// Streaming top eight
extern "C" int task26() {
    int v_v = 0;
    int v_k = 0;
    int v_s = 0;
    for (int v_i = 0; v_i < 8; ++v_i) {
        r[v_i] = (-1);
    }
    for (int v_i = 0; v_i < 4096; ++v_i) {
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
    for (int v_rank = 0; v_rank < 8; ++v_rank) {
        v_s += r[v_rank];
    }
    return v_s;
}

// Nearest neighbour on a number line
extern "C" int task27() {
    int v_s = 0;
    int v_d = 0;
    v_s = 0;
    for (int v_j = 0; v_j < 128; ++v_j) {
        v_d = 256;
        for (int v_i = 0; v_i < 512; ++v_i) {
            v_d = min(v_d, absI((a[v_i] - b[v_j])));
        }
        v_s += v_d;
    }
    return v_s;
}

// First match for each search key
extern "C" int task28() {
    int v_s = 0;
    int v_i = 0;
    v_s = 0;
    for (int v_j = 0; v_j < 128; ++v_j) {
        v_i = 0;
        while ((v_i < 512) && (a[v_i] != b[v_j])) {
            v_i += 1;
        }
        v_s += v_i;
    }
    return v_s;
}

// Tournament selection
extern "C" int task29() {
    int v_n = 0;
    int v_p = 0;
    int v_q = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        r[v_i] = v_i;
    }
    v_n = 4096;
    while (v_n > 1) {
        v_n = (v_n / 2);
        for (int v_i = 0; v_i < v_n; ++v_i) {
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
extern "C" int task30() {
    int v_prev = 0;
    int v_span = 0;
    int v_size = 0;
    int v_v = 0;
    v_prev = (-1);
    v_span = 0;
    v_size = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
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
extern "C" int task31() {
    int v_p = 0;
    int v_s = 0;
    v_p = 0;
    for (int v_i = 0; v_i < 512; ++v_i) {
        for (int v_j = 0; v_j < (1 + (b[v_i] & 7)); ++v_j) {
            r[v_p] = a[v_i];
            v_p += 1;
        }
    }
    v_s = 0;
    for (int v_k = 0; v_k < v_p; ++v_k) {
        v_s += (r[v_k] * (v_k & 15));
    }
    return v_s;
}

// Delta decode byte stream
extern "C" int task32() {
    int v_v = 0;
    int v_s = 0;
    v_v = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_v = ((v_v + a[v_i]) & 255);
        v_s += v_v;
    }
    return v_s;
}

// UTF-8 leading-byte classes
extern "C" int task33() {
    int v_s = 0;
    int v_v = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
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
extern "C" int task34() {
    int v_depth = 0;
    int v_peak = 0;
    int v_k = 0;
    v_depth = 0;
    v_peak = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_k = (a[v_i] & 15);
        if (v_k < 3) {
            v_depth += 1;
        } else {
            if (v_k < 6) {
                v_depth = max(0, (v_depth - 1));
            }
        }
        v_peak = max(v_peak, v_depth);
    }
    return ((v_peak * 4097) + v_depth);
}

// Longest text line
extern "C" int task35() {
    int v_k = 0;
    int v_best = 0;
    v_k = 0;
    v_best = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        if ((a[v_i] & 31) == 10) {
            v_best = max(v_k, v_best);
            v_k = 0;
        } else {
            v_k += 1;
        }
    }
    return max(v_k, v_best);
}

// ASCII case folding
extern "C" int task36() {
    int v_s = 0;
    int v_ch = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_ch = a[v_i];
        if ((v_ch >= 97) && (v_ch <= 122)) {
            v_ch -= 32;
        }
        v_s += v_ch;
    }
    return v_s;
}

// Normalize line endings
extern "C" int task37() {
    int v_s = 0;
    int v_k = 0;
    int v_v = 0;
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
extern "C" int task38() {
    int v_inside = 0;
    int v_s = 0;
    int v_ch = 0;
    v_inside = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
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
extern "C" int task39() {
    int v_word = 0;
    int v_n = 0;
    int v_v = 0;
    v_word = 0;
    v_n = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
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
extern "C" int task40() {
    r[0] = a[0];
    for (int v_i = 1; v_i < 64; ++v_i) {
        r[v_i] = (r[(v_i - 1)] + a[v_i]);
    }
    for (int v_j = 1; v_j < 64; ++v_j) {
        r[0] += a[(v_j * 64)];
        for (int v_k = 1; v_k < 64; ++v_k) {
            r[v_k] = (min(r[v_k], r[(v_k - 1)]) + a[((v_j * 64) + v_k)]);
        }
    }
    return r[63];
}

// Levenshtein distance
extern "C" int task41() {
    int v_old = 0;
    int v_swap = 0;
    int v_diff = 0;
    for (int v_j = 0; v_j < 129; ++v_j) {
        r[v_j] = v_j;
    }
    for (int v_i = 1; v_i < 129; ++v_i) {
        v_old = r[0];
        r[0] = v_i;
        for (int v_j = 1; v_j < 129; ++v_j) {
            v_swap = r[v_j];
            v_diff = 0;
            if (a[(v_i - 1)] != b[(v_j - 1)]) {
                v_diff = 1;
            }
            r[v_j] = min((r[(v_j - 1)] + 1), min((v_swap + 1), (v_old + v_diff)));
            v_old = v_swap;
        }
    }
    return r[128];
}

// Longest common subsequence
extern "C" int task42() {
    int v_old = 0;
    int v_v = 0;
    for (int v_i = 0; v_i < 129; ++v_i) {
        r[v_i] = 0;
    }
    for (int v_i = 0; v_i < 128; ++v_i) {
        v_old = 0;
        for (int v_j = 1; v_j < 129; ++v_j) {
            v_v = r[v_j];
            if ((a[v_i] % 16) == (b[(v_j - 1)] % 16)) {
                r[v_j] = (v_old + 1);
            } else {
                r[v_j] = max(r[v_j], r[(v_j - 1)]);
            }
            v_old = v_v;
        }
    }
    return r[128];
}

// Zero-one knapsack
extern "C" int task43() {
    int v_weight = 0;
    int v_k = 0;
    for (int v_i = 0; v_i < 257; ++v_i) {
        r[v_i] = 0;
    }
    for (int v_j = 0; v_j < 96; ++v_j) {
        v_weight = (1 + (a[v_j] & 31));
        v_k = 256;
        while (v_k >= v_weight) {
            r[v_k] = max(r[v_k], (r[(v_k - v_weight)] + b[v_j]));
            v_k -= 1;
        }
    }
    return r[256];
}

// Increasing subsequence length
extern "C" int task44() {
    int v_k = 0;
    v_k = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 1;
        for (int v_j = 0; v_j < v_i; ++v_j) {
            if (a[v_i] > a[v_j]) {
                r[v_i] = max(r[v_i], (r[v_j] + 1));
            }
        }
        v_k = max(v_k, r[v_i]);
    }
    return v_k;
}

// Breadth-first search depths
extern "C" int task45() {
    int v_start = 0;
    int v_end = 0;
    int v_s = 0;
    int v_v = 0;
    for (int v_i = 0; v_i < 64; ++v_i) {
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
        for (int v_k = 0; v_k < 64; ++v_k) {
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
extern "C" int task46() {
    int v_p = 0;
    int v_s = 0;
    for (int v_i = 0; v_i < 1024; ++v_i) {
        r[v_i] = (a[v_i] + 1);
    }
    for (int v_i = 0; v_i < 32; ++v_i) {
        r[(v_i * 33)] = 0;
    }
    for (int v_k = 0; v_k < 32; ++v_k) {
        for (int v_i = 0; v_i < 32; ++v_i) {
            for (int v_j = 0; v_j < 32; ++v_j) {
                v_p = ((v_i * 32) + v_j);
                r[v_p] = min(r[v_p], (r[((v_i * 32) + v_k)] + r[((v_k * 32) + v_j)]));
            }
        }
    }
    v_s = 0;
    for (int v_i = 0; v_i < 1024; ++v_i) {
        v_s += r[v_i];
    }
    return v_s;
}

// Dijkstra on a dense graph
extern "C" int task47() {
    int v_s = 0;
    int v_best = 0;
    int v_v = 0;
    for (int v_i = 0; v_i < 64; ++v_i) {
        r[v_i] = 100000;
        t[v_i] = 0;
    }
    r[0] = 0;
    v_s = 0;
    for (int v_j = 0; v_j < 64; ++v_j) {
        v_best = 100001;
        v_v = 0;
        for (int v_k = 0; v_k < 64; ++v_k) {
            if ((t[v_k] == 0) && (r[v_k] < v_best)) {
                v_v = v_k;
                v_best = r[v_k];
            }
        }
        v_s += v_best;
        t[v_v] = 1;
        for (int v_k = 0; v_k < 64; ++v_k) {
            r[v_k] = min(r[v_k], ((v_best + a[((v_v * 64) + v_k)]) + 1));
        }
    }
    return v_s;
}

// Minimum spanning tree cost
extern "C" int task48() {
    int v_s = 0;
    int v_v = 0;
    int v_best = 0;
    for (int v_i = 0; v_i < 64; ++v_i) {
        r[v_i] = 500;
        t[v_i] = 0;
    }
    r[0] = 0;
    v_s = 0;
    for (int v_j = 0; v_j < 64; ++v_j) {
        v_v = 0;
        v_best = 501;
        for (int v_i = 0; v_i < 64; ++v_i) {
            if ((t[v_i] == 0) && (r[v_i] < v_best)) {
                v_best = r[v_i];
                v_v = v_i;
            }
        }
        v_s += v_best;
        t[v_v] = 1;
        for (int v_i = 0; v_i < 64; ++v_i) {
            r[v_i] = min(r[v_i], a[((min(v_i, v_v) * 64) + max(v_i, v_v))]);
        }
    }
    return v_s;
}

// Matrix-chain multiplication cost
extern "C" int task49() {
    int v_j = 0;
    int v_value = 0;
    int v_c = 0;
    for (int v_i = 0; v_i < 32; ++v_i) {
        r[((32 * v_i) + v_i)] = 0;
    }
    for (int v_size = 1; v_size < 32; ++v_size) {
        for (int v_i = 0; v_i < (32 - v_size); ++v_i) {
            v_j = (v_i + v_size);
            v_value = 1000000000;
            for (int v_k = v_i; v_k < v_j; ++v_k) {
                v_c = (((a[v_i] + 1) * (a[(v_k + 1)] + 1)) * (a[(v_j + 1)] + 1));
                v_value = min(v_value, ((r[((32 * v_i) + v_k)] + r[((32 * (v_k + 1)) + v_j)]) + v_c));
            }
            r[((32 * v_i) + v_j)] = v_value;
        }
    }
    return r[31];
}

// 3 × 3 Gaussian blur
extern "C" int task50() {
    int v_s = 0;
    int v_k = 0;
    int v_mid = 0;
    int v_up = 0;
    int v_down = 0;
    v_s = 0;
    for (int v_j = 1; v_j < 63; ++v_j) {
        for (int v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_mid = ((a[(v_k - 1)] + (2 * a[v_k])) + a[(v_k + 1)]);
            v_up = ((a[(v_k - 65)] + (2 * a[(v_k - 64)])) + a[(v_k - 63)]);
            v_down = ((a[(v_k + 63)] + (2 * a[(v_k + 64)])) + a[(v_k + 65)]);
            v_s += ((((2 * v_mid) + v_up) + v_down) / 16);
        }
    }
    return v_s;
}

// Sobel edge magnitude
extern "C" int task51() {
    int v_s = 0;
    int v_k = 0;
    int v_dx = 0;
    int v_dy = 0;
    v_s = 0;
    for (int v_j = 1; v_j < 63; ++v_j) {
        for (int v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_dx = (((((a[(v_k - 63)] + (2 * a[(v_k + 1)])) + a[(v_k + 65)]) - a[(v_k - 65)]) - (2 * a[(v_k - 1)])) - a[(v_k + 63)]);
            v_dy = (((((a[(v_k + 63)] + (2 * a[(v_k + 64)])) + a[(v_k + 65)]) - a[(v_k - 65)]) - (2 * a[(v_k - 64)])) - a[(v_k - 63)]);
            v_s += (absI(v_dx) + absI(v_dy));
        }
    }
    return v_s;
}

// Cross-shaped median filter
extern "C" int task52() {
    int v_s = 0;
    int v_k = 0;
    int v_temp = 0;
    v_s = 0;
    for (int v_j = 1; v_j < 63; ++v_j) {
        for (int v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            r[0] = a[v_k];
            r[1] = a[(v_k - 1)];
            r[2] = a[(v_k + 1)];
            r[3] = a[(v_k - 64)];
            r[4] = a[(v_k + 64)];
            for (int v_p = 0; v_p < 3; ++v_p) {
                for (int v_q = (v_p + 1); v_q < 5; ++v_q) {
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
extern "C" int task53() {
    int v_s = 0;
    int v_i = 0;
    int v_lo = 0;
    int v_hi = 0;
    int v_p = 0;
    v_s = 0;
    for (int v_row = 1; v_row < 63; ++v_row) {
        for (int v_col = 1; v_col < 63; ++v_col) {
            v_i = ((v_row * 64) + v_col);
            v_lo = 255;
            v_hi = 0;
            for (int v_j = 0; v_j < 3; ++v_j) {
                v_p = ((v_i + (v_j * 64)) - 65);
                for (int v_k = 0; v_k < 3; ++v_k) {
                    v_lo = min(v_lo, a[(v_p + v_k)]);
                    v_hi = max(v_hi, a[(v_p + v_k)]);
                }
            }
            v_s += (v_hi - v_lo);
        }
    }
    return v_s;
}

// Alpha compositing
extern "C" int task54() {
    int v_s = 0;
    int v_alpha = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_alpha = (v_i & 255);
        v_s += ((((a[v_i] * v_alpha) + (b[v_i] * (255 - v_alpha))) + 127) / 255);
    }
    return v_s;
}

// Error diffusion dithering
extern "C" int task55() {
    int v_count = 0;
    int v_k = 0;
    int v_v = 0;
    int v_diff = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        r[v_i] = a[v_i];
    }
    v_count = 0;
    for (int v_j = 0; v_j < 63; ++v_j) {
        for (int v_i = 1; v_i < 63; ++v_i) {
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
extern "C" int task56() {
    int v_s = 0;
    int v_j = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 1365; ++v_i) {
        v_j = (3 * v_i);
        v_s += ((((77 * a[v_j]) + (150 * a[(v_j + 1)])) + (29 * a[(v_j + 2)])) >> 8);
    }
    return v_s;
}

// Integral image and box sums
extern "C" int task57() {
    int v_v = 0;
    int v_k = 0;
    int v_s = 0;
    for (int v_j = 0; v_j < 64; ++v_j) {
        v_v = 0;
        for (int v_i = 0; v_i < 64; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_v += a[v_k];
            r[v_k] = v_v;
            if (v_j > 0) {
                r[v_k] += r[(v_k - 64)];
            }
        }
    }
    v_s = 0;
    for (int v_j = 7; v_j < 64; ++v_j) {
        for (int v_i = 7; v_i < 64; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_s += (((r[v_k] - r[(v_k - 7)]) - r[(v_k - 448)]) + r[(v_k - 455)]);
        }
    }
    return v_s;
}

// Histogram equalization
extern "C" int task58() {
    int v_total = 0;
    int v_s = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = 0;
    }
    for (int v_i = 0; v_i < 4096; ++v_i) {
        r[a[v_i]] += 1;
    }
    v_total = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        v_total += r[v_i];
        t[v_i] = ((v_total * 255) >> 12);
    }
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += t[a[v_i]];
    }
    return v_s;
}

// Subpixel translation
extern "C" double task59() {
    double v_s = 0.0;
    int v_p = 0;
    double v_a0 = 0.0;
    double v_a1 = 0.0;
    v_s = 0.0;
    for (int v_j = 0; v_j < 63; ++v_j) {
        for (int v_i = 0; v_i < 63; ++v_i) {
            v_p = ((64 * v_j) + v_i);
            v_a0 = (x[v_p] + ((x[(v_p + 1)] - x[v_p]) * 0.35));
            v_a1 = (x[(v_p + 64)] + ((x[(v_p + 65)] - x[(v_p + 64)]) * 0.35));
            v_s += (v_a0 + ((v_a1 - v_a0) * 0.67));
        }
    }
    return v_s;
}

// Symplectic spring step
extern "C" double task60() {
    double v_s = 0.0;
    double v_v = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_v = (y[v_i] - (x[v_i] * 0.1));
        z[v_i] = (x[v_i] + (v_v * 0.016));
        v_s += z[v_i];
    }
    return v_s;
}

// Verlet chain with damping
extern "C" double task61() {
    double v_total = 0.0;
    double v_acceleration = 0.0;
    v_total = 0.0;
    for (int v_i = 1; v_i < 4095; ++v_i) {
        v_acceleration = ((x[(v_i - 1)] + x[(v_i + 1)]) - (2.0 * x[v_i]));
        z[v_i] = ((x[v_i] + ((x[v_i] - y[v_i]) * 0.935)) + (v_acceleration * 0.012));
        v_total += z[v_i];
    }
    return v_total;
}

// Softened pairwise gravity
extern "C" double task62() {
    double v_s = 0.0;
    double v_force = 0.0;
    double v_dx = 0.0;
    double v_dy = 0.0;
    double v_d = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 96; ++v_i) {
        v_force = 0.0;
        for (int v_j = 0; v_j < 96; ++v_j) {
            v_dx = (x[v_j] - x[v_i]);
            v_dy = (y[v_j] - y[v_i]);
            v_d = (((v_dx * v_dx) + (v_dy * v_dy)) + 0.001);
            v_force += (v_dx / (v_d * __builtin_sqrt(v_d)));
        }
        v_s += (v_force * v_force);
    }
    return v_s;
}

// Pendulum with a cubic restoring term
extern "C" double task63() {
    double v_total = 0.0;
    double v_p = 0.0;
    double v_v = 0.0;
    v_total = 0.0;
    for (int v_i = 0; v_i < 128; ++v_i) {
        v_p = x[v_i];
        v_v = y[v_i];
        for (int v_j = 0; v_j < 80; ++v_j) {
            v_v -= (0.02 * (v_p - (((v_p * v_p) * v_p) / 6.0)));
            v_p += (0.02 * v_v);
        }
        v_total += v_p;
    }
    return v_total;
}

// One-dimensional collision impulses
extern "C" double task64() {
    double v_s = 0.0;
    double v_gap = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4095; ++v_i) {
        v_gap = (x[v_i] - x[(v_i + 1)]);
        if ((v_gap < 0.025) && (v_gap > (-0.025)) && (y[v_i] > y[(v_i + 1)])) {
            v_s += (((y[v_i] - y[(v_i + 1)]) * 1.9) / ((x[v_i] + x[(v_i + 1)]) + 0.01));
        }
    }
    return v_s;
}

// Finite difference wave equation
extern "C" double task65() {
    double v_s = 0.0;
    int v_k = 0;
    double v_lap = 0.0;
    v_s = 0.0;
    for (int v_j = 1; v_j < 63; ++v_j) {
        for (int v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_lap = ((((x[(v_k - 1)] + x[(v_k + 1)]) + x[(v_k - 64)]) + x[(v_k + 64)]) - (4.0 * x[v_k]));
            z[v_k] = (((2.0 * x[v_k]) - y[v_k]) + (0.15 * v_lap));
            v_s += (z[v_k] * z[v_k]);
        }
    }
    return v_s;
}

// Heat relaxation in place
extern "C" double task66() {
    int v_k = 0;
    double v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        z[v_i] = x[v_i];
    }
    for (int v_passNo = 0; v_passNo < 4; ++v_passNo) {
        for (int v_i = 1; v_i < 63; ++v_i) {
            for (int v_j = 1; v_j < 63; ++v_j) {
                v_k = ((v_i * 64) + v_j);
                z[v_k] = (0.25 * (((z[(v_k - 1)] + z[(v_k + 1)]) + z[(v_k - 64)]) + z[(v_k + 64)]));
            }
        }
    }
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += z[v_i];
    }
    return v_s;
}

// Rigid body moment of inertia
extern "C" double task67() {
    double v_mass = 0.0;
    double v_mean = 0.0;
    double v_centre = 0.0;
    double v_s = 0.0;
    double v_dist = 0.0;
    v_mass = 0.0;
    v_mean = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_mass += x[v_i];
        v_mean += (x[v_i] * y[v_i]);
    }
    v_centre = (v_mean / max(1e-06, v_mass));
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_dist = (y[v_i] - v_centre);
        v_s += ((v_dist * v_dist) * x[v_i]);
    }
    return v_s;
}

// Runge-Kutta logistic trajectories
extern "C" double task68() {
    double v_total = 0.0;
    double v_p = 0.0;
    double v_h = 0.0;
    double v_a0 = 0.0;
    double v_a1 = 0.0;
    double v_a2 = 0.0;
    double v_a3 = 0.0;
    v_total = 0.0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        v_p = x[v_i];
        v_h = 0.03;
        for (int v_j = 0; v_j < 32; ++v_j) {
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
extern "C" double task69() {
    double v_total = 0.0;
    double v_p = 0.0;
    double v_v = 0.0;
    v_total = 0.0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        v_p = x[v_i];
        v_v = y[v_i];
        for (int v_j = 0; v_j < 96; ++v_j) {
            v_v -= ((9.81 + ((0.15 * v_v) * absD(v_v))) * 0.016);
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
extern "C" int task70() {
    int v_s = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 2048; ++v_i) {
        if ((absI((a[v_i] - a[(v_i + 2048)])) < 31) && (absI((b[v_i] - b[(v_i + 2048)])) < 47)) {
            v_s += 1;
        }
    }
    return v_s;
}

// Points inside a disk
extern "C" int task71() {
    int v_s = 0;
    int v_u = 0;
    int v_v = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_u = (a[v_i] - 122);
        v_v = (b[v_i] - 139);
        if (((v_u * v_u) + (v_v * v_v)) <= (72 * 72)) {
            v_s += 1;
        }
    }
    return v_s;
}

// Signed distance to a capsule
extern "C" double task72() {
    double v_s = 0.0;
    double v_dx = 0.0;
    double v_dy = 0.0;
    double v_d = 0.0;
    double v_ux = 0.0;
    double v_uy = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_dx = (x[v_i] - 0.18);
        v_dy = (y[v_i] - 0.32);
        v_d = max(0.0, min(1.0, (((0.53 * v_dx) + (0.4 * v_dy)) / 0.4409)));
        v_ux = (v_dx - (v_d * 0.53));
        v_uy = (v_dy - (v_d * 0.4));
        v_s += (__builtin_sqrt(((v_ux * v_ux) + (v_uy * v_uy))) - 0.07);
    }
    return v_s;
}

// Signed area of a polygon
extern "C" double task73() {
    double v_s = 0.0;
    int v_j = 0;
    v_s = 0.0;
    v_j = 4095;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += ((x[v_j] * y[v_i]) - (y[v_j] * x[v_i]));
        v_j = v_i;
    }
    return (v_s * 0.5);
}

// Polyline arc length
extern "C" double task74() {
    double v_s = 0.0;
    double v_u = 0.0;
    double v_v = 0.0;
    v_s = 0.0;
    for (int v_i = 1; v_i < 4096; ++v_i) {
        v_u = (x[v_i] - x[(v_i - 1)]);
        v_v = (y[v_i] - y[(v_i - 1)]);
        v_s += __builtin_sqrt(((v_u * v_u) + (v_v * v_v)));
    }
    return v_s;
}

// Exposed faces in a voxel chunk
extern "C" int task75() {
    int v_s = 0;
    v_s = 0;
    for (int v_k = 0; v_k < 4096; ++v_k) {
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
extern "C" int task76() {
    int v_s = 0;
    int v_k = 0;
    v_s = 0;
    for (int v_h = 1; v_h < 15; ++v_h) {
        for (int v_j = 1; v_j < 15; ++v_j) {
            for (int v_i = 1; v_i < 15; ++v_i) {
                v_k = (((256 * v_h) + (16 * v_j)) + v_i);
                v_s += absI((((((((6 * a[v_k]) - a[(v_k - 1)]) - a[(v_k + 1)]) - a[(v_k - 16)]) - a[(v_k + 16)]) - a[(v_k - 256)]) - a[(v_k + 256)]));
            }
        }
    }
    return v_s;
}

// Height map from vertical occupancy
extern "C" int task77() {
    int v_s = 0;
    int v_h = 0;
    v_s = 0;
    for (int v_j = 0; v_j < 256; ++v_j) {
        v_h = 15;
        while ((v_h >= 0) && (a[(v_j + (256 * v_h))] < 236)) {
            v_h -= 1;
        }
        v_s += (v_h + 1);
    }
    return v_s;
}

// Depth buffer occlusion test
extern "C" int task78() {
    int v_s = 0;
    int v_k = 0;
    for (int v_j = 0; v_j < 256; ++v_j) {
        r[v_j] = 256;
    }
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_k = a[v_i];
        if (b[v_i] < r[v_k]) {
            r[v_k] = b[v_i];
            v_s += 1;
        }
    }
    return v_s;
}

// Point-in-polygon ray crossing
extern "C" int task79() {
    int v_s = 0;
    int v_odd = 0;
    int v_j = 0;
    double v_cross = 0.0;
    v_s = 0;
    for (int v_k = 0; v_k < 128; ++v_k) {
        v_odd = 0;
        v_j = 63;
        for (int v_i = 0; v_i < 64; ++v_i) {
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
extern "C" double task80() {
    double v_s = 0.0;
    double v_v = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 64; ++v_i) {
        v_v = 0.0;
        for (int v_j = 0; v_j < 64; ++v_j) {
            v_v += (x[((v_i * 64) + v_j)] * y[v_j]);
        }
        v_s += v_v;
    }
    return v_s;
}

// 32 by 32 matrix product
extern "C" double task81() {
    double v_s = 0.0;
    double v_v = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 32; ++v_i) {
        for (int v_j = 0; v_j < 32; ++v_j) {
            v_v = 0.0;
            for (int v_k = 0; v_k < 32; ++v_k) {
                v_v += (x[((v_i * 32) + v_k)] * y[((v_k * 32) + v_j)]);
            }
            z[((v_i * 32) + v_j)] = v_v;
        }
    }
    for (int v_i = 0; v_i < 1024; ++v_i) {
        v_s += (z[v_i] * z[v_i]);
    }
    return v_s;
}

// L2 normalization
extern "C" double task82() {
    double v_power = 0.0;
    double v_length = 0.0;
    double v_total = 0.0;
    v_power = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_power += (x[v_i] * x[v_i]);
    }
    v_length = __builtin_sqrt((v_power + 1e-05));
    v_total = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        z[v_i] = (x[v_i] / v_length);
        v_total += z[v_i];
    }
    return v_total;
}

// Layer normalization with gain
extern "C" double task83() {
    double v_s = 0.0;
    double v_avg = 0.0;
    double v_var0 = 0.0;
    double v_dif = 0.0;
    double v_scale = 0.0;
    v_s = 0.0;
    for (int v_j = 0; v_j < 64; ++v_j) {
        v_avg = 0.0;
        v_var0 = 0.0;
        for (int v_i = 0; v_i < 64; ++v_i) {
            v_avg += x[((v_j * 64) + v_i)];
        }
        v_avg /= 64.0;
        for (int v_i = 0; v_i < 64; ++v_i) {
            v_dif = (x[((v_j * 64) + v_i)] - v_avg);
            v_var0 += (v_dif * v_dif);
        }
        v_scale = (1.0 / __builtin_sqrt((1e-05 + (v_var0 / 64.0))));
        for (int v_i = 0; v_i < 64; ++v_i) {
            v_s += (((x[((v_j * 64) + v_i)] - v_avg) * y[v_i]) * v_scale);
        }
    }
    return v_s;
}

// Hard sigmoid activation
extern "C" double task84() {
    double v_total = 0.0;
    v_total = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_total += max(0.0, min(1.0, ((1.8 * x[v_i]) - 0.4)));
    }
    return v_total;
}

// Symmetric per-row quantization
extern "C" int task85() {
    int v_total = 0;
    double v_peak = 0.0;
    double v_scale = 0.0;
    v_total = 0;
    for (int v_i = 0; v_i < 64; ++v_i) {
        v_peak = 1e-05;
        for (int v_k = 0; v_k < 64; ++v_k) {
            v_peak = max(v_peak, absD((x[((v_i * 64) + v_k)] - 0.5)));
        }
        v_scale = (127.0 / v_peak);
        for (int v_k = 0; v_k < 64; ++v_k) {
            v_total += int(((x[((v_i * 64) + v_k)] - 0.5) * v_scale));
        }
    }
    return v_total;
}

// Least squares gradient step
extern "C" double task86() {
    double v_slope = 0.0;
    double v_bias = 0.0;
    double v_dm = 0.0;
    double v_db = 0.0;
    double v_err = 0.0;
    v_slope = 0.0;
    v_bias = 0.0;
    for (int v_j = 0; v_j < 12; ++v_j) {
        v_dm = 0.0;
        v_db = 0.0;
        for (int v_i = 0; v_i < 1024; ++v_i) {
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
extern "C" double task87() {
    double v_s = 0.0;
    double v_best = 0.0;
    double v_dx = 0.0;
    double v_dy = 0.0;
    v_s = 0.0;
    for (int v_j = 8; v_j < 1024; ++v_j) {
        v_best = 4.0;
        for (int v_i = 0; v_i < 8; ++v_i) {
            v_dx = (x[v_j] - x[v_i]);
            v_dy = (y[v_j] - y[v_i]);
            v_best = min(v_best, ((v_dx * v_dx) + (v_dy * v_dy)));
        }
        v_s += v_best;
    }
    return v_s;
}

// Pairwise cosine similarities
extern "C" double task88() {
    double v_total = 0.0;
    double v_ab = 0.0;
    double v_aa = 0.0;
    double v_bb = 0.0;
    double v_u = 0.0;
    double v_v = 0.0;
    v_total = 0.0;
    for (int v_j = 0; v_j < 64; ++v_j) {
        v_ab = 0.0;
        v_aa = 0.0;
        v_bb = 0.0;
        for (int v_i = 0; v_i < 64; ++v_i) {
            v_u = x[((v_j * 64) + v_i)];
            v_v = y[((v_j * 64) + v_i)];
            v_ab += (v_u * v_v);
            v_aa += (v_u * v_u);
            v_bb += (v_v * v_v);
        }
        v_total += (v_ab / __builtin_sqrt(((v_aa * v_bb) + 1e-05)));
    }
    return v_total;
}

// Positive linear attention head
extern "C" double task89() {
    double v_s = 0.0;
    double v_num = 0.0;
    double v_den = 0.0;
    for (int v_k = 0; v_k < 16; ++v_k) {
        z[v_k] = 0.0;
        w[v_k] = 0.0;
    }
    for (int v_j = 0; v_j < 128; ++v_j) {
        for (int v_i = 0; v_i < 16; ++v_i) {
            z[v_i] += (x[((v_j * 16) + v_i)] * y[v_j]);
            w[v_i] += x[((v_j * 16) + v_i)];
        }
    }
    v_s = 0.0;
    for (int v_j = 0; v_j < 128; ++v_j) {
        v_num = 0.0;
        v_den = 0.0;
        for (int v_i = 0; v_i < 16; ++v_i) {
            v_num += (y[((v_j * 16) + v_i)] * z[v_i]);
            v_den += (y[((v_j * 16) + v_i)] * w[v_i]);
        }
        v_s += (v_num / (v_den + 1e-05));
    }
    return v_s;
}

// Moving average with rolling sum
extern "C" int task90() {
    int v_total = 0;
    int v_s = 0;
    v_total = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_s += a[v_i];
        if (v_i >= 32) {
            v_s -= a[(v_i - 32)];
        }
        v_total += (v_s >> 5);
    }
    return v_total;
}

// Eight-tap FIR filter
extern "C" double task91() {
    double v_s = 0.0;
    double v_v = 0.0;
    v_s = 0.0;
    for (int v_i = 7; v_i < 4096; ++v_i) {
        v_v = 0.0;
        for (int v_j = 0; v_j < 8; ++v_j) {
            v_v += (x[(v_i - v_j)] * y[v_j]);
        }
        v_s += (v_v * v_v);
    }
    return v_s;
}

// First-order high pass
extern "C" double task92() {
    double v_last = 0.0;
    double v_s = 0.0;
    v_last = 0.0;
    v_s = 0.0;
    for (int v_i = 1; v_i < 4096; ++v_i) {
        v_last = (0.98 * ((v_last + x[v_i]) - x[(v_i - 1)]));
        v_s += absD(v_last);
    }
    return v_s;
}

// Autocorrelation lag bank
extern "C" double task93() {
    double v_s = 0.0;
    double v_q = 0.0;
    v_s = 0.0;
    for (int v_lag = 1; v_lag < 33; ++v_lag) {
        v_q = 0.0;
        for (int v_i = v_lag; v_i < 1024; ++v_i) {
            v_q += (x[v_i] * x[(v_i - v_lag)]);
        }
        v_s += (v_q * v_q);
    }
    return v_s;
}

// Matched-filter peak
extern "C" double task94() {
    double v_best = 0.0;
    double v_v = 0.0;
    v_best = 0.0;
    for (int v_i = 0; v_i < 512; ++v_i) {
        v_v = 0.0;
        for (int v_j = 0; v_j < 64; ++v_j) {
            v_v += (x[(v_i + v_j)] * y[v_j]);
        }
        v_best = max(v_best, v_v);
    }
    return v_best;
}

// Haar multiscale detail energy
extern "C" double task95() {
    int v_n = 0;
    double v_s = 0.0;
    double v_diff = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        z[v_i] = x[v_i];
    }
    v_n = 4096;
    v_s = 0.0;
    while (v_n > 1) {
        v_n = (v_n / 2);
        for (int v_j = 0; v_j < v_n; ++v_j) {
            v_diff = (z[(2 * v_j)] - z[((2 * v_j) + 1)]);
            v_s += (v_diff * v_diff);
            z[v_j] = ((z[(2 * v_j)] + z[((2 * v_j) + 1)]) * 0.5);
        }
    }
    return v_s;
}

// Local peak detection
extern "C" int task96() {
    int v_n = 0;
    v_n = 0;
    for (int v_i = 1; v_i < 4095; ++v_i) {
        if ((a[v_i] > a[(v_i - 1)]) && (a[v_i] > a[(v_i + 1)]) && (a[v_i] > 160)) {
            v_n += 1;
        }
    }
    return v_n;
}

// Envelope follower
extern "C" double task97() {
    double v_env = 0.0;
    double v_s = 0.0;
    double v_inp = 0.0;
    v_env = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_inp = absD((x[v_i] - 0.5));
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
extern "C" double task98() {
    double v_s = 0.0;
    double v_u = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_u = ((x[v_i] * 4.0) - 2.0);
        v_s += (v_u / (1.0 + absD(v_u)));
    }
    return v_s;
}

// Second-order recursive filter
extern "C" double task99() {
    double v_d1 = 0.0;
    double v_d2 = 0.0;
    double v_s = 0.0;
    double v_v = 0.0;
    v_d1 = 0.0;
    v_d2 = 0.0;
    v_s = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_v = ((0.25 * x[v_i]) + v_d1);
        v_d1 = (((0.125 * x[v_i]) - (0.31 * v_v)) + v_d2);
        v_d2 = ((0.0625 * x[v_i]) - (0.19 * v_v));
        v_s += (v_v * v_v);
    }
    return v_s;
}

// Sieve of Eratosthenes
extern "C" int task100() {
    int v_n = 0;
    int v_count = 0;
    int v_j = 0;
    v_n = (3800 + a[0]);
    for (int v_i = 0; v_i < v_n; ++v_i) {
        r[v_i] = 1;
    }
    v_count = 0;
    for (int v_i = 2; v_i < v_n; ++v_i) {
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
extern "C" int task101() {
    int v_misses = 0;
    int v_slot = 0;
    for (int v_k = 0; v_k < 32; ++v_k) {
        r[v_k] = (-1);
    }
    v_misses = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_slot = (a[v_i] & 31);
        if (r[v_slot] != a[v_i]) {
            r[v_slot] = a[v_i];
            v_misses += 1;
        }
    }
    return v_misses;
}

// Round-robin scheduler
extern "C" int task102() {
    int v_s = 0;
    int v_clock = 0;
    int v_q = 0;
    v_s = 0;
    v_clock = 0;
    for (int v_i = 0; v_i < 128; ++v_i) {
        r[v_i] = (a[v_i] + 1);
    }
    for (int v_j = 0; v_j < 32; ++v_j) {
        for (int v_i = 0; v_i < 128; ++v_i) {
            if (r[v_i] > 0) {
                v_q = min(8, r[v_i]);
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
extern "C" int task103() {
    int v_k = 0;
    int v_s = 0;
    for (int v_i = 0; v_i < 1025; ++v_i) {
        r[v_i] = 0;
    }
    for (int v_i = 0; v_i < 1024; ++v_i) {
        v_k = (v_i + 1);
        while (v_k <= 1024) {
            r[v_k] += a[v_i];
            v_k += (v_k & (-v_k));
        }
    }
    v_s = 0;
    for (int v_i = 0; v_i < 1024; ++v_i) {
        v_k = ((4 * b[v_i]) + 1);
        while (v_k > 0) {
            v_s += r[v_k];
            v_k -= (v_k & (-v_k));
        }
    }
    return v_s;
}

// Disjoint-set union with path halving
extern "C" int task104() {
    int v_components = 0;
    int v_p = 0;
    int v_q = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
        r[v_i] = v_i;
    }
    v_components = 256;
    for (int v_k = 0; v_k < 512; ++v_k) {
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
extern "C" int task105() {
    int v_offset = 0;
    int v_size = 0;
    v_offset = 0;
    for (int v_j = 0; v_j < 4096; ++v_j) {
        v_size = (1 << (b[v_j] & 7));
        v_offset = (((v_offset + v_size) - 1) & (-v_size));
        v_offset += (a[v_j] + 1);
    }
    return v_offset;
}

// Linear probing table
extern "C" int task106() {
    int v_probes = 0;
    int v_key = 0;
    int v_p = 0;
    for (int v_i = 0; v_i < 2048; ++v_i) {
        r[v_i] = (-1);
    }
    v_probes = 0;
    for (int v_j = 0; v_j < 1536; ++v_j) {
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
extern "C" int task107() {
    int v_steps = 0;
    int v_k = 0;
    int v_p = 0;
    v_steps = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_k = v_i;
        while (v_k > 0) {
            v_p = ((v_k - 1) / 2);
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
extern "C" int task108() {
    int v_active = 0;
    int v_peak = 0;
    for (int v_i = 0; v_i < 512; ++v_i) {
        r[v_i] = 0;
    }
    for (int v_i = 0; v_i < 2048; ++v_i) {
        r[a[v_i]] += 1;
        r[((a[v_i] + b[v_i]) + 1)] -= 1;
    }
    v_active = 0;
    v_peak = 0;
    for (int v_i = 0; v_i < 512; ++v_i) {
        v_active += r[v_i];
        v_peak = max(v_peak, v_active);
    }
    return v_peak;
}

// Token bucket admissions
extern "C" int task109() {
    int v_tokens = 0;
    int v_accepted = 0;
    v_tokens = 1024;
    v_accepted = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_tokens = min(1024, (v_tokens + (b[v_i] >> 1)));
        if (v_tokens >= a[v_i]) {
            v_tokens -= a[v_i];
            v_accepted += 1;
        }
    }
    return v_accepted;
}

// Binary cellular automaton step
extern "C" int task110() {
    int v_s = 0;
    int v_k = 0;
    int v_n = 0;
    int v_alive = 0;
    v_s = 0;
    for (int v_j = 1; v_j < 63; ++v_j) {
        for (int v_i = 1; v_i < 63; ++v_i) {
            v_k = ((v_j * 64) + v_i);
            v_n = 0;
            for (int v_y0 = 0; v_y0 < 3; ++v_y0) {
                for (int v_x0 = 0; v_x0 < 3; ++v_x0) {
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
extern "C" int task111() {
    int v_s = 0;
    int v_k = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        r[v_i] = (a[v_i] & 7);
    }
    v_s = 0;
    for (int v_j = 1; v_j < 63; ++v_j) {
        for (int v_i = 1; v_i < 63; ++v_i) {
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
extern "C" int task112() {
    int v_stock = 0;
    int v_cost = 0;
    int v_demand = 0;
    int v_lost = 0;
    v_stock = 340;
    v_cost = 0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        if (v_stock < 56) {
            v_stock += 200;
            v_cost += 20;
        }
        v_demand = (a[v_i] & 63);
        v_lost = max(0, (v_demand - v_stock));
        v_stock = max(0, (v_stock - v_demand));
        v_cost += ((v_lost * 5) + (v_stock / 16));
    }
    return v_cost;
}

// Reservoir spill and discharge
extern "C" double task113() {
    double v_level = 0.0;
    double v_spill = 0.0;
    v_level = 0.25;
    v_spill = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_level += (0.12 * x[v_i]);
        v_spill += max(0.0, (v_level - 1.0));
        v_level = max(0.0, (min(v_level, 1.0) - (y[v_i] * 0.1)));
    }
    return (v_spill + v_level);
}

// Traffic cellular rule
extern "C" int task114() {
    int v_moves = 0;
    int v_k = 0;
    for (int v_i = 0; v_i < 1024; ++v_i) {
        r[v_i] = (a[v_i] & 1);
    }
    v_moves = 0;
    for (int v_j = 0; v_j < 12; ++v_j) {
        for (int v_i = 0; v_i < 1024; ++v_i) {
            t[v_i] = 0;
        }
        for (int v_i = 0; v_i < 1024; ++v_i) {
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
        for (int v_i = 0; v_i < 1024; ++v_i) {
            r[v_i] = t[v_i];
        }
    }
    return v_moves;
}

// PID tracking controller
extern "C" double task115() {
    double v_value = 0.0;
    double v_prior = 0.0;
    double v_integral = 0.0;
    double v_total = 0.0;
    double v_diff = 0.0;
    v_value = 0.0;
    v_prior = 0.0;
    v_integral = 0.0;
    v_total = 0.0;
    for (int v_i = 0; v_i < 4096; ++v_i) {
        v_diff = (x[v_i] - v_value);
        v_integral = max((-1.0), min((v_integral + v_diff), 1.0));
        v_value += (((0.17 * v_diff) + (0.006 * v_integral)) + (0.03 * (v_diff - v_prior)));
        v_prior = v_diff;
        v_total += (v_diff * v_diff);
    }
    return v_total;
}

// Bresenham line rasterization
extern "C" int task116() {
    int v_s = 0;
    int v_x0 = 0;
    int v_y0 = 0;
    int v_dx = 0;
    int v_dy = 0;
    int v_err = 0;
    int v_twice = 0;
    v_s = 0;
    for (int v_i = 0; v_i < 256; ++v_i) {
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
extern "C" int task117() {
    int v_s = 0;
    int v_curr = 0;
    int v_nearest = 0;
    int v_chosen = 0;
    int v_dist = 0;
    for (int v_i = 0; v_i < 96; ++v_i) {
        r[v_i] = 0;
    }
    v_s = 0;
    v_curr = 0;
    r[0] = 1;
    for (int v_j = 1; v_j < 96; ++v_j) {
        v_nearest = 1000;
        v_chosen = 0;
        for (int v_k = 0; v_k < 96; ++v_k) {
            if (r[v_k] == 0) {
                v_dist = (absI((a[v_curr] - a[v_k])) + absI((b[v_curr] - b[v_k])));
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
extern "C" int task118() {
    int v_n = 0;
    v_n = 0;
    for (int v_i = 0; v_i < 2048; ++v_i) {
        r[v_i] = a[v_i];
    }
    for (int v_j = 0; v_j < 16; ++v_j) {
        for (int v_i = 0; v_i < 2048; ++v_i) {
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
extern "C" int task119() {
    int v_used = 0;
    int v_size = 0;
    int v_j = 0;
    v_used = 0;
    for (int v_i = 0; v_i < 384; ++v_i) {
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
