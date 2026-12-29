#include "grid.h"
#include "offset.h"
#include <stdio.h>

int main(void) {
    grid_state *a = grid_new();
    offset_state *b = offset_new();
    int32_t q = 0, result = 0;
    int ok = a && b && !grid_call_quantize(a, 10, &q) && !offset_call_offset(b, q, &result) &&
             result == 42;
    grid_free(a);
    offset_free(b);
    if (!ok)
        return 1;
    printf("%d\n", (int)result);
    return 0;
}
