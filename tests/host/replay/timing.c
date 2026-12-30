#define _POSIX_C_SOURCE 200809L
#include <stdint.h>
#include <stdio.h>
#include <time.h>
#ifdef COURIER
extern int32_t vx_main(void);
#else
extern int32_t vx_ordinary(int32_t, int32_t);
extern int32_t vx_large(int32_t, int32_t);
#endif

static double now(void) {
    struct timespec t;
    if (clock_gettime(CLOCK_MONOTONIC, &t)) return -1;
    return t.tv_sec * 1000.0 + t.tv_nsec / 1000000.0;
}

int main(void) {
#ifdef COURIER
    for (int pass = 0; pass < 14; ++pass) {
        double start = now();
        int32_t result = vx_main();
        double end = now();
        if (!(end > start) || start < 0) return 1;
        printf("courier %d %.9f %d\n", pass, end - start, result);
    }
#else
    for (int kind = 0; kind < 2; ++kind) {
        for (int pass = 0; pass < 14; ++pass) {
            double start = now();
            int32_t result = kind ? vx_large(452 + pass, 262144) : vx_ordinary(452 + pass, 262144);
            double end = now();
            if (!(end > start) || start < 0) return 1;
            printf("%s %d %.9f %d\n", kind ? "large" : "ordinary", pass, end - start, result);
        }
    }
#endif
    return 0;
}
