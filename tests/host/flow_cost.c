/* Time only the two simulation passes in examples/flow.vey. Inputs are
   prepared outside the timer. Verify every float after each batch using
   a separately compiled C reference, including the final three lamps. */
#define _POSIX_C_SOURCE 200809L
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

extern void vx_frame(float dt, float gain);
extern void *vy_column(int32_t id);
extern size_t vy_columns(void);

enum { count = 65539, max_batch = 512 };
static float expected[3][count];
static float dt[max_batch], gain[max_batch];

static uint64_t clock_ns(void) {
    struct timespec t;
    if (clock_gettime(CLOCK_MONOTONIC, &t)) abort();
    return (uint64_t)t.tv_sec * UINT64_C(1000000000) + (uint64_t)t.tv_nsec;
}

static uint32_t next(uint32_t *s) {
    *s = *s * UINT32_C(1664525) + UINT32_C(1013904223);
    return *s;
}

static void prepare(uint32_t seed, int n) {
    for (int i = 0; i < count; ++i) {
        expected[0][i] = (float)((int32_t)(next(&seed) >> 12) - 524288) / 1048576.0f;
        expected[1][i] = (float)((int32_t)(next(&seed) >> 12) - 524288) / 131072.0f;
        expected[2][i] = -1.0f;
    }
    for (int j = 0; j < 3; ++j) memcpy(vy_column(j), expected[j], sizeof expected[j]);
    for (int j = 0; j < n; ++j) {
        dt[j] = (float)(8 + (next(&seed) >> 28)) / 1000.0f;
        gain[j] = (float)(1 + (next(&seed) >> 25)) / 37.0f;
    }
}

static int verify(int n) {
    for (int k = 0; k < n; ++k) {
        for (int i = 0; i < count; ++i) {
            expected[1][i] *= 0.98f;
            expected[0][i] += expected[1][i] * dt[k];
        }
    }
    for (int i = 0; i < count; ++i) {
        float v = expected[0][i] * gain[n - 1];
        expected[2][i] = v > 1 ? 1 : v > 0 ? v : 0;
    }
    for (int j = 0; j < 3; ++j) {
        float *a = vy_column(j);
        if (memcmp(expected[j], a, sizeof expected[j])) {
            for (int i = 0; i < count; ++i) {
                if (memcmp(expected[j] + i, a + i, sizeof(float))) {
                    fprintf(stderr, "Column %d index %d expected %a, received %a\n",
                            j, i, (double)expected[j][i], (double)a[i]);
                    return 0;
                }
            }
        }
    }
    return 1;
}

int main(int argc, char **argv) {
    if (argc != 3 || vy_columns() != 3) return 2;
    uint32_t seed = (uint32_t)strtoul(argv[1], NULL, 10);
    int n = atoi(argv[2]);
    if (n < 1 || n > max_batch) return 2;
    for (int j = 0; j < 3; ++j) {
        prepare(seed + (uint32_t)j, n);
        uint64_t start = clock_ns();
        for (int i = 0; i < n; ++i) vx_frame(dt[i], gain[i]);
        uint64_t elapsed = clock_ns() - start;
        if (!verify(n)) return 1;
        if (j == 2) printf("%llu\n", (unsigned long long)elapsed);
    }
    return 0;
}
