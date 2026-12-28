#include "embed.h"
#ifdef __cplusplus
#include <thread>
#endif
#include "embed.h"
#include "other.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Zig cc can define NDEBUG at -O2. Tests must always evaluate calls. */
#define CHECK(x)                                                                                   \
    do {                                                                                           \
        if (!(x)) {                                                                                \
            fprintf(stderr, "library.c line %d failed: %s\n", __LINE__, #x);                       \
            abort();                                                                               \
        }                                                                                          \
    } while (0)

#ifdef __cplusplus
// The same library code can serve independent simulations on two threads.
static void run_instance(vy_state *s, int32_t n) {
    for (int i = 0; i < 1000; i++) {
        int32_t result;
        vy_reset(s);
        CHECK(!vy_call_push(s, n, &result) && result == n);
        CHECK(!vy_call_push(s, 1, &result) && result == n + 1);
        CHECK(!vy_call_pop(s, &result) && result == 1);
        CHECK(!vy_call_pop(s, &result) && result == n);
        CHECK(vy_call_pop(s, &result) == 6 && result == n);
    }
}
#endif

int main(void) {
    vy_state *a = vy_new(), *b = vy_new();
    other_2_state *c = other_2_new();
    CHECK(a && b && c);
    int32_t x = 317;
    size_t len = 0;
    CHECK(vy_call_rawAt(a, 8, &x) == 1 && x == 317);
    CHECK(vy_call_dividea(a, 0, &x) == 2 && x == 317);
    CHECK(vy_call_spinout(a, 200000) == 3);
    vy_reset(a);
    CHECK(vy_call_depth(NULL, 3, &x) == 4 && x == 317);
    CHECK(vy_call_depth(a, 3, NULL) == 4);
    CHECK(vy_call_check(a, 0) == 5);
    CHECK(vy_call_pop(a, &x) == 6 && x == 317);
    printf("pop %d %d\n", vy_error_line(a), vy_error_column(a));
    CHECK(vy_call_randoma(a, 0, &x) == 7 && x == 317);
    printf("random %d %d\n", vy_error_line(a), vy_error_column(a));
    CHECK(vy_call_overflow(a) == 8);
    printf("overflow %d %d\n", vy_error_line(a), vy_error_column(a));
    CHECK(vy_call_depth(a, 300, &x) == 9 && x == 317);
    printf("recursion %d %d\n", vy_error_line(a), vy_error_column(a));
    CHECK(vy_call_depth(a, 30, &x) == 0 && x == 30);
    CHECK(!vy_call_cost(a, 9, 2, &x) && x == 7);
    CHECK(*(int32_t *)vy_global(a, "$fuel") == 2999);
    CHECK(!vy_call_relay(a, 2, 9, &x) && x == 0);
    CHECK(*(int32_t *)vy_global(a, "$fuel") == 2998);
    CHECK(vy_call_good(a, &x) == 0 && x == 1);
    CHECK(vy_error_line(a) == 0 && vy_error_column(a) == 0);
    CHECK(vy_call_add(a) == 0);
    CHECK(vy_call_good(a, &x) == 0 && !x);
    CHECK(vy_call_good(b, &x) == 0 && x);
    CHECK(vy_call_counta(a, &x) == 0 && x == 0);
    CHECK(vy_call_push(a, 7, &x) == 0 && x == 7);
    CHECK(vy_call_push(a, 10, &x) == 0 && x == 17);
    CHECK(vy_call_push(b, 10, &x) == 0 && x == 10);
    CHECK(other_2_call_push(c, 3, &x) == 0 && x == 3);
    CHECK(vy_call_append(a) == 0 && vy_call_append(a) == 6);
    printf("append %d %d\n", vy_error_line(a), vy_error_column(a));
    CHECK(vy_call_grow(a, 100, &x) == 0 && x == 1);
    CHECK(*(int32_t *)vy_global(a, "hits") == 18);
    CHECK(*(int32_t *)vy_global(b, "hits") == 11);
    CHECK(*(int32_t *)other_2_global(c, "hits") == 4);
    CHECK(!vy_global(a, "_seq_stack_room"));
    CHECK(!vy_global(a, "_seq_stack_start"));
    CHECK(!vy_global(NULL, "hits"));
    CHECK(!vy_global(b, NULL));
    int32_t *p = (int32_t *)vy_buffer(a, "_seq_stack_data", &len);
    CHECK(p && p[0] == 7 && p[1] == 10 && len >= 400);
    CHECK(!vy_buffer(b, "missing", &len) && len == 0);
    CHECK(vy_buffer(a, "data.y", &len) && len == 56);
    CHECK(vy_buffer(a, "notes", &len) && len == 15);
    CHECK(vy_call_step(a, 1.25f) == 0);
    CHECK(vy_call_u__24_72_61_6e_67_65_30(a, 0, 4, .5f) == 0);
    float *row = (float *)vy_buffer(a, "data.x", &len);
    CHECK(len == 28 && row[0] == 1.75f && row[4] == 1.25f);
    CHECK(vy_call_u__24_72_61_6e_67_65_30(a, -1, 4, 0) == 1);
    vy_reset(a);
    CHECK(vy_call_good(a, &x) == 0 && x == 1);
    CHECK(!vy_buffer(a, "_seq_stack_data", &len) && len == 0);
    CHECK(*(int32_t *)vy_global(a, "hits") == 1);
    CHECK(*(int32_t *)vy_global(b, "hits") == 11);
    CHECK(*(float *)vy_buffer(a, "data.x", &len) == 0.0f);
    CHECK(vy_call_u__431_435_433(a, 9, &x) == 0 && x == 12);
#ifdef __cplusplus
    std::thread first(run_instance, a, 17), second(run_instance, b, 39);
    first.join();
    second.join();
#endif
    vy_free(a);
    vy_free(b);
    other_2_free(c);
    vy_free(NULL);
    vy_reset(NULL);
    puts(vy_manifest());
    return 0;
}
