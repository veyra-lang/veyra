#include <stdint.h>
#include <stdio.h>
#include <stddef.h>

extern int shop_vy_atomic(size_t limit, int (*body)(void *), void *context);
extern int32_t shop_vx_buy(int32_t item, int32_t approved);
extern int32_t shop_vx_balance(void);
extern int32_t shop_vx_items(void);

struct order { int32_t item, approved; };

static int purchase(void *context) {
    const struct order *order = context;
    return shop_vx_buy(order->item, order->approved);
}

int main(void) {
    struct order orders[] = {{7, 0}, {7, 1}, {8, 1}};
    const int expected[] = {-1, 0, 5};
    for (int i = 0; i < 3; ++i) {
        int status = shop_vy_atomic(1024, purchase, &orders[i]);
        int coins = shop_vx_balance();
        int items = shop_vx_items();
        printf("status %d, coins %d, items %d\n", status, coins, items);
        if (status != expected[i] || coins != (i == 0 ? 100 : 50) ||
            items != (i == 0 ? 0 : 1)) return 1;
    }
    return 0;
}
