#include <algorithm>
#include <cmath>
#include <iostream>

int main() {
    struct Point { double x, y; };
    Point path[481];
    double x = 120, y = 0, vx = 0, vy = 1.6;
    double nearest = x;
    for (int i = 0; i <= 480; ++i) {
        path[i] = {x, y};
        double r = std::sqrt(x * x + y * y);
        nearest = std::min(nearest, r);
        if (i == 125) vy += 0.9;
        double g = 400 / (r * r * r);
        vx -= g * x;
        vy -= g * y;
        x += vx;
        y += vy;
    }
    std::cout << std::round(nearest);
}
