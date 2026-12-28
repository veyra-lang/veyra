/* Timers for a private compiler copy. This file is never linked into veyra. */
#define _POSIX_C_SOURCE 200809L
#include <inttypes.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

extern uint8_t *vx_source(void);
extern uint8_t *vx_output(void);
extern int32_t vx_inputCapacity(void);
extern int32_t vx_outputCapacity(void);
extern int32_t vx_compile(int32_t n, int32_t target, int32_t limit);
extern int32_t vx_configure(int32_t level, int32_t budget, int32_t test);
#ifdef TRACKED
extern int32_t vx_profileTokens(void);
#endif
static uint64_t stamp[7];
static int phase;

static uint64_t tick(void) {
    struct timespec t;
    if (clock_gettime(CLOCK_MONOTONIC, &t)) abort();
    return (uint64_t)t.tv_sec * 1000000000 + (uint64_t)t.tv_nsec;
}

void profile_point(int32_t stage) {
    if (stage != phase || stage < 0 || stage > 4) abort();
    stamp[++phase] = tick();
}

static uint8_t *read_blob(const char *path, size_t limit, size_t *n) {
    FILE *f = fopen(path, "rb");
    uint8_t *data = malloc(limit);
    if (!f || !data) abort();
    *n = fread(data, 1, limit, f);
    if (!*n || ferror(f) || fgetc(f) != EOF || fclose(f)) abort();
    return data;
}

int main(int argc, char **argv) {
    if (argc != 6) return 2;
    size_t n, size;
    const int batch = atoi(argv[3]), rounds = atoi(argv[4]), target = atoi(argv[5]);
    if (batch < 1 || batch > 10000 || rounds < 1 || rounds > 1000) return 2;
    uint8_t *input = read_blob(argv[1], (size_t)vx_inputCapacity(), &n);
    uint8_t *expected = read_blob(argv[2], (size_t)vx_outputCapacity(), &size);
    if (vx_configure(2, 0, 0)) return 3;
    int tokens = 0;
    for (int r = -2; r < rounds; ++r) {
        uint64_t bins[7] = {0};
        for (int j = 0; j < batch; ++j) {
            /* No process startup, I/O, source copy, C compiler or output check inside a sample. */
            memcpy(vx_source(), input, n);
            phase = 0;
            stamp[0] = tick();
            int32_t length = vx_compile((int32_t)n, target, 268435456);
            stamp[6] = tick();
            if (length <= 0 || length != (int32_t)size || memcmp(vx_output(), expected, size)) {
                fprintf(stderr, "Output mismatch on %s (%d, expected %zu)\n", argv[1], length, size);
                return 1;
            }
            bins[0] += stamp[6] - stamp[0];
#ifdef TRACKED
            if (phase != 5) abort();
            tokens = vx_profileTokens();
            for (int k = 1; k < 7; ++k)
                bins[k] += stamp[k] - stamp[k - 1];
#endif
        }
        if (r < 0) continue;
        printf("%d", tokens);
        for (int k = 0; k < 7; ++k) printf(" %" PRIu64, bins[k]);
        putchar('\n');
    }
    free(input);
    free(expected);
    return 0;
}
