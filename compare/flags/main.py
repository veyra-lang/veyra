even = set(range(0, 1024, 2))
blocked = set(range(0, 1024, 3))

print(len(even - blocked))
