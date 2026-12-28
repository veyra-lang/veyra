from math import sqrt

path = []
x, y = 120.0, 0.0
vx, vy = 0.0, 1.6
nearest = x
for i in range(481):
    path.append((x, y))
    r = sqrt(x * x + y * y)
    nearest = min(nearest, r)
    if i == 125:
        vy += 0.9
    g = 400 / (r * r * r)
    vx -= g * x
    vy -= g * y
    x += vx
    y += vy

print(round(nearest))
