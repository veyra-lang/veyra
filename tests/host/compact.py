"""Independent decoding of Wasm section, segment-count and body length boundaries."""
import argparse
import json
from pathlib import Path

from optimizer import Compiler, ROOT, ensure


def integer(data, pos):
    value = 0
    start = pos
    while True:
        c = data[pos]
        value |= (c & 127) << ((pos - start) * 7)
        pos += 1
        if c < 128:
            ensure(pos == start + 1 or c, ("Padded LEB", start, pos, value))
            return value, pos
        ensure(pos < start + 5, "Oversized length")


def sizes(data):
    ensure(data[:8] == b"\0asm\1\0\0\0", "Header")
    at = 8
    bodies = []
    segments = None
    while at < len(data):
        kind = data[at]
        length, at = integer(data, at + 1)
        end = at + length
        if kind == 10:
            count, at = integer(data, at)
            for _ in range(count):
                n, at = integer(data, at)
                bodies.append(n)
                at += n
                ensure(data[at - 1] == 11, "Missing body end")
            ensure(at == end, "Code size")
        if kind == 12:
            segments, at = integer(data, at)
            ensure(at == end, "Data count has trailing bytes")
        ensure(end <= len(data), (kind, at, end, len(data)))
        at = end
    return bodies, segments


def type_count(data):
    ensure(data[8] == 1, "type section")
    _, pos = integer(data, 9)
    return integer(data, pos)[0]


def signatures(c):
    # 130 definitions cross the type and function count LEB boundaries.
    # Flattened records may share signatures. Results still distinguish them.
    source = ('struct R { x: real, y: int }\n' +
              '\n'.join(f'pub fn testSig{i}(a: real, b: int) -> int = b + {i}'
                        for i in range(128)) +
              '\npub fn fieldOf(r: R) -> int = r.y\n'
              'pub fn takePair(r: R) -> R = r\n')
    baseline = c.build(source, 0)
    ensure(type_count(baseline) == 130, 'unoptimized signatures')
    for level in (1, 2, 3):
        image = c.build(source, level, 1000 if level == 3 else 0)
        ensure(type_count(image) == 2, 'duplicate signatures')
        vm = c.instance(image)
        for i in range(128):
            ensure(vm[f'testSig{i}'](c.store, 0.5, -7) == i-7, ('bad index', i))
        ensure(vm['fieldOf'](c.store, 1.0, 17) == 17, 'record input')
        ensure(tuple(vm['takePair'](c.store, 0.125, -3)) == (0.125, -3), 'record output')
        other = c.build('pub fn sq(x: real) -> real = x*x', 2)
        ensure(type_count(other) == 1, 'stale signature')
    ensure(c.build(source, 0) == baseline, 'previous options leaked')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    module = parser.parse_args().build_dir / "veyra.wasm"
    bodies, _ = sizes(module.read_bytes())
    c = Compiler(module)
    signatures(c)
    # Small functions have a one-byte prefix. A large variety of local
    # types requires a backward move, even in a tiny function.
    counts = [0, 1, 2, 8, 12, 15, 16, 18, 19, 20, 21, 22, 24, 31, 64, 200, 3200]
    source = 'state total = 0\n' + '\n'.join(
        f'pub fn body{n}(x:int)->int{{'+'total += x '*n+'return total}' for n in counts)
    for level in (0, 1, 2):
        data = c.build(source, level)
        lengths, segments = sizes(data)
        ensure(len(lengths) == len(counts) and min(lengths) < 128 <= max(lengths), lengths)
        ensure(segments is None, segments)
        vm = c.instance(data)
        expected = 0
        for n in counts:
            expected += 7*n
            ensure(vm[f'body{n}'](c.store, 7) == expected, (level, n))
        if level == 0:
            ensure(max(lengths) >= 16384, max(lengths))
    for n in [1, 127, 128]:
        source = 'buffer bytes:byte[256] pub fn main()->int {var p=0\n' + (
            'p=writeText(bytes,1,"' + ('x'*65) + '")\n')*n + 'return p}'
        data = c.build(source, 0, target=3)
        _, segments = sizes(data)
        ensure(segments == n, segments)
        ensure(c.instance(data)['main'](c.store) == 66, n)
    hidden = 'enum Local { A,B } fn pick()->Local=Local.B pub fn run()->bool=pick()==Local.B'
    ensure('enums' not in json.loads(c.build(hidden, 2, target=4)), "Private enum leaked")
    source = """
module Left { enum Phase { Idle, Done } state phase = Phase.Idle }
module Right { enum Phase { Ready, Busy } state phase = Phase.Ready }
enum Phase { Green, Red }
state phase = Phase.Green
"""
    meta = json.loads(c.build(source, 2, target=4))
    names = ["Left.Phase", "Right.Phase", "Phase"]
    ensure([g["enum"] for g in meta["globals"]] == names, meta)
    ensure([e["name"] for e in meta["enums"]] == names, meta)
    ensure('enums' not in json.loads(c.build(hidden, 2, target=4)), "Leaked a previous layout")
    print(len(bodies), "compiler bodies, minimal lengths, data counts and qualified enum schemas passed.")


if __name__ == "__main__":
    main()
