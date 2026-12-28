from math import exp, tanh

w = [((i * 7 + 3) % 17 - 8) / 8 for i in range(12)]
b = [0.0] * 5
odds = []


def predict(x, y):
    h = [tanh(w[2*j] * x + w[2*j+1] * y + b[j]) for j in range(4)]
    z = b[4] + sum(a * v for a, v in zip(h, w[8:]))
    return h, 1 / (1 + exp(-z))


def train(x, y):
    h, p = predict(x, y)
    d = 0.25 * 2 * (p - (x ^ y)) * p * (1 - p)
    for j in range(4):
        delta = d * w[8+j] * (1 - h[j] ** 2)
        w[2*j] -= delta * x
        w[2*j+1] -= delta * y
        b[j] -= delta
        w[8+j] -= d * h[j]
    b[4] -= d


pairs = [(0, 0), (1, 0), (0, 1), (1, 1)]
for epoch in range(801):
    if epoch % 8 == 0:
        odds.extend(predict(x, y)[1] for x, y in pairs)
    if epoch < 800:
        for x, y in pairs:
            train(x, y)

print(sum((p >= .5) == (x != y) for p, (x, y) in zip(odds[-4:], pairs)))
