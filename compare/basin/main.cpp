#include <algorithm>
#include <array>
#include <iostream>

int main() {
    constexpr std::array height{1, 5, 1, 2, 0, 3, 7, 6, 2, 4, 0, 2, 5, 1, 2, 0};
    std::array<int, height.size()> level{};
    int left = 0;
    for (std::size_t i = 0; i < height.size(); ++i) {
        left = std::max(left, height[i]);
        level[i] = left;
    }

    // Water drains over the lower of the two enclosing ridges.
    int right = 0, water = 0;
    for (int i = int(height.size()) - 1; i >= 0; --i) {
        right = std::max(right, height[i]);
        level[i] = std::min(level[i], right);
        water += level[i] - height[i];
    }
    std::cout << water << '\n';
}
