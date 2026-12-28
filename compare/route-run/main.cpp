#include <array>
#include <iostream>
#include <queue>

int main() {
    constexpr int width = 12, cells = 96, goal = cells - 1;
    std::array<bool, cells> walls{};
    std::array<int, cells> distance{}, previous{}, path{};
    for (int cell = 0; cell < cells; ++cell) {
        const int x = cell % width, y = cell / width;
        walls[cell] = (x == 3 && y < 6) || (x == 7 && y > 1);
        distance[cell] = -1;
    }

    // Visit every open cell in order of distance from the start.
    std::queue<int> queue;
    queue.push(0);
    distance[0] = 0;
    while (!queue.empty()) {
        const int here = queue.front(), x = here % width;
        queue.pop();
        auto visit = [&](int next) {
            if (walls[next] || distance[next] >= 0) return;
            distance[next] = distance[here] + 1;
            previous[next] = here;
            queue.push(next);
        };
        if (x + 1 < width) visit(here + 1);
        if (here + width < cells) visit(here + width);
        if (x > 0) visit(here - 1);
        if (here >= width) visit(here - width);
    }

    // Follow the first arrival at each cell back to the start.
    for (int cursor = goal; distance[cursor] > 0; cursor = previous[cursor])
        path[distance[cursor]] = cursor;
    path[0] = 0;
    std::cout << distance[goal] << '\n';
}
