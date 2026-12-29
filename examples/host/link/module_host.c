#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
int32_t vx_quantize(int32_t n);
int32_t vx_offset(int32_t n);
size_t grid_columns(void), grid_globals(void);
size_t offset_columns(void), offset_globals(void);
void *grid_column(int32_t i), *grid_global(int32_t i);
void *offset_column(int32_t i), *offset_global(int32_t i);

int main(void) {
    if (grid_columns() || grid_globals() || offset_columns() || offset_globals())
        return 1;
    if (grid_column(0) || grid_global(-1) || offset_column(-1) || offset_global(0))
        return 2;
    int32_t result = vx_offset(vx_quantize(10));
    if (result != 42 || vx_quantize(vx_offset(10)) != 48)
        return 3;
    printf("%d\n", (int)result);
    return 0;
}
