"""Cross-check borrowed buffer parameters. Run after make verify.

    python3 -B tests/host/buffer_parameters.py --build-dir build

Requires the same Wasmtime Python binding and C11 compiler as the audit suite.
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import struct
import subprocess
import tempfile

import wasmtime as wasm

from debug import build as trace_build, evaluate
from optimizer import Compiler, ROOT, ensure

HERE = ROOT / "tests" / "buffer-parameters.vey"
SOURCE = HERE.read_text()
WIDE = """
buffer words: int[1031]
buffer octets: byte[1031]
buffer coins: bool[1031]

fn weighted(xs: int[]) -> int {
    var total = 17
    for i in 0..xs.len {
        let v = xs[i]
        total += v * 3 + 7
    }
    return total
}
fn combine(xs: int[]) -> int {
    var accum = -9
    var pattern = 0
    for i in 0..xs.len {
        let v = xs[i]
        accum -= v
        pattern |= v & i
    }
    return accum ^ pattern
}
fn highest(xs: int[]) -> int {
    var best = -2147483648
    for i in 0..xs.len {
        best = max(best, xs[i])
    }
    return best
}
fn bytes(xs: byte[]) -> int {
    var folded = 71
    for i in 0..xs.len {
        folded ^= xs[i]
    }
    return folded
}
fn truth(xs: bool[]) -> int {
    var n = 0
    for i in 0..xs.len {
        n += int(xs[i])
    }
    return n
}
fn region(xs: int[], start: int, end: int) -> int = weighted(xs[start..end])
fn either(xs: int[], other: int[]) -> int {
    var total = 0
    for i in 0..xs.len {
        total += other[i] - xs[i]
    }
    return total
}
fn inclusive(xs: int[]) -> int {
    var total = 0
    for i in 0..=xs.len {
        total += xs[i]
    }
    return total
}
fn shifted(xs: int[], step: int) -> int {
    var total = 0
    for i in 0..xs.len {
        total += xs[i + step]
    }
    return total
}
fn replace(i: int) -> int {
    words[i + 1] = words[i] + 1
    return 0
}
fn mutating(xs: int[]) -> int {
    var sum = 0
    for i in 0..xs.len {
        sum += replace(i) + xs[i]
    }
    return sum
}
fn writing(xs: int[]) -> int {
    var sum = 0
    for i in 0..xs.len {
        words[i + 1] = xs[i] + 1
        sum += xs[i]
    }
    return sum
}

