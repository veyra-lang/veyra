#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
int32_t a_step(int32_t x), b_step(int32_t x);
size_t a_columns(void), a_globals(void), b_columns(void), b_globals(void);
void *a_column(int32_t i), *a_global(int32_t i);
void *b_column(int32_t i), *b_global(int32_t i);
int main(void) {
    if (a_columns() != 1 || b_columns() != 1 || a_globals() != 1 || b_globals() != 1)
        return 1;
    if (a_column(1) || b_column(-1) || a_global(-1) || b_global(1))
        return 2;
    if (a_column(0) == b_column(0) || a_global(0) == b_global(0))
        return 3;
    if (a_step(5) != 8 || b_step(7) != 13 || a_step(1) != 9)
        return 4;
    if (*(int32_t *)a_column(0) != 9 || *(int32_t *)b_column(0) != 13)
        return 5;
    if (*(int32_t *)a_global(0) != 9 || *(int32_t *)b_global(0) != 13)
        return 6;
    puts("9 13");
    return 0;
}
