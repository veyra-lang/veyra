// Optional independent oracle. Build against MPFR/GMP, never the game runtime.
// For every inexact MPFR result, round both bounding values to binary32.
// If they disagree, the oracle is inconclusive and the check must fail.
#include <float.h>
#include <inttypes.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <mpfr.h>

extern float vx_sine(float);
extern float vx_cosValue(float);
extern float vx_direction(float, float);
extern float vx_growth(float);
extern float vx_natural(float);
extern int32_t vx_encode(float);

static mpfr_t first, second, exact;
static uint32_t bits(float x) { uint32_t i; memcpy(&i, &x, 4); return i; }
static float value(uint32_t i) { float x; memcpy(&x, &i, 4); return x; }
static uint32_t stream = 0x484ec59a;
static uint32_t next(void) {
    stream ^= stream << 13;
    stream ^= stream >> 17;
    stream ^= stream << 5;
    return stream;
}
enum { SINE, COSINE, ANGLE, EXP, LOG, COUNT };
static const char *names[] = {"sin32", "cos32", "atan2_32", "exp32", "log32"};
static struct score {
    uint64_t count, finite, mismatches, exceptional;
    uint32_t worst;
} scores[COUNT];

static void check(int op, float x, float y) {
    struct score *s = &scores[op];
    mpfr_set_flt(first, x, MPFR_RNDN);
    float got;
    int direction;
    switch (op) {
        case SINE: got = vx_sine(x); direction = mpfr_sin(exact, first, MPFR_RNDN); break;
        case COSINE: got = vx_cosValue(x); direction = mpfr_cos(exact, first, MPFR_RNDN); break;
        case ANGLE:
            mpfr_set_flt(second, y, MPFR_RNDN);
            got = vx_direction(y, x);
            direction = mpfr_atan2(exact, second, first, MPFR_RNDN);
            break;
        case EXP: got = vx_growth(x); direction = mpfr_exp(exact, first, MPFR_RNDN); break;
        case LOG: got = vx_natural(x); direction = mpfr_log(exact, first, MPFR_RNDN); break;
        default: abort();
    }
    const uint32_t ref = mpfr_nan_p(exact) ? 0x7fc00000 : bits(mpfr_get_flt(exact, MPFR_RNDN));
    if (direction && !mpfr_nan_p(exact)) {
        if (direction > 0) mpfr_nextbelow(exact);
        else mpfr_nextabove(exact);
        if (ref != bits(mpfr_get_flt(exact, MPFR_RNDN))) {
            fprintf(stderr, "Ambiguous MPFR interval for %s(%a, %a)\n", names[op], x, y);
            exit(2);
        }
    }
    s->count++;
    if (isfinite(value(ref))) s->finite++;
    const uint32_t actual = bits(got);
    if (ref == actual) return;
    if (s->mismatches++ < 4)
        fprintf(stderr, "%s x=%a y=%a got=%08x expected=%08x\n", names[op], x, y, actual, ref);
    // Opposite signs, including the two zeros, never count as a 1 ULP miss.
    if (!isfinite(got) || !isfinite(value(ref)) || (ref ^ actual) >> 31) {
        s->exceptional++;
    } else {
        const uint32_t ulp = actual > ref ? actual - ref : ref - actual;
        if (ulp > s->worst) s->worst = ulp;
    }
}

static void all(float x, float y) {
    const uint32_t word = bits(x);
    const uint32_t canonical = (word & 0x7fffffff) > 0x7f800000 ? 0x7fc00000 : word;
    if ((uint32_t)vx_encode(x) != canonical) {
        fprintf(stderr, "canonicalBits failed for %08x\n", word);
        exit(1);
    }
    for (int op = 0; op < COUNT; op++) check(op, x, y);
}

int main(int argc, char **argv) {
    if (sizeof(float) != 4 || FLT_MANT_DIG != 24 || FLT_RADIX != 2) return 2;
    const int full = argc == 2 && !strcmp(argv[1], "--full");
    if (argc != 1 && !full) return 2;
    mpfr_inits2(256, first, second, exact, (mpfr_ptr)0);
    static const uint32_t edge[] = {
        0, 0x80000000, 1, 0x80000001, 0x007fffff, 0x807fffff, 0x00800000, 0x80800000,
        0x3f7fffff, 0x3f800000, 0xbf800000, 0x3f800001, 0x3f490fdb, 0x3fc90fdb,
        0x42b17217, 0x42b17218, 0xc2cff1b4, 0xc2cff1b5,
        0x497fffff, 0x49800000, 0x49800001, 0x7f7fffff, 0xff7fffff,
        0x7f800000, 0xff800000, 0x7fc00000, 0xffc00042, 0x7f800001, 0xff800003,
    };
    for (size_t i = 0; i < sizeof edge / sizeof *edge; i++)
        for (size_t j = 0; j < sizeof edge / sizeof *edge; j++)
            all(value(edge[i]), value(edge[j]));

    // Sample both signs in every exponent. Include all exponent boundaries
    // and both sides of quadrant, range-reduction and atan branch switches.
    for (uint32_t prefix = 0; prefix < 512; prefix++) {
        const uint32_t start = prefix << 23;
        for (int j = -2; j <= 2; j++) all(value(start + (uint32_t)j), value(next()));
        for (int j = 0; j < (full ? 1024 : 32); j++) {
            const float x = value(start | (next() & 0x007fffff));
            const float y = value(next());
            all(x, y);
            if (isfinite(x)) {
                const float cut = (float)((double)x * 0.41421356237309505);
                check(ANGLE, x, nextafterf(cut, -INFINITY));
                check(ANGLE, x, nextafterf(cut, INFINITY));
                check(ANGLE, nextafterf(x, INFINITY), x);
            }
        }
    }
    const int samples = full ? 262144 : 4096;
    for (int i = 0; i <= samples; i++) {
        check(EXP, (float)(-104.0 + 193.0*i/samples), 0);
        check(LOG, (float)(0.5 + 1.5*i/samples), 0);
        check(ANGLE, 1.0f, (float)i / samples);
    }
    // Probe the two nearest floats on both sides of each half-quadrant
    // boundary in the fast path. The full run visits every boundary.
    for (int k = 1; k < 1335089; k += full ? 1 : 113) {
        const float cut = (float)(k * 0.78539816339744830962);
        for (int j = -1; j <= 1; j++) {
            const float a = value(bits(cut) + (uint32_t)j);
            check(SINE, a, 0);
            check(COSINE, a, 0);
        }
    }
    printf("MPFR %s, 256-bit intervals, %s corpus\n", mpfr_get_version(), full ? "full" : "quick");
    int failed = 0;
    for (int i = 0; i < COUNT; i++) {
        const struct score s = scores[i];
        printf("%s: %" PRIu64 " outputs, %" PRIu64 " finite, %" PRIu64
               " different, %" PRIu32 " max ULP, %" PRIu64 " sign or exceptional errors\n",
               names[i], s.count, s.finite, s.mismatches, s.worst, s.exceptional);
        if (s.worst > 1 || s.exceptional) failed = 1;
    }
    mpfr_clears(first, second, exact, (mpfr_ptr)0);
    mpfr_free_cache();
    return failed;
}
