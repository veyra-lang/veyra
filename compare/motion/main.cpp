#include <iostream>
#include <vector>
int main() {
    std::vector<float> x(65536), vx(65536);
    for (int i = 0; i < 65536; ++i) {
        vx[i] = 8.0f;
        x[i] += vx[i] * 0.25f;
    }
    std::cout << x.back();
}
