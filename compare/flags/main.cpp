#include <bitset>
#include <iostream>

int main() {
    std::bitset<1024> even, blocked;
    for (int i = 0; i < 1024; ++i) {
        even[i] = i % 2 == 0;
        blocked[i] = i % 3 == 0;
    }
    std::cout << (even & ~blocked).count();
}
