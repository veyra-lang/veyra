// Test-only allocator injection. The generated module is included in
// this translation unit so no allocator or hook escapes the fixture.
#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int fail_snapshot, fail_growth;
static void *snapshot_malloc(size_t n) {
    return fail_snapshot ? NULL : malloc(n);
}
static void *collection_realloc(void *old, size_t n) {
    return fail_growth ? NULL : realloc(old, n);
}
#define malloc snapshot_malloc
#define realloc collection_realloc
#include "account.c"
#undef realloc
#undef malloc

extern int second_vy_atomic(size_t, int (*)(void *), void *);
extern int32_t second_vx_buy(int32_t, int32_t);
extern int32_t second_vx_balance(void);
extern int vy_atomic(size_t, int (*)(void *), void *);
extern size_t vy_atomic_bytes(void);
extern int32_t vx_verify(int32_t);

static int other(void *user) { return second_vx_buy(3, user != NULL); }
static int plain(void *user) { return vx_verify(user != NULL); }

static int entered;
static int accept(void *user) {
    ++entered;
    return acct_vx_touch(5, 49000, user != NULL);
}
static int over(void *unused) {
    ++entered;
    return acct_vx_touch(-1, 49000, 1);
}
static int blocked(void *unused) {
    ++entered;
    assert(acct_vy_atomic(SIZE_MAX, accept, NULL) == -3);
    acct_vx_touch(3, 5, 1);
    return 2;
}
static int fill(void *unused) {
    acct_vx_seed();
    return 1;
}
static int fail(void *unused) { acct_vx_burn(); return 1; }
static int spend(void *unused) { acct_vx_loop(100000); return 1; }
static int divide_by_zero(void *unused) { return acct_vx_div(0); }
static int recurse(void *unused) { return acct_vx_deep(10000); }
static int shallow(void *unused) { return acct_vx_deep(0) == 0; }

// Compare the state in manifest order, independently of the snapshot
// helper, which groups fixed and movable regions separately.
#include "layout.h"
static unsigned char expected[327680], actual[327680];
static size_t width;
static void save_expected(void) {
    width = read_layout(expected);
    assert(width == acct_vy_atomic_bytes());
}
static void unchanged(void) {
    assert(width == acct_vy_atomic_bytes());
    assert(read_layout(actual) == width);
    assert(!memcmp(expected, actual, width));
}

struct change { int32_t amount, index, keep; };
static int adjust(void *ctx) {
    const struct change *c = ctx;
    return acct_vx_adjust(c->amount, c->index, c->keep);
}
static void judge(void) {
    int32_t coins = *(int32_t *)acct_vy_global(COINS);
    uint8_t receipts[11];
    memcpy(receipts, acct_vx_tone(), sizeof receipts);
    uint32_t state = 0x3178d09eu;
    for (int i = 0; i < 5000; ++i) {
        state = state * 1664525u + 1013904223u;
        struct change c = {(state >> 16) & 1023, (state >> 6) % 13, (state >> 1) & 1};
        int status = acct_vy_atomic(327680, adjust, &c);
        int expected_status = c.index >= 11 ? 1 : c.keep ? 0 : -1;
        assert(status == expected_status);
        if (!status) {
            coins -= c.amount;
            receipts[c.index] = (uint8_t)c.amount;
        }
        assert(*(int32_t *)acct_vy_global(COINS) == coins);
        assert(!memcmp(receipts, acct_vx_tone(), sizeof receipts));
    }
}

int main(int argc, char **argv) {
    if (argc > 1) {
        acct_vx_burn(); // A direct call still follows the raw module ABI.
        return 2;
    }
    assert(vy_atomic_bytes() == 0);
    assert(vy_atomic(0, plain, NULL) == -1);
    assert(vy_atomic(0, plain, &width) == 0);
    assert(second_vy_atomic(256, other, NULL) == -1);
    assert(second_vx_balance() == 100);
    assert(second_vy_atomic(256, other, &width) == 0);
    assert(second_vx_balance() == 50);

    const uint32_t signal = 0x7f800123u;
    const uint64_t nan = UINT64_C(0xfff0000000000042);
    memcpy(acct_vy_global(MARKER), &signal, sizeof signal);
    memcpy(acct_vy_global(WIDE), &nan, sizeof nan);
    save_expected();
    assert(acct_vx_levels()[799] == 3);
    assert(acct_vy_atomic(width, NULL, NULL) == -2);
    assert(acct_vy_atomic(width-1, accept, NULL) == -4);
    fail_snapshot = 1;
    assert(acct_vy_atomic(width, accept, NULL) == -5);
    fail_snapshot = 0;
    assert(entered == 0);
    unchanged();
    fail_growth = 1;
    assert(acct_vy_atomic(width, accept, NULL) == 5);
    fail_growth = 0;
    unchanged();
    assert(acct_vy_atomic(width, over, NULL) == 1);
    assert(acct_vy_column(CARGO) == NULL);
    assert(acct_vy_column(LABEL) == NULL);
    unchanged();

    assert(acct_vy_atomic(width, fill, NULL) == 0);
    assert(acct_vy_atomic_bytes() > width);
    save_expected();
    for (int i = 0; i < 8; ++i) {
        assert(acct_vy_atomic(width, over, NULL) == 1);
        unchanged();
        assert(acct_vy_atomic(width, accept, NULL) == -1);
        unchanged();
        assert(acct_vy_atomic(width, blocked, NULL) == -2);
        unchanged();
        assert(acct_vy_atomic(width, fail, NULL) == 5);
        unchanged();
        assert(acct_vy_atomic(width, divide_by_zero, NULL) == 2);
        unchanged();
        assert(acct_vy_atomic(width, recurse, NULL) == 9);
        unchanged();
        assert(acct_vy_atomic(width, spend, NULL) == 3);
        assert(*(int32_t *)acct_vy_global(FUEL) == 0);
        unchanged();
    }
    assert(acct_vy_atomic(width, accept, &width) == 0);
    assert(*(int32_t *)acct_vy_global(COINS) == 50);
    assert(acct_vx_floorCount() == 2);
    assert(acct_vy_atomic(width, accept, NULL) == -4);
    assert(acct_vy_atomic(SIZE_MAX, shallow, NULL) == 0);
    assert(*(int32_t *)acct_vy_global(COINS) == 51);
    // Deliberately invalidate a raw private allocator field. Fail closed
    // without entering the callback or reading any out-of-bounds data.
    int32_t *room = acct_vy_global(ROOM);
    int32_t previous = *room;
    *room = -1;
    assert(acct_vy_atomic_bytes() == SIZE_MAX);
    assert(acct_vy_atomic(SIZE_MAX, accept, NULL) == -4);
    *room = previous;
    judge();
    puts("checked 5000 decisions and all recovery paths");
    return 0;
}
