/* Bootstrap only. The installed command has its own driver. */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif

extern uint8_t *vx_source(void);
extern uint8_t *vx_output(void);
extern int32_t vx_compile(int32_t length, int32_t target, int32_t maximum);
extern int32_t vx_errorOffset(void);

int main(int argc, char **argv) {
#ifdef _WIN32
    if (_setmode(_fileno(stdin), _O_BINARY) < 0 || _setmode(_fileno(stdout), _O_BINARY) < 0)
        return 2;
#endif
    if (argc != 2 || (strcmp(argv[1], "c") && strcmp(argv[1], "wasm")))
        return 2;
    uint8_t *source = vx_source();
    size_t length = fread(source, 1, 1048576, stdin);
    if (fgetc(stdin) != EOF || ferror(stdin)) {
        fputs("Cannot read the compiler unit or it exceeds 1 MiB.\n", stderr);
        return 1;
    }
    int32_t n = vx_compile((int32_t)length, !strcmp(argv[1], "c") ? 2 : 0, 268435456);
    if (n <= 0 || n > 8388608) {
        size_t row = 1, col = 1, pos = (size_t)vx_errorOffset();
        for (size_t i = 0; i < length && i < pos; i++) {
            if (source[i] == '\n') {
                row++;
                col = 1;
            } else
                col++;
        }
        fprintf(stderr, "compiler.vey:%zu:%zu  V%d\n", row, col, -n);
        return 1;
    }
    return fwrite(vx_output(), 1, (size_t)n, stdout) == (size_t)n && !fflush(stdout) ? 0 : 1;
}