pub fn score(i: int, j: int) -> int = region(words[1..1031], i, j)
pub fn flags(i: int, j: int) -> int = combine(words[i..j])
pub fn peak(i: int, j: int) -> int = highest(words[i..j])
pub fn mixBytes(i: int, j: int) -> int = bytes(octets[i..j])
pub fn active(i: int, j: int) -> int = truth(coins[i..j])
pub fn overlaps() -> int = either(words[0..255], words[1..256])
pub fn shortSide() -> int = either(words, words[1..1031])
pub fn tooLong() -> int = inclusive(words)
pub fn stepOver(i: int) -> int = shifted(words[10..34], i)
pub fn throughCall() -> int = mutating(words[0..1030])
pub fn throughName() -> int = writing(words[0..1030])
"""

REJECT = [
    ("pub fn bad(v:int[])->int=v.len", 8007),
    ("kernel fn bad(v:real[]) {}", 8007),
    ("flow bad(v:real[]) {}", 8007),
    ("fn bad(v:int[3])->int=v[0]", 8007),
    ("fn bad(v:int[]=1)->int=v[0]", 8007),
    ("fn bad(v:int[])->int=v", 8007),
    ("fn bad(v:int[])->int[]=v", 8007),
    ("fn bad(v:int[])->int=v[0..1]", 8007),
    ("fn bad(v:int[]){let alias=v}", 8007),
    ("state x=3 fn bad(v:int[]){x=v}", 8007),
    ("buffer out:int[1] fn bad(v:int[]){out[0]=v}", 8007),
    ("fn bad(v:int[]){v[0]=3}", 8008),
    ("fn bad(v:int[]){v[1]+=1}", 8008),
    ("fn bad(v:int[]){v.len=2}", 8008),
    ("fn bad(v:byte[]){writeText(v,0,\"X\")}", 8007),
    ("rng dice = 3 fn bad(v:int[]){dice.shuffle(v)}", 8007),
    ("fn bad(v:int[]){v=[1,2]}", 8008),
    ("fn bad(v:int[])->int=v[-1]", 8012),
    ("fn see(v:byte[])->int=v[0] buffer ints=[1,2] pub fn main()->int=see(ints)", 8007),
    ("fn see(v:int[])->int=v[0] buffer bytes:byte[2] pub fn main()->int=see(bytes)", 8007),
    ("fn see(v:int[])->int=v.len fn wrong(x:bool[])->int=see(x)", 8007),
    ("fn see(v:int[])->int=v.len list xs:int[] limit 9 pub fn main()->int=see(xs)", 8007),
    ("fn see(v:int[])->int=v.len pub fn main()->int=see(7)", 8007),
    ("fn see(v:int[])->int=v.len buffer xs=[1,2] pub fn main()->int=see(xs[0..3])", 8012),
    ("fn see(v:int[])->int=v.len buffer xs=[1,2] pub fn main()->int=see(xs[2..1])", 8012),
    ("fn see(v:int[])->int=v.len buffer xs=[1,2] pub fn main()->int=see(xs[-1..0])", 8012),
    ("fn see(v:int[])->int=v.len fn wrap(x:int[])->int=see(x[true..1])", 8007),
    ("fn bad(v:int[])->int {buffer own=[1] return bad(own)}", 2611),
    ("fn bad(v:int[])->int {buffer own:int[v.len] return own[0]}", 2613),
]


def trapped(c, vm, name, *args):
    try:
        vm[name](c.store, *args)
    except wasm.Trap as exc:
        ensure(exc.trap_code == wasm.TrapCode.UNREACHABLE, (name, args, str(exc)))
        return
    raise AssertionError((name, args, "Expected a bounds trap"))


def profiles(c):
    points = [3, 5, 8, 13, 21]
    boundaries = [-2147483648, -1, 0, 1, 2, 3, 4, 5, 6, 2147483647]
    s = c.store
    for level in (0, 1, 2):
        for fuel in (0, 200000):
            raw = c.build(SOURCE, level, fuel)
            vm = c.instance(raw)
            ensure(vm["main"](s) == 56, "Mixed lengths")
            for lo in boundaries:
                for hi in boundaries:
                    if 0 <= lo <= hi <= len(points):
                        ensure(vm["window"](s, lo, hi) == sum(points[lo:hi]), (level, lo, hi))
                    else:
                        trapped(c, vm, "window", lo, hi)
            for i in boundaries:
                if i in (0, 1):
                    ensure(vm["sample"](s, i) == points[i + 2], i)
                else:
                    trapped(c, vm, "sample", i)
            trapped(c, vm, "mismatch")
            trapped(c, vm, "shadowed")
            trapped(c, vm, "recurse", 6)
            ensure(vm["recurse"](s, 5) == 50, "Recursion")
            for k in (3, 50, -9, 0, 50):
                ensure(vm["caller"](s, k) == 3 * k + 26, ("Scratch", k))
            trapped(c, vm, "phase", 9)
            ensure(vm["touches"].value(s) == 19, "Evaluated a later argument after a trap")
            ensure(vm["phase"](s, 2) == 21 and vm["touches"].value(s) == 123, "Endpoint effects")
            info = json.loads(c.build(SOURCE, level, fuel, target=4))
            ensure(info["footprint"]["scratch"] == 32, info["footprint"])
            public = {row["name"] for row in info["functions"]}
            ensure({"sample", "flag", "window"} <= public and "totalOf" not in public, public)
            # Wasm validation still requires memory zero for an unreachable load.
            zero = "fn unused(x:int[])->int=x[0] pub fn main()->int=9"
            ensure(c.instance(c.build(zero, level))["main"](s) == 9, zero)
    for program, status in REJECT:
        try:
            c.build(program, 2)
        except ValueError as exc:
            ensure(exc.args[0] == status, (program, status, exc))
        else:
            raise AssertionError(("Accepted invalid program", program))


def signed(n):
    return ((n + 2**31) % 2**32) - 2**31


def reductions(c):
    s = c.store
    n = 1031
    words = [signed((i + 17) * 1122334457) for i in range(n)]
    raw = bytes((i * 181 + 127) % 256 for i in range(n))
    # A host is allowed to supply arbitrary i32 values in bool storage.
    flags = [[0, 2, -15, 1, 0, 0, -2147483648][i % 7] for i in range(n)]
    for level in (0, 1, 2):
        info = json.loads(c.build(WIDE, level, target=4))
        vector = {op["fn"] for op in info["optimizations"] if op["kind"] == "i32x4-dynamic-range"}
        expected = {"weighted", "highest", "bytes", "truth", "combine"} if level == 2 else set()
        ensure(vector == expected, (level, vector, info["optimizations"]))
        vm = c.instance(c.build(WIDE, level))
        offsets = {row["name"]: row["offset"] for row in info["arrays"]}
        memory = vm["memory"]
        memory.write(s, struct.pack("<1031i", *words), offsets["words"])
        memory.write(s, raw, offsets["octets"])
        memory.write(s, struct.pack("<1031i", *flags), offsets["coins"])
        before = memory.read(s)
        for start in range(5):
            for size in [*range(33), 63, 64, 65, 123, 257, 513, 1026]:
                end = start + size
                score = 17 + 3 * sum(words[start + 1:end + 1]) + size * 7
                ensure(vm["score"](s, start, end) == signed(score), (level, start, size, "sum"))
                bits = 0
                for index, value in enumerate(words[start:end]):
                    bits |= index & value
                combined = signed((-9 - sum(words[start:end])) ^ bits)
                ensure(vm["flags"](s, start, end) == combined, (level, start, size, "flags"))
                largest = max(words[start:end], default=-2147483648)
                ensure(vm["peak"](s, start, end) == largest, (level, start, size, "max"))
                mix = 71
                for octet in raw[start:end]:
                    mix ^= octet
                ensure(vm["mixBytes"](s, start, end) == mix, (level, start, size, "byte"))
                count = sum(x != 0 for x in flags[start:end])
                ensure(vm["active"](s, start, end) == count, (level, start, size, "bool"))
        ensure(vm["overlaps"](s) == signed(words[255] - words[0]), "Two live ranges")
        ensure(memory.read(s) == before, "A read changed memory")
        for name in ("shortSide", "tooLong"):
            trapped(c, vm, name)
        for offset in (-1, 1, 2147483647):
            trapped(c, vm, "stepOver", offset)
        for fn in ("throughCall", "throughName"):
            memory.write(s, bytes(1031 * 4), offsets["words"])
            ensure(vm[fn](s) == 1030 * 1029 // 2, (level, fn, "Alias changed order"))


def arity(c):
    # Source labels stay on logical arguments even at the 128-parameter limit.
    count = 128
    params = ", ".join(f"a{i}:int[]" for i in range(count))
    given = ", ".join(f"a{i}: data[0..{i % 4}]" for i in reversed(range(count)))
    source = f"""buffer data = [1, 2, 3]
