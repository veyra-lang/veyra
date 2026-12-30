#include <stdint.h>
#include <stdio.h>
#include <stddef.h>

int32_t gain_vx_step(int32_t amount);
int32_t spend_vx_step(int32_t amount);
size_t gain_vy_columns(void), spend_vy_columns(void);
size_t gain_vy_globals(void), spend_vy_globals(void);
void *gain_vy_column(int32_t index), *spend_vy_column(int32_t index);
void *gain_vy_global(int32_t index), *spend_vy_global(int32_t index);

int main(void) {
    if (gain_vy_columns() != 1 || spend_vy_columns() != 1 ||
        gain_vy_globals() != 1 || spend_vy_globals() != 1)
        return 1;
    if (gain_vy_column(-1) || spend_vy_column(1) ||
        gain_vy_global(1) || spend_vy_global(-1))
        return 2;
    if (gain_vx_step(5) != 8 || spend_vx_step(7) != 13 || gain_vx_step(1) != 9)
        return 3;
    int32_t *a = gain_vy_column(0), *b = spend_vy_column(0);
    int32_t *x = gain_vy_global(0), *y = spend_vy_global(0);
    if (!a || !b || !x || !y || a == b || x == y || *a != *x || *b != *y)
        return 4;
    printf("%d %d\n", (int)*a, (int)*b);
    return 0;
}
