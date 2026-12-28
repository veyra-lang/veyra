#include <array>
#include <cmath>
#include <iostream>

int main() {
    std::array<float, 12> w;
    float b[5]{}, h[4]{}, odds[101][4]{};
    for (int i = 0; i < 12; ++i)
        w[i] = ((i * 7 + 3) % 17 - 8) / 8.f;

    auto predict = [&](int x, int y) {
        float z = b[4];
        for (int j = 0; j < 4; ++j) {
            h[j] = std::tanh(w[2*j]*x + w[2*j+1]*y + b[j]);
            z += w[8+j] * h[j];
        }
        return 1.f / (1.f + std::exp(-z));
    };
    for (int epoch = 0; epoch <= 800; ++epoch) {
        if (epoch % 8 == 0)
            for (int i = 0; i < 4; ++i)
                odds[epoch/8][i] = predict(i & 1, i >> 1);
        if (epoch == 800) break;
        for (int i = 0; i < 4; ++i) {
            int x = i & 1, y = i >> 1;
            float p = predict(x, y);
            float d = .25f * 2 * (p - (x ^ y)) * p * (1 - p);
            for (int j = 0; j < 4; ++j) {
                float delta = d * w[8+j] * (1 - h[j]*h[j]);
                w[2*j] -= delta * x;
                w[2*j+1] -= delta * y;
                b[j] -= delta;
                w[8+j] -= d * h[j];
            }
            b[4] -= d;
        }
    }
    int correct = 0;
    for (int i = 0; i < 4; ++i)
        correct += (odds[100][i] >= .5f) == (i == 1 || i == 2);
    std::cout << correct;
}
