image = bytearray(256 * 144)
for y in range(144):
    for x in range(256):
        a = (x - 128) / 80
        b = (y - 72) / 80
        n = 0
        while n < 64 and a * a + b * b < 4:
            a, b = a * a - b * b - .8, 2 * a * b + .156
            n += 1
        image[y * 256 + x] = n

print(image.count(64))
