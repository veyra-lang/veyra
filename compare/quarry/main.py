stone = set()
for x in range(15):
    for z in range(11):
        hill = 38 - (x - 7) ** 2 - 2 * (z - 5) ** 2
        if hill > 0:
            for y in range(3 + hill // 7):
                stone.add((x, y, z))

stone = {(x, y, z) for x, y, z in stone
         if not (y < 4 and 5 <= x < 10 or y == 4 and 6 <= x < 9)}
stone.add((4, 2, 8))

steps = [(-1, 0, 0), (1, 0, 0), (0, -1, 0),
         (0, 1, 0), (0, 0, -1), (0, 0, 1)]
print(sum((x + dx, y + dy, z + dz) not in stone
          for x, y, z in stone for dx, dy, dz in steps))
