#include <array>
#include <cstdint>
#include <iostream>

using Bytes = std::array<std::uint8_t, 20>;

void put(Bytes& b, int offset, std::uint32_t value) {
    for (int j = 0; j < 4; ++j)
        b[offset + j] = static_cast<std::uint8_t>(value >> (8 * j));
}

std::int64_t read(const Bytes& b, int offset) {
    std::uint32_t value = 0;
    for (int j = 0; j < 4; ++j)
        value |= std::uint32_t(b[offset + j]) << (8 * j);
    return value < 0x80000000u ? value : value - (1LL << 32);
}

std::int64_t read_command(const Bytes& b) {
    if (b[0] != 'V' || b[1] != 'Y' || b[2] != 1 || b[3] != 42) return -1;
    if (std::size_t(b[4] | (b[5] << 8)) != b.size()) return -1;
    if (read(b, 10) != 12 || read(b, 14) != -5) return -1;
    if (b[18] != 1 || b[19] != 3) return -1;
    return read(b, 6);
}

int main() {
    Bytes b{'V', 'Y', 1, 42, 20, 0};
    put(b, 6, 513);
    put(b, 10, 12);
    put(b, 14, std::uint32_t(-5));
    b[18] = 1;
    b[19] = 3;
    std::cout << read_command(b) << '\n';
}