view "River height" = bars(data)
fn readSize({params}) -> int = a127.len + a0.len
fn sizeOf(view: int[]) -> int = view.len
pub fn main() -> int = readSize({given}) + sizeOf(data[0..2])
"""
    code = c.build(source, 2, target=3)
    ensure(b"River height" in code, "Lost graphics view")
    ensure(c.instance(code)["main"](c.store) == 5, "Named views at maximum arity")


def value_loops(c):
    # Feed the exact helpers from the standalone test different lengths,
    # including empty subranges and unaligned byte tails.
    program = (HERE.parent / "buffer-iteration.vey").read_text() + """
buffer words: int[1031]
buffer octets: byte[1031]
buffer votes: bool[1031]
pub fn scoreOf(i: int, j: int) -> int = weighted(words[i..j])
pub fn tally(i: int, j: int) -> int = sum(words[i..j])
pub fn active(i: int, j: int) -> int = countTrue(votes[i..j])
pub fn totalBytes(i: int, j: int) -> int = bytes(octets[i..j])
pub fn fixed() -> int {
    var total = 0
    for v in words {
        total += v
    }
    return total
}
"""
    s = c.store
    for level in range(3):
        data = c.instance(c.build(program, level))
        meta = json.loads(c.build(program, level, target=4))
        ops = {row["fn"] for row in meta["optimizations"] if row["kind"] == "i32x4-dynamic-range"}
        expected = {"weighted", "sum", "bytes", "countTrue", "fixed"}
        ensure(expected <= ops if level == 2 else not ops, (level, ops))
        ensure("changing" not in ops and "acrossCalls" not in ops, "Alias-sensitive loop reordered")
        offsets = {item["name"]: item["offset"] for item in meta["arrays"]}
        memory = data["memory"]
        numbers = [signed(((n + 11) * 123456789) ^ n) for n in range(1031)]
        packed = bytes(((value + 17) & 255) for value in numbers)
        memory.write(s, struct.pack("<1031i", *numbers), offsets["words"])
        memory.write(s, packed, offsets["octets"])
        memory.write(s, struct.pack("<1031i", *[n % 5 - 2 for n in numbers]), offsets["votes"])
        ensure(data["fixed"](s) == signed(sum(numbers)), "Reading a named global buffer")
        for begin in [0, 1, 3]:
            for n in [*range(21), 65, 256, 511, 1026]:
                end = begin + n
                xs = numbers[begin:end]
                expected_sum = signed(sum(i * value for i, value in enumerate(xs)))
                ensure(data["scoreOf"](s, begin, end) == expected_sum, ("Position", begin, n))
                ensure(data["tally"](s, begin, end) == signed(sum(xs)), ("Value", begin, n))
                octets = sum(packed[begin:end])
                ensure(data["totalBytes"](s, begin, end) == octets, ("Byte", begin, n))
                count = sum(x % 5 != 2 for x in xs)
                ensure(data["active"](s, begin, end) == count, ("Boolean", begin, n))
        for budget in (0, 5000):
            vm = c.instance(c.build(program, level, budget))
            ensure(vm["main"](s) == 56 and vm["changing"](s) == 145, (level, budget))
            ordered = c.instance(c.build(program, level, budget))
            ensure(ordered["acrossCalls"](s) == 25, "Owner mutation through a helper")


def debugger(c):
    source = [("buffer-parameters.vey", SOURCE)]
    code = trace_build(c, source, 2)
    result, _, _, faults = evaluate(c, code, "sample", [2])
    ensure(result is None and len(faults) == 1, faults)
    site, values, index, length = faults[0]
    ensure(site["code"] == "V3001" and site["fn"] == "pickAt" and site["buffer"] == "data", site)
    ensure(values == {"data.len": 2, "i": 2} and index == length == 2, faults)
    _, _, _, faults = evaluate(c, code, "window", [4, 2])
    ensure(len(faults) == 1 and faults[0][2:] == (4, 2), faults)
    c.vm["tracing"](c.store, 0)


LIBRARY = r"""
#include "meter.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define CHECK(x) do {if(!(x)){fprintf(stderr,"Host assertion %d failed\n",__LINE__);return 1;}}while(0)

