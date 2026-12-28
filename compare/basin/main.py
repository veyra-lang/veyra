height = [1, 5, 1, 2, 0, 3, 7, 6, 2, 4, 0, 2, 5, 1, 2, 0]
level = []
left = 0
for h in height:
    left = max(left, h)
    level.append(left)

# Water drains over the lower of the two enclosing ridges.
right = water = 0
for i in reversed(range(len(height))):
    right = max(right, height[i])
    level[i] = min(level[i], right)
    water += level[i] - height[i]

print(water)
