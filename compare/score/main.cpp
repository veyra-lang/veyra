#include <iostream>
#include <algorithm>
int hit(int damage, int armour = 0,
        bool critical = false) {
    int value = std::max(0, damage - armour);
    return critical ? 2 * value : value;
}
int main() { std::cout << hit(14, 7, true); }
