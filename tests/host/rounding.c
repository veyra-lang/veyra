/* Check the public, generated API under every supported C rounding direction. */
#include "librevision.h"
#include <fenv.h>
#include <stdio.h>
#include <stdint.h>

int main(void) {
    rev_state *context = rev_new();
    if (!context) return 1;
    const int modes[] = {
        FE_TONEAREST,
#ifdef FE_UPWARD
        FE_UPWARD,
#endif
#ifdef FE_DOWNWARD
        FE_DOWNWARD,
#endif
#ifdef FE_TOWARDZERO
        FE_TOWARDZERO,
#endif
    };
    int original = fegetround();
    int checks = 0;
    for (size_t j = 0; j < sizeof(modes) / sizeof(*modes); ++j) {
        if (fesetround(modes[j])) return 2;
        for (int i = -8192; i < 8192; ++i) {
            double value = (double)i + .5;
            int32_t result = -90000;
            const int expected = i + (i % 2 != 0);
            if (rev_call_quantize(context, value, &result) || result != expected) {
                fprintf(stderr, "mode=%d input=%a got=%d expected=%d\n",
                        modes[j], value, (int)result, expected);
                return 3;
            }
            if (fegetround() != modes[j]) return 4;
            ++checks;
        }
    }
    if (fesetround(original)) return 5;
    rev_free(context);
    printf("%d ties rounded correctly without changing the host mode.\n", checks);
    return 0;
}
