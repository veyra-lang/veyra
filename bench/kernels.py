"""CPython implementations. All disk IO, conversions and checks are outside the timer."""
import json
import sys
import time
from pathlib import Path
from array import array
from ctypes import c_float
from platform import python_version

folder = Path(sys.argv[1])
rounds, ms = int(sys.argv[2]), int(sys.argv[3])
N, B, W = 1 << 20, 1 << 18, 512
raw = (folder / 'flags').read_bytes()
a, b, c, d = (raw[j*N:(j+1)*N] for j in range(4))
out = bytearray(N)
rawbits = (folder / 'bits').read_bytes()
ma, mb, mc, md = (int.from_bytes(rawbits[j*N//8:(j+1)*N//8], 'little') for j in range(4))
initial = (folder / 'body').read_bytes()
grid = array('i', (folder / 'cost').read_bytes()).tolist()
row = [0] * W
params = [0.375, -0.75, c_float(1/120).value, c_float(0.047).value]
results = []


def scan():
    for i in range(N):
        out[i] = a[i] & (b[i] | c[i]) & ~d[i]


def packed():
    return ma & (mb | mc) & ~md


def reset():
    global p
    p = array('f', initial)


def move():
    cx, cy, dt, k = params
    points = p
    cast = c_float
    for i in range(B):
        j = i + B
        u = i + 2*B
        v = j + 2*B
        points[u] += cast(cast(cx - points[i]).value * k).value
        points[v] += cast(cast(cy - points[j]).value * k).value
        points[i] += cast(points[u] * dt).value
        points[j] += cast(points[v] * dt).value


def route():
    row[0] = grid[0]
    for x in range(1, W):
        row[x] = row[x-1] + grid[x]
    for y in range(1, W):
        offset = y * W
        row[0] += grid[offset]
        for x in range(1, W):
            row[x] = min(row[x], row[x-1]) + grid[offset+x]
    return row[-1]


def verify(name, actual):
    if (folder / name).read_bytes() != actual:
        raise RuntimeError("Result mismatch: " + name)


def bench(key, task, layout, fn, setup=lambda: None):
    def measure(n):
        setup()
        t = time.perf_counter_ns()
        for _ in range(n):
            fn()
        return (time.perf_counter_ns() - t) / 1000 / n

    if task == 'move':
        n = 17
    else:
        n = 1
        while (us := measure(n)) * n < ms*300:
            n *= 2
        n = max(1, round(ms * 1000 / us))
    measure(n)
    samples = []
    for _ in range(rounds):
        samples.append(measure(n))
        if task == 'move':
            actual = p.tobytes() if key == 'Python' else np.stack((x,y,vx,vy)).tobytes()
            verify('many', actual)
    results.append(dict(key=key, task=task, layout=layout, iters=n, samples=samples))


scan()
verify('visible', out)
verify('packed', packed().to_bytes(N//8, 'little'))
reset()
move()
verify('one', p.tobytes())
for _ in range(16):
    move()
verify('many', p.tobytes())
route()
verify('row', array('i', row).tobytes())
bench('Python', 'scan', 'byte', scan)
bench('Python', 'scan', 'bigint', packed)
bench('Python', 'move', 'f32', move, reset)
bench('Python', 'route', 'i32', route)
versions = {'python': python_version()}

try:
    import numpy as np
except ImportError:
    np = None

if np:
    versions['numpy'] = np.__version__
    mask = np.frombuffer(rawbits, dtype=np.uint64).reshape(4, -1)
    bits = np.empty_like(mask[0])
    x, y, vx, vy = np.empty((4, B), dtype=np.float32)
    temp = np.empty_like(x)
    cx, cy, dt, k = map(np.float32, params)

    def np_scan():
        np.bitwise_or(mask[1], mask[2], out=bits)
        np.bitwise_and(bits, mask[0], out=bits)
        np.bitwise_and(bits, ~mask[3], out=bits)

    def np_reset():
        for dst, src in zip((x, y, vx, vy), np.frombuffer(initial, dtype=np.float32).reshape(4, B)):
            np.copyto(dst, src)

    def np_move():
        for value, vel, target in ((x, vx, cx), (y, vy, cy)):
            np.subtract(target, value, out=temp)
            np.multiply(temp, k, out=temp)
            np.add(vel, temp, out=vel)
            np.multiply(vel, dt, out=temp)
            np.add(value, temp, out=value)

    np_reset()
    np_scan()
    verify('packed', bits.tobytes())
    for i in range(17):
        np_move()
        if i in (0, 16):
            verify('one' if not i else 'many', np.stack((x,y,vx,vy)).tobytes())
    bench('NumPy', 'scan', 'packed', np_scan)
    bench('NumPy', 'move', 'f32', np_move, np_reset)

print(json.dumps(dict(versions=versions, rows=results)))
