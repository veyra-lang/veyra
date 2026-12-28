#include <iostream>

int main() {
    unsigned char image[144][256]{};
    int kept = 0;
    for (int y = 0; y < 144; ++y) {
        for (int x = 0; x < 256; ++x) {
            double a = (x - 128) / 80.0;
            double b = (y - 72) / 80.0;
            auto& n = image[y][x];
            while (n < 64 && a * a + b * b < 4) {
                double next = a * a - b * b - 0.8;
                b = 2 * a * b + 0.156;
                a = next;
                ++n;
            }
            kept += n == 64;
        }
    }
    std::cout << kept;
}
