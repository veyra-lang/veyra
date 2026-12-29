#include "quotient.h"
#include <stdio.h>
int main(void) {
    safe_state *ctx = safe_new();
    if (!ctx)
        return 1;
    int32_t answer = 111;
    int failed = safe_call_ratio(ctx, 0, &answer);
    int unchanged = answer == 111;
    int ok = !safe_call_ratio(ctx, 9, &answer) && answer == 8;
    safe_free(ctx);
    if (failed != 2 || !unchanged || !ok)
        return 2;
    puts("2 111 8");
    return 0;
}
