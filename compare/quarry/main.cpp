#include <iostream>

int main() {
    // A one-cell border keeps all six reads in bounds.
    unsigned char grid[17][12][13]{};
    for (int x = 0; x < 15; ++x) {
        for (int z = 0; z < 11; ++z) {
            int dx = x - 7, dz = z - 5;
            int hill = 38 - dx * dx - 2 * dz * dz;
            if (hill <= 0) continue;
            int h = 2 + hill / 7;
            for (int y = 0; y <= h; ++y) {
                if (y < 4 && 5 <= x && x < 10) continue;
                if (y == 4 && 6 <= x && x < 9) continue;
                grid[x + 1][y + 1][z + 1] = y == h ? 2 : 1;
            }
        }
    }
    grid[5][3][9] = 3;

    int faces = 0;
    for (int x = 1; x <= 15; ++x)
        for (int y = 1; y <= 10; ++y)
            for (int z = 1; z <= 11; ++z) {
                if (!grid[x][y][z]) continue;
                faces += !grid[x - 1][y][z] + !grid[x + 1][y][z];
                faces += !grid[x][y - 1][z] + !grid[x][y + 1][z];
                faces += !grid[x][y][z - 1] + !grid[x][y][z + 1];
            }
    std::cout << faces;
}
