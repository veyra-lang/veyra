from collections import deque

width, cells = 12, 96
goal = cells - 1
walls = [False] * cells
distance = [-1] * cells
previous = [0] * cells
path = [0] * cells
for cell in range(cells):
    y, x = divmod(cell, width)
    walls[cell] = (x == 3 and y < 6) or (x == 7 and y > 1)

# Visit every open cell in order of distance from the start.
queue = deque([0])
distance[0] = 0
while queue:
    here = queue.popleft()
    x = here % width
    for step in (1, width, -1, -width):
        if (step == 1 and x == width - 1) or (step == -1 and x == 0):
            continue
        target = here + step
        if 0 <= target < cells and not walls[target] and distance[target] < 0:
            distance[target] = distance[here] + 1
            previous[target] = here
            queue.append(target)

# Follow the first arrival at each cell back to the start.
cursor = goal
while distance[cursor] > 0:
    path[distance[cursor]] = cursor
    cursor = previous[cursor]
path[0] = 0
print(distance[goal])
