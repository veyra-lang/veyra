"""Verify read-only floating bounds, exceptional lanes, side effects and scalar replay."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import random
import re
import struct
import subprocess as sp
import tempfile

SOURCE = Path(__file__).resolve().parent / "optimizer" / "checked-bounds.vey"
MARKER = "#if defined(__SSE2__)\n"
OTHER = ("#if defined(__SSE2__) && !(__has_builtin(__builtin_elementwise_minimum) && "
         "__has_builtin(__builtin_elementwise_maximum))\n")
NAMES = re.findall(r"^pub fn (\w+)\(", SOURCE.read_text(), re.M)
SIZE = 363
P = struct.Struct("=d")
Q = struct.Struct("=Q")
DRIVER = r"""
static void execute(size_t j, int seed) {
    volatile double value = 0;
    trap = 0;
    RESET
    if (setjmp(escaped) == 0) value = cases[j](seed);
    double result = value;
    fwrite(&trap, sizeof(I), 1, stdout);
    fwrite(&result, sizeof(double), 1, stdout);
    for (size_t i = 0; i < vy_globals(); i++) fwrite(vy_global((I)i), sizeof(I), 1, stdout);
    for (size_t i = 0; i < vy_columns(); i++) fwrite(vy_column((I)i), sizeof(double), 363, stdout);
}
int main(void) {
    if (vy_columns() != 3 || vy_globals() != GLOBALS) return 2;
    uint64_t data[3][363];
    int32_t seed;
    while (fread(&seed, 4, 1, stdin)) {
        if (fread(data, sizeof data, 1, stdin) != 1) return 3;
        for (size_t k = 0; k < sizeof cases / sizeof *cases; k++) {
            for (size_t i = 0; i < 3; i++) memcpy(vy_column((I)i), data[i], sizeof data[i]);
            memcpy(vy_global(0), &seed, 4);
            execute(k, seed);
        }
    }
    return ferror(stdin) || ferror(stdout);
}
"""


def ensure(ok, evidence):
    if not ok:
        raise AssertionError(evidence)


def number(bit):
    return P.unpack(Q.pack(bit))[0]


def data():
    generator = random.Random(24027)
    for k in range(224):
        sentinel = [generator.getrandbits(64) for _ in range(SIZE)]
        if k < 4:
            # Exercise both choices of sign on every equal-zero comparison.
            left = [0.0 if k & 1 else -0.0] * SIZE
            right = [0.0 if k & 2 else -0.0] * SIZE
            left[360] = -0.0
        elif k < 64:
            left = [generator.randrange(-9, 10) / 8.0 for _ in range(SIZE)]
            right = [generator.randrange(-13, 14) / 32.0 for _ in range(SIZE)]
            left[360] = number(((k * 17 + 401) << 52) + generator.randrange(16))
            right[360] = -0.0
            left[7 + k] = 2.0 ** (k - 63)
        elif k < 192:
            left = [generator.uniform(-11, 12) for _ in range(SIZE)]
            right = [generator.uniform(-1, 2) for _ in range(SIZE)]
            edges = [0x7ff0000000000000, 0xfff0000000000000, 1, 0x8000000000000001,
                     0x7ff8000000000041, 0xfff80000000000a2, 0x7ff0000000051037, 0x7fefffffffffffff]
            ix = [k % 17, 15 + k % 16, 300 + k % 16, 328 + k % 20, 360 + k % 3]
            left[ix[k % 5]] = number(edges[k % 8])
            if k % 3 == 0:
                right[ix[(k + 2) % 5]] = number(edges[(k + 3) % 8])
        else:
            left = [number(generator.getrandbits(64)) for _ in range(SIZE)]
            right = [number(generator.getrandbits(64)) for _ in range(SIZE)]
        args = [-3, -2, 0, 17, 18, 19, 2147483647, -2147483648]
        yield left, right, (struct.pack("=i726d", args[k % 8], *left, *right)
                            + struct.pack("=363Q", *sentinel))


def minimum(x, y):
    if math.isnan(x) or math.isnan(y):
        return math.nan
    return (x if math.copysign(1, x) < 0 else y) if x == y else min(x, y)


def maximum(x, y):
    if math.isnan(x) or math.isnan(y):
        return math.nan
    return (x if math.copysign(1, x) > 0 else y) if x == y else max(x, y)


def oracle(x, y):
    folds = [
        (x[360], 5, 346, lambda u, v: maximum(0., u - v)),
        (y[361], 11, 340, lambda u, v: minimum(abs(u), .75)),
        (y[360], 1, 347, lambda u, v: abs(minimum(maximum(u * 1.75, -.8125), .3125))),
        (y[360], 2, 330, lambda u, v: minimum(maximum((u + v) * .125, 0.), 1.)),
        (x[360], 1, 353, lambda u, v: maximum(u, -0.)),
        (x[360], 1, 353, lambda u, v: maximum(u, 0.)),
        (x[360], 1, 353, lambda u, v: maximum(-0., minimum(-0., u))),
        (x[360], 1, 353, lambda u, v: maximum(-0., minimum(0., u))),
        (y[362], 12, 350, lambda u, v: maximum(.0009765625, abs(u * v))),
    ]
    for initial, begin, end, op in folds:
        total = initial
        for i in range(begin, end):
            total += op(x[i], y[i])
        yield total


def emit(executable, options, path):
    sp.run([executable, "build", SOURCE, "--module-c", *options, "-o", path], check=True)
    return path.read_text()


def execute(args, folder, code, payload, fuel=0):
    path = folder / "test.c"
    stop = r'fprintf(stderr,"Veyra trap %d\n",n);exit(1);'
    ensure(code.count(stop) == 1, "The terminal trap handler changed")
    body = code.replace(stop, stop.replace("exit(1);", "trap=n;longjmp(escaped,1);"))
    prefix = "#include <stdint.h>\n#include <setjmp.h>\nstatic jmp_buf escaped;\nstatic int32_t trap;\n"
    slots = "static D(*const cases[])(I)={" + ",".join("vx_" + n for n in NAMES) + "};\n"
    driver = DRIVER.replace("GLOBALS", "2" if fuel else "1")
    driver = driver.replace("RESET", f"vy_depth=0; vy_fuel={fuel};" if fuel else "")
    path.write_text(prefix + body + slots + driver)
    exe = folder / "check"
    sp.run([args.cc, "-std=c11", "-O3", "-ffp-contract=off", "-fno-math-errno",
            *args.cflag, path, "-lm", "-o", exe], check=True)
    res = sp.run([exe], input=payload, capture_output=True, timeout=80, check=True)
    return res.stdout, res.stderr


def compare(first, other, label, width):
    if first != other:
        k = next((i for i, t in enumerate(zip(first[0], other[0])) if t[0] != t[1]), None)
        if k is None:
            raise AssertionError((label, "length or diagnostic mismatch"))
        row, byte = divmod(k, width)
        trial, fn = divmod(row, len(NAMES))
        raise AssertionError((label, trial, NAMES[fn], byte, first[0][row*width:row*width+16].hex(),
                              other[0][row*width:row*width+16].hex()))


def verify(args, work):
    compiler = args.build_dir.resolve() / "veyra"
    rows = list(data())
    payload = b"".join(row[-1] for row in rows)
    unit = work / "test.c"
    release = emit(compiler, [], unit)
    functions = re.findall(r"^static D f\d+\(I v0\)\{(.*?)^stop\(4\);\}", release, re.M | re.S)
    chosen = [f.count(MARKER) + f.count(OTHER) for f in functions]
    ensure(chosen == [1, 1, 2, 2, 1, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0], chosen)
    ensure(release.count(MARKER) == 8 and release.count(OTHER) == 5,
           ("signed-zero or ordinary bound eligibility", release.count(MARKER), release.count(OTHER)))
    for flags in [["--no-opt"], ["--debug"], ["--budget", "17"]]:
        code = emit(compiler, flags, unit)
        ensure(MARKER not in code and OTHER not in code, flags)
    width = 16 + 3 * SIZE * 8
    ref = execute(args, work, release.replace(MARKER, "#if 0\n").replace(OTHER, "#if 0\n"), payload)
    ensure(len(ref[0]) == len(rows) * width * len(NAMES), "incomplete output")
    compare(ref, execute(args, work, release, payload), "target", width)
    # Exercise the portable comparison on every host, including non-SSE.
    compare(ref, execute(args, work, release.replace(MARKER, "#if 1\n").replace(OTHER, "#if 1\n"), payload), "comparison", width)
    if args.reference:
        compare(ref, execute(args, work, emit(args.reference, [], unit), payload), "reference", width)
    traps = 0
    exceptional = 0
    for i, (x, y, raw) in enumerate(rows):
        for slot, expected in enumerate(oracle(x, y)):
            at = (i * len(NAMES) + slot) * width
            out = ref[0][at:at+width]
            ensure(out[:4] == bytes(4) and out[12:] == raw, (i, NAMES[slot], "unexpected store"))
            if math.isnan(expected):
                exceptional += 1
                ensure(math.isnan(P.unpack(out[4:12])[0]), (i, slot, "lost NaN"))
            else:
                ensure(P.pack(expected) == out[4:12], (i, NAMES[slot], expected, out[4:12].hex()))
        traps += sum(struct.unpack_from("=i", ref[0], (i * len(NAMES) + j) * width)[0] != 0
                     for j in range(len(NAMES)))
    ensure(traps > 0 and exceptional > 0, "missing negative controls")
    return {"functions": len(NAMES), "specialized": sum(v > 0 for v in chosen), "trials": len(rows),
            "calls": len(NAMES)*len(rows), "bytes": len(ref[0]), "nanReturns": exceptional,
            "traps": traps, "sha256": hashlib.sha256(ref[0]).hexdigest()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--cflag", action="append", default=[])
    parser.add_argument("--reference", type=Path)
    args = parser.parse_args()
    args.build_dir.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=args.build_dir) as d:
        print(json.dumps(verify(args, Path(d)), sort_keys=True))
