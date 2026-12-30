#include <stdint.h>
#include <stdio.h>

enum { ROWS = 65792 };
extern double *vx_inputs64(void);
extern float *vx_inputs32(void);
extern double *vx_outputs64(void);
extern float *vx_outputs32(void);
extern void vx_collect(void);

int main(void) {
    if (fread(vx_inputs64(), sizeof(double) * 3, ROWS, stdin) != ROWS ||
        fread(vx_inputs32(), sizeof(float) * 3, ROWS, stdin) != ROWS) return 1;
    vx_collect();
    if (fwrite(vx_outputs64(), sizeof(double) * 12, ROWS, stdout) != ROWS ||
        fwrite(vx_outputs32(), sizeof(float) * 12, ROWS, stdout) != ROWS) return 1;
    return fflush(stdout) == 0 ? 0 : 1;
}