int main(void) {
    meter_state *left = meter_new(), *right = meter_new();
    CHECK(left && right);
    const int32_t source[5] = {3, 5, 8, 13, 21};
    size_t width = 0;
    int32_t *items = meter_buffer(left, "points", &width);
    CHECK(width == sizeof source && !memcmp(items,source,width));
    CHECK(!meter_buffer(left, "data", &width));
    CHECK(!meter_buffer(left, "wave", &width));
    const int32_t edge[] = {INT32_MIN,-1,0,1,2,3,4,5,6,INT32_MAX};
    int32_t out = 0;
    for (unsigned i=0;i<10;i++) for(unsigned j=0;j<10;j++) {
        int32_t lo = edge[i], hi = edge[j];
        int rc = meter_call_window(left,lo,hi,&out);
        if(lo < 0 || hi < lo || hi > 5) {
            CHECK(rc == 1 && meter_error_line(left) > 0 && meter_error_column(left) > 0);
        } else {
            int32_t expected = 0;
            for (int32_t k=lo;k<hi;k++) expected += source[k];
            CHECK(!rc && out==expected);
        }
    }
    CHECK(!memcmp(items, source, sizeof source));
    items[2] = 900;
    CHECK(!meter_call_sample(left, 0, &out) && out==900);
    CHECK(!meter_call_sample(right, 0, &out) && out==8);
    CHECK(meter_call_sample(left, 2, &out)==1);
    CHECK(meter_call_mismatch(right, &out)==1);
    CHECK(meter_call_shadowed(right, &out)==1);
    CHECK(!meter_call_recurse(right, 5, &out) && out==50);
    CHECK(meter_call_recurse(right, 6, &out)==1);
    CHECK(!meter_call_caller(left, 50, &out) && out==176);
    CHECK(!meter_call_caller(left, -5, &out) && out==11);
    CHECK(!meter_call_firstByte(left, 0, &out) && out==255);
    CHECK(!meter_call_firstByte(left, 2, &out) && out==128);
    int32_t *flags = meter_buffer(left, "ready", &width);
    CHECK(width==12 && flags);
    flags[0]=-99;
    CHECK(!meter_call_flag(left, 0, &out) && out==1);
    CHECK(meter_call_phase(right, 9, &out)==1);
    CHECK(*(int32_t*)meter_global(right, "touches")==19);
    float power = 0;
    double fraction = 0;
    CHECK(!meter_call_watts(left, &power) && power==4.25f);
    CHECK(!meter_call_fraction(left, &fraction) && fraction==0.875);
    meter_free(left);
    meter_free(right);
    return 0;
}
"""


def native(c, options, folder):
    driver = folder / ("veyra.exe" if os.name == "nt" else "veyra")
    cc = [options.cc, "cc"] if Path(options.cc).stem.lower() == "zig" else [options.cc]
    settings = ["--cc", options.cc] if os.name == "nt" else []
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        dest = Path(temp)
        def run(*cmd):
            return subprocess.run(cmd, check=True, cwd=dest, capture_output=True, timeout=100)

        def artifact(mode, path, *flags):
            run(driver, "build", HERE, mode, *flags, "-o", path, *settings)
            return (dest/path).read_bytes()

        header = "meter.h"
        (dest/"host.c").write_text(LIBRARY)
        host = dest / ("host.exe" if os.name == "nt" else "host")
        for flags in ([], ["--debug"], ["--budget", "10000"]):
            run(driver, "build", HERE, "--lib", "--prefix", "meter", "-o", "meter.a",
                *flags, *settings)
            ensure("totalOf" not in (dest/header).read_text(), "Private function reached the ABI")
            run(*cc, "-std=c11", "host.c", "meter.a", "-lm", "-o", host)
            run(host)
        # The same compiler in two hosts must emit the same module bytes.
        for level, args in [(0, ["--no-opt"]), (1, ["--scalar"]), (2, [])]:
            binary = artifact("--strip", "module.wasm", *args)
            ensure(binary == c.build(SOURCE, level), ("Wasm emission", level))
        module = artifact("--module-c", "module.c")
        ensure(module == c.build(SOURCE, 2, target=2), "C emission differs between hosts")
        ensure(b"const I *" in module and b"const uint8_t *" in module, "Missing typed pointers")
        ensure(b"const F *" in module and b"const D *" in module, "Missing float pointers")
        run(*cc, "-std=c11", "-O2", "-c", "module.c", "-o", "module.o")
        for flags in ([], ["--scalar"]):
            run(driver, "test", HERE, "--wasm", *flags, "-o", "test.wasm")
            code = (dest/"test.wasm").read_bytes()
            info = json.loads(code.rsplit(b"\x05veyra", 1)[-1])
            ensure(len(info["tests"]) == 4, "Missing embedded test")
            for case in info["tests"]:
                c.instance(code)[case["name"]](c.store)
        for src, status in REJECT:
            bad = dest/"reject.vey"
            bad.write_text(src)
            rejected = subprocess.run([driver, "check", bad, "--json"], cwd=dest,
                                      capture_output=True, timeout=30)
            ensure(rejected.returncode == 1, (src, rejected))
            issue = json.loads(rejected.stdout)["diagnostics"][0]
            ensure(issue["code"] == f"V{status}" and issue["message"], issue)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cc", default=os.environ.get("CC", "cc"))
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    options = parser.parse_args()
    folder = options.build_dir.resolve()
    c = Compiler(folder / "veyra.wasm")
    profiles(c)
    reductions(c)
    arity(c)
    value_loops(c)
    debugger(c)
    native(c, options, folder)
    print("Buffer parameters passed C, Wasm, scalar, SIMD, alias and trap checks.")


if __name__ == "__main__":
    main()
