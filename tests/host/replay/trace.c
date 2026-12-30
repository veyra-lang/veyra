// Binary stream for local comparison. This fixture uses little-endian hosts.
#include <stdint.h>
#include <stdio.h>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif
#ifndef BLOCKS
#define BLOCKS 100
#endif
#ifndef WORDS
#define WORDS 9
#endif

extern void vx_restart(void);
extern int32_t vx_record(int32_t);
extern int32_t *vx_trace(void);

int main(void) {
#ifdef _WIN32
    if (_setmode(_fileno(stdout), _O_BINARY) < 0) return 3;
#endif
    const uint32_t one = 1;
    if (*(const unsigned char *)&one != 1) return 2;
    vx_restart();
    for (int i = 1; i <= BLOCKS; ++i) {
        if (vx_record(10000) != i * 10000) return 1;
        if (fwrite(vx_trace(), WORDS * sizeof(int32_t), 10000, stdout) != 10000) return 1;
    }
    return fflush(stdout) == 0 ? 0 : 1;
}
