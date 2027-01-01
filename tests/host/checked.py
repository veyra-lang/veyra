"""Check that --checked stops at the operator whose int result does not fit.

    make verify
    python3 -B tests/host/checked.py --build-dir build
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

HIGH, LOW = 2147483647, -2147483648
PROGRAM = """buffer packed: byte[4]
state total = 0
pub fn plus(a: int, b: int) -> int = a + b
pub fn minus(a: int, b: int) -> int = a - b
pub fn times(a: int, b: int) -> int = a * b
pub fn flip(a: int) -> int = -a
pub fn size(a: int) -> int = abs(a)
pub fn square(a: int) -> int = sqr(a)
pub fn cut(a: double) -> int = int(a)
pub fn cutReal(a: real) -> int = int(a)
pub fn save(a: int) -> int {
    packed[1] = a
    return packed[1]
}
fn store(view: mut byte[], a: int) {
    view[2] += a
}
pub fn raise(a: int) -> int {
    store(packed, a)
    return packed[2]
}
pub fn paint(a: int) -> int {
    packed.fill(a, 3)
    return packed[3]
}
pub fn add(a: int) -> int {
    total += a
    return total
}
pub fn both(a: int, b: int) -> int {
    let seen = plus(a, 1) + (b * 65536)
    total = 7
    return seen
}
pub fn hash(a: int) -> int = (a *% 0x9e3779b9 +% 0x16b47a2d) -% 5
"""
# Function, arguments, then a value or the operation with line and column.
CASES = [
    ("plus", (HIGH - 1, 1), HIGH), ("plus", (HIGH, 1), ("add", 3, 40)),
    ("plus", (LOW, -1), ("add", 3, 40)), ("plus", (LOW, HIGH), -1),
    ("minus", (LOW, 1), ("sub", 4, 41)), ("minus", (0, LOW), ("sub", 4, 41)),
    ("minus", (-1, LOW), HIGH), ("minus", (LOW, LOW), 0),
    ("times", (65536, 32768), ("mul", 5, 41)), ("times", (65536, -32768), LOW),
    ("times", (-1, LOW), ("mul", 5, 41)), ("times", (LOW, -1), ("mul", 5, 41)),
    ("times", (46341, 46341), ("mul", 5, 41)), ("times", (LOW, LOW), ("mul", 5, 41)),
    ("times", (LOW, 1), LOW), ("times", (LOW, 0), 0),
    ("flip", (HIGH,), -HIGH), ("flip", (LOW,), ("negate", 6, 30)),
    ("size", (-HIGH,), HIGH), ("size", (LOW,), ("abs", 7, 30)),
    ("square", (-46340,), 2147395600), ("square", (46341,), ("mul", 8, 32)),
    ("cut", (2147483647.99,), HIGH), ("cut", (2147483648.0,), ("int", 9, 32)),
    ("cut", (-2147483648.99,), LOW), ("cut", (-2147483649.0,), ("int", 9, 32)),
    ("cut", (float("nan"),), ("int", 9, 32)), ("cut", (float("inf"),), ("int", 9, 32)),
    ("cut", (-0.5,), 0), ("cutReal", (-2147483648.0,), LOW),
    ("cutReal", (2147483648.0,), ("int", 10, 34)), ("cutReal", (2147483520.0,), 2147483520),
    ("save", (255,), 255), ("save", (256,), ("byte", 12, 5)), ("save", (-1,), ("byte", 12, 5)),
    ("raise", (255,), 255), ("raise", (1,), ("byte", 16, 5)), ("raise", (HIGH,), ("add", 16, 13)),
    ("paint", (7,), 7), ("paint", (300,), ("byte", 23, 12)),
    ("add", (HIGH,), HIGH), ("add", (1,), ("add", 27, 11)), ("add", (-1,), HIGH - 1),
    ("both", (HIGH, HIGH), ("add", 3, 40)), ("both", (5, 32768), ("mul", 31, 32)),
    ("both", (HIGH - 1, 1), ("add", 31, 27)), ("both", (0, -1), -65535), ("add", (0,), 7),
    ("hash", (123456789,), None),
]


def wrapped(value):
    return (value - LOW) % (1 << 32) + LOW


def expected(name, args, want):
    return wrapped(args[0] * 0x9e3779b9 + 0x16b47a2d - 5) if name == "hash" else want


def checked(c, on):
    ensure(c.vm["integerChecks"](c.store, on) == 0, "Checked mode was refused")


def web(c):
    s = c.store
    checked(c, 1)
    ensure(c.vm["integerChecks"](s, 2) < 0, "An unknown mode was accepted")
    for level in (0, 1, 2):
        meta = json.loads(c.build(PROGRAM, level, target=4))
        vm = c.instance(c.build(PROGRAM, level, target=3))
        plain = c.instance(c.build(PROGRAM, level))
        ensure("$integerFault" not in plain, "A stripped module has a fault global")
        flag = vm["$integerFault"]
        for name, args, want in CASES:
            want = expected(name, args, want)
            flag.set_value(s, 0)
            try:
                got = vm[name](s, *args)
            except wasm.Trap as exc:
                ensure(exc.trap_code == wasm.TrapCode.UNREACHABLE, exc)
                site = meta["integerFaults"][flag.value(s) - 1]
                got = site["operation"], site["line"], site["column"]
            ensure(got == want, (level, name, args, got, want))
            try:
                got = plain[name](s, *args)
            except wasm.Trap:
                got = None
            ensure(got == (None if isinstance(want, tuple) else want), (name, args, got))
    debug = trace_build(c, [("numbers.vey", PROGRAM)], 2)
    result, _, _, faults = evaluate(c, debug, "both", [HIGH - 1, 1])
    site = faults[0][0]
    ensure((site["code"], site["operation"], site["line"], site["column"]) == ("V3009", "add", 31, 27), site)
    ensure(tuple(faults[0][2:4]) == (HIGH, 65536), faults)
    c.vm["tracing"](s, 0)
    checked(c, 0)


def checked_ranges(c):
    """Checked Wasm drops only the final proved check. Keep every effect and fault."""
    safe = """buffer cells: int[16]
pub fn safe(n: int) -> int {
    for i in 0..8 { cells[i * 2 + 1] = (n & 255) + i }
    return cells[n]
}
"""
    program = safe + """
state visits = 0
fn hit(n: int) -> int { visits += 1 return n + 1 }
pub fn nested(n: int) -> int {
    for i in 0..=3 {
        for j in 0..4 {
            if j == 1 && n < 0 { continue }
            cells[i * 4 + j] = (hit(n) & 255) + j
        }
    }
    return cells[15]
}
pub fn inner(n: int) -> int = cells[(hit(n) & 7) * 2 + 1]
pub fn shadow(n: int) -> int {
    for i in 0..8 {
        cells[i] = i
        if n != 0 {
            let i = n
            cells[i] = n
        }
    }
    return cells[7]
}
pub fn dynamic(n: int) -> int {
    var extent = min(n, 18)
    for i in 0..extent {
        extent = 0
        cells[i] = i
    }
    return extent
}
pub fn edge(n: int) -> int {
    for i in 2147483646..=2147483647 {
        cells[i - 2147483646] = i + n
    }
    return cells[1]
}
pub fn below(n: int) -> int {
    for i in -2147483648..-2147483646 {
        cells[i + 2147483647 + 1] = i - n
    }
    return cells[0]
}
pub fn watch(n: int) -> int {
    var k = 0
    for i in 0..8 {
        k = i
        if i == 4 { k = n }
        cells[k] = i
    }
    return k
}
pub fn unsigned(n: int) -> int = cells[(n >>> 29) + 8]
pub fn doubled(n: int) -> int = cells[(n & 15) * 2]
pub fn spill(n: int) -> int = cells[(n + 1) & 15]
pub fn threshold(n: int) -> int = (n & 32767) * 65539
"""
    s = c.store
    checked(c, 1)
    try:
        plain, fast, metered = [json.loads(c.build(safe, level, budget, 4))
                                for level, budget in ((0, 0), (2, 0), (2, 500))]
        for meta, budget_checks in ((plain, []), (metered, ["V3004", "V3004"])):
            ensure([site["operation"] for site in meta["integerFaults"]] == ["mul", "add", "add"], meta)
            ensure([site["code"] for site in meta["runtimeFaults"]] == budget_checks + ["V3001", "V3001"], meta)
        ensure(not fast.get("integerFaults") and len(fast["runtimeFaults"]) == 1, fast)
        ensure(fast["runtimeFaults"][0]["line"] == 4, fast)
        ensure(any(x["kind"] == "proved-bounds" for x in fast["optimizations"]), fast)
        profiles = [(c.instance(c.build(program, level, target=3)),
                     json.loads(c.build(program, level, target=4))) for level in (0, 1, 2)]
        traps = set()
        calls = 0
        for name in ("safe", "nested", "inner", "shadow", "dynamic", "edge", "below",
                     "watch", "unsigned", "doubled", "spill", "threshold"):
            for n in (HIGH, LOW, LOW+1, HIGH-1, -20, -1, 0, 1, 2, 7, 8, 14, 15,
                      16, 17, 18, 255, 32766, 32767, 32768, 65535):
                outputs = []
                for vm, meta in profiles:
                    for key in ("$integerFault", "$runtimeFault"):
                        vm[key].set_value(s, 0)
                    try:
                        answer = vm[name](s, n)
                    except wasm.Trap as trap:
                        ensure(trap.trap_code == wasm.TrapCode.UNREACHABLE, trap)
                        flag = vm["$integerFault"].value(s)
                        sites = meta["integerFaults" if flag else "runtimeFaults"]
                        index = flag or vm["$runtimeFault"].value(s)
                        ensure(0 < index <= len(sites), (name, n, index))
                        site = sites[index - 1]
                        kind = site.get("operation", site.get("code"))
                        traps.add(kind)
                        answer = kind, site["line"], site["column"], vm["$faultLeft"].value(s), vm["$faultRight"].value(s)
                    outputs.append((answer, vm["visits"].value(s), vm["memory"].read(s)))
                ensure(outputs[0] == outputs[1] == outputs[2],
                       (name, n, [(a, v) for a, v, _ in outputs]))
                calls += 1
        ensure(traps == {"add", "sub", "mul", "V3001"}, traps)
        print("Checked range proofs", calls, "calls per profile, including live operands and memory")
    finally:
        checked(c, 0)


def checked_rows(c):
    """Overflow at every lane, including in a discarded value and in the tail."""
    program = """buffer a: int[65]
buffer b: int[65]
buffer out: int[65]
state visits = 0
pub fn pairSum() -> int {
    for i in 0..65 { out[i] = a[i] + b[i] }
    return out[64]
}
pub fn prefixSum() -> int {
    var carry = 0
    for i in 0..65 {
        carry += a[i] & 7
        out[i] = carry + b[i]
    }
    return carry
}
pub fn opposite() -> int {
    for i in 0..65 {
        let first = a[i] + 1
        let second = b[i] - 1
        out[i] = first - second
    }
    return out[64]
}
pub fn bigDiff() -> int {
    var best = 0
    for i in 0..65 {
        let d = a[i] - b[i]
        best = max(best, d + 2)
    }
    return best
}
pub fn maskedArm() -> int {
    for i in 0..65 { out[i] = i == 7 ? 11 : a[i] + b[i] }
    return out[7]
}
pub fn discarded() -> int {
    for i in 0..64 { let hidden = a[i] + 1 out[i + 1] = b[i] }
    return 1
}
pub fn twoWrites() -> int {
    var count = 0
    for i in 0..65 {
        if i == 4 { count = 2147483647 }
        count += 1
    }
    return count
}
pub fn pairWrite() -> int {
    var count = 0
    var other = 1
    for i in 0..65 {
        if i == 4 { other, count = 1, 2147483647 }
        count += 1
    }
    return count
}
pub fn lastStep() -> int {
    var count = 2147483583
    for i in 0..65 { count += 1 }
    return count
}
pub fn tooMany() -> int {
    var count = 2147483420
    for i in 0..64 {
        for j in i + 1..64 {
            if a[j] >= 0 { count += 1 }
        }
    }
    return count
}
pub fn bounded() -> int {
    var count = -2147479552
    for i in 0..64 {
        for j in i + 1..64 {
            if a[j] >= 0 { count -= 1 }
        }
    }
    return count
}
"""
    s = c.store
    checked(c, 1)
    try:
        profiles = [(c.instance(c.build(program, level, target=3)),
                     json.loads(c.build(program, level, target=4))) for level in range(3)]
        plans = {(x['fn'], x['kind']) for x in profiles[2][1]['optimizations']}
        for name in ('pairSum', 'prefixSum', 'opposite', 'maskedArm'):
            ensure((name, "i32x4-rows") in plans, (name, "expected checked vector map", plans))
        ensure(("bigDiff", "i32x4-reduction") in plans, plans)
        ensure(("discarded", "i32x4-rows") not in plans, plans)
        tries = faults = 0
        for name in ('pairSum', 'prefixSum', 'opposite', 'bigDiff', 'maskedArm',
                     'discarded', 'twoWrites', 'pairWrite', 'lastStep', 'tooMany', 'bounded'):
            for lane in range(-1, 65 if name in ('pairSum', 'prefixSum', 'opposite',
                                                 'bigDiff', 'maskedArm', 'discarded') else 0):
                a, b = [1] * 65, [2] * 65
                if lane >= 0:
                    if name == 'prefixSum':
                        b[lane] = HIGH
                    elif name == 'opposite':
                        b[lane] = LOW
                        if lane < 64:
                            a[lane+1] = HIGH
                    elif name == 'bigDiff':
                        a[lane], b[lane] = LOW, 1
                    else:
                        a[lane] = HIGH
                data = struct.pack("<65i12x65i12x65i", *a, *b, *([-77]*65))
                outputs = []
                for vm, meta in profiles:
                    vm['memory'].write(s, data)
                    vm['$integerFault'].set_value(s, 0)
                    try:
                        result = vm[name](s)
                    except wasm.Trap as err:
                        ensure(err.trap_code == wasm.TrapCode.UNREACHABLE, err)
                        site = vm['$integerFault'].value(s)
                        ensure(0 < site <= len(meta['integerFaults']), (name, lane, site))
                        # Each profile numbers its own table after removing proved checks.
                        info = dict(meta['integerFaults'][site-1])
                        ensure(info.pop('site') == site, (name, lane, site))
                        result = (info, vm['$faultLeft'].value(s), vm['$faultRight'].value(s))
                    outputs.append((result, vm['memory'].read(s)))
                ensure(outputs[0] == outputs[1] == outputs[2],
                       (name, lane, [answer for answer, _ in outputs]))
                expected_fault = (name in ('twoWrites', 'pairWrite', 'lastStep', 'tooMany') or
                                  lane >= 0 and not (name == 'maskedArm' and lane == 7 or
                                                     name == 'discarded' and lane == 64))
                ensure(isinstance(outputs[0][0], tuple) == expected_fault, (name, lane, outputs[0][0]))
                if expected_fault and name in ('pairSum', 'prefixSum', 'opposite'):
                    before = list(range(3, 3 + lane)) if name == 'prefixSum' else [
                        3 if name == 'pairSum' else 1] * lane
                    ensure(outputs[0][1][544:804] == struct.pack(
                        "<65i", *(before + [-77] * (65 - lane))), (name, lane, "partial store"))
                tries += 1
                faults += int(expected_fault)
        print("Checked maps", tries, "calls per profile,", faults, "faults")
    finally:
        checked(c, 0)


def checked_columns(c):
    """Compare every output including a partial row with an exact oracle."""
    s = c.store
    checked(c, 1)
    calls = 0
    for ty, code, label in (("real", "f", "f32x4-columns"), ("double", "d", "f64x2-columns")):
        for width in (4, 5, 7, 8, 11, 16, 17, 32, 67):
            rows, depth = 5, 7
            program = f"""buffer x: {ty}[{rows*depth}]
buffer y: {ty}[{width*depth}]
buffer z: {ty}[{rows*width}]
pub fn product() {{
    for i in 0..{rows} {{
        for j in 0..{width} {{
            var sum:{ty} = 1.0
            for k in 0..{depth} {{
                sum += x[{depth}*i+k] * y[k*{width}+j]
            }}
            z[i*{width}+j] = sum
        }}
    }}
}}
pub fn badColumn() {{
    for j in 0..{width} {{
        var sum:{ty} = 0.0
        for k in 0..{depth} {{
            sum += x[k]*y[k*{width+1}+j]
        }}
        z[j] = sum
    }}
}}
"""
            meta = json.loads(c.build(program, 2, target=4))
            ensure({a['fn'] for a in meta["optimizations"] if a["kind"] == label} == {"product"},
                   (ty, width, meta["optimizations"]))
            hosts = [c.instance(c.build(program, level)) for level in range(3)]
            at = {entry['name']:entry['offset'] for entry in meta["arrays"]}
            pack = lambda a: struct.pack("<" + str(len(a)) + code, *a)
            x = [(i % 11 - 5)/16 for i in range(rows*depth)]
            y = [(i % 17 - 8)/32 for i in range(width*depth)]
            want = pack([1 + sum(x[i*depth+k]*y[k*width+j] for k in range(depth))
                         for i in range(rows) for j in range(width)])
            for vm in hosts:
                memory = vm["memory"]
                memory.write(s, pack(x), at["x"])
                memory.write(s, pack(y), at["y"])
                vm["product"](s)
                ensure(memory.read(s, at["z"], at["z"]+len(want)) == want, (ty, width))
                try:
                    vm["badColumn"](s)
                except wasm.Trap as err:
                    ensure(err.trap_code == wasm.TrapCode.UNREACHABLE, err)
                else:
                    raise AssertionError("Bad matrix stride was accepted")
            images = [vm["memory"].read(s) for vm in hosts]
            ensure(images[0] == images[1] == images[2], (ty, width, "partial matrix"))
            calls += 2
    checked(c, 0)
    print("Checked matrix calls per profile", calls)


def checked_filters(c):
    program = """buffer a: int[65]
buffer b: int[65]
buffer out: int[65]
pub fn gap(start: int) -> int {
    for i in 0..65 { out[i] = abs(a[i] - b[i]) }
    return out[start]
}
pub fn wrappedGap(start: int) -> int {
    for i in 0..65 { out[i] = abs(a[i] -% b[i]) }
    return out[start]
}
pub fn negative(start: int) -> int {
    for i in 0..65 { out[i] = -a[i] }
    return out[start]
}
pub fn up(start: int) -> int {
    for i in 0..65 { out[i] = a[i] + 100 + (b[i] & 127) }
    return out[start]
}
pub fn down(start: int) -> int {
    for i in 0..65 { out[i] = a[i] - 100 - (b[i] & 127) }
    return out[start]
}
pub fn filtered(start: int) -> int {
    var count = 0
    for i in (start & 127)..65 {
        if a[i] >= 0 && abs(a[i] - b[i]) <= 10 {
            count += 1
        }
    }
    return count
}
pub fn neighbourhood(start: int) -> int {
    for i in 0..63 {
        let p = i + 1
        let lo = min(a[p-1], min(a[p], a[p+1]))
        let hi = max(a[p+1], max(a[p], a[p-1]))
        out[p] = hi - lo
    }
    return out[start]
}
"""
    checked(c, 1)
    s = c.store
    profiles = [(c.instance(c.build(program, level, target=3)),
                 json.loads(c.build(program, level, target=4))) for level in range(3)]
    choices = {(row["fn"],row["kind"]) for row in profiles[-1][1]["optimizations"]}
    cases = ("gap", "wrappedGap", "negative", "up", "down", "filtered", "neighbourhood")
    for name in cases:
        flag = "i32x4-reduction" if name == "filtered" else "i32x4-rows"
        ensure((name, flag) in choices, (name, choices))
    totals = faults = 0
    extremes = [(LOW,0),(HIGH,-1),(LOW,1),(-1,HIGH),(0,LOW),
                (HIGH-100,0),(LOW+100,0),(HIGH-105,6),(LOW+105,6),(11,1),(8,3)]
    for k in [0,1,2,3,4,7,8,12,17,31,32,47,60,61,62,63,64]:
        for x, y in extremes:
            a, b = [4]*65, [1]*65
            a[k], b[k] = x, y
            data = struct.pack("<65i12x65i12x65i", *a, *b, *([-13]*65))
            diff = x-y
            overflow = not LOW <= diff <= HIGH
            for name in cases:
                starts = [0, 3, k, k+1, 65, 127] if name == "filtered" else [k]
                for start in starts:
                    calls = []
                    for vm, meta in profiles:
                        vm["memory"].write(s, data)
                        vm["$integerFault"].set_value(s, 0)
                        try:
                            result = vm[name](s, start)
                            error = None
                        except wasm.Trap as exc:
                            ensure(exc.trap_code == wasm.TrapCode.UNREACHABLE, exc)
                            number = vm["$integerFault"].value(s)
                            ensure(number > 0, (name, k, "unexpected trap"))
                            info = meta["integerFaults"][number-1]
                            error = info["operation"]
                            result = (info["line"], info["column"], vm["$faultLeft"].value(s),
                                      vm["$faultRight"].value(s))
                        calls.append((error, result, vm["memory"].read(s, 0, len(data))))
                    case = name, start, k, x, y
                    ensure(calls[0] == calls[1] == calls[2], (case, [v[:2] for v in calls]))
                    err = None
                    if name == "gap" or name == "filtered" and start <= k and x >= 0:
                        err = "sub" if overflow else "abs" if diff == LOW else None
                    elif name == "wrappedGap" and wrapped(diff) == LOW:
                        err = "abs"
                    elif name == "negative" and x == LOW:
                        err = "negate"
                    elif name == "up" and x + 100 + (y & 127) > HIGH:
                        err = "add"
                    elif name == "down" and x - 100 - (y & 127) < LOW:
                        err = "sub"
                    elif name == "neighbourhood" and abs(x-4) > HIGH:
                        err = "sub"
                    ensure(calls[0][0] == err, (case, calls[0][0], err))
                    if name == "filtered" and err is None:
                        expected = sum(p >= 0 and abs(p-q) <= 10 for p,q in zip(a[start:], b[start:]))
                        ensure(calls[0][1] == expected, (case, expected, calls[0][1]))
                    totals += 1
                    faults += int(err is not None)
    checked(c, 0)
    print("Checked differences and filters", totals, "calls per profile,", faults, "faults")


def ordinary_builds(c):
    """Without the option, +% is + and nothing else changes."""
    tests = (ROOT / "tests/wrapping.vey").read_text()
    programs = [PROGRAM, tests[:tests.index("test \"constants")],
                "pub fn main(n:int)->int{var s=0 for i in 0..n{s+%=i*%i}return s}"]
    for text in programs:
        for level in (0, 1, 2):
            for target in (0, 2, 6):
                marked = c.build(text, level, target=target)
                checked(c, 1)
                other = c.build(text, level, target=target)
                checked(c, 0)
                again = c.build(text.replace("%=", "=").replace("*%", "*").replace("+%", "+")
                                .replace("-%", "-"), level, target=target)
                ensure(marked == again, (target, text[:40]))
                if target == 0 and level == 0:
                    # A program that only wraps needs no checks at all.
                    ensure((marked == other) == ("i*%i" in text), text[:40])


def constants(c, driver, folder):
    programs = [
        ("const N = 65536 * 65536", 1, 17), ("const N = -(-2147483648)", 1, 11),
        ("const N = int(3000000000.0)", 1, 11), ("buffer b: int[2147483647 + 2]", 1, 26),
        ("state s = 1\nconst A = 2147483647\nconst B = A + 1", 3, 13),
    ]
    for text, line, column in programs:
        path = folder / "constant.vey"
        path.write_text(text + "\npub fn main() -> int = 1\n")
        result = subprocess.run([driver, "check", path, "--checked", "--json"], capture_output=True)
        issue = json.loads(result.stdout)["diagnostics"][0]
        ensure(result.returncode == 1 and (issue["line"], issue["column"]) == (line, column) and
               "does not fit in int" in issue["message"], (text, issue))
    subprocess.run([driver, "check", ROOT / "tests/wrapping.vey", "--checked"], check=True)
    # Generated helpers keep their own arithmetic. A stream mixes by overflow.
    text = """rng dice = 7
list spots: int[8]
big coins[30] = 5n
pub fn main() -> int {
    repeat 5 { spots.push(dice.int(0, 1000000)) }
    coins *= 123456789012345678n
    return spots[4]
}"""
    (folder / "helpers.vey").write_text(text)
    out = [subprocess.run([driver, "run", folder / "helpers.vey", *extra], capture_output=True,
                          text=True, check=True).stdout for extra in ([], ["--checked"])]
    ensure(out[0] == out[1], out)


def c_value(value):
    return "NAN" if value != value else "INFINITY" if value == float("inf") else \
        f"{value!r}" if isinstance(value, float) else f"(int32_t){value}LL"


def native(driver, folder):
    cc = os.environ.get("CC", "cc")
    source = folder / "numbers.vey"
    source.write_text(PROGRAM)
    subprocess.run([driver, "build", source, "--lib", "--checked", "-o", folder / "numbers.a"],
                   check=True, capture_output=True)
    lines = []
    for name, args, want in CASES:
        want = expected(name, args, want)
        lines.append(f"e = vy_call_{name}(s, {', '.join(map(c_value, args))}, &n);")
        lines.append(f"CHECK(e == 10 && vy_error_line(s) == {want[1]} && vy_error_column(s) == {want[2]});"
                     if isinstance(want, tuple) else f"CHECK(!e && n == {c_value(want)});")
    (folder / "main.c").write_text("""#include "numbers.h"
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#define CHECK(v) do { if (!(v)) { printf("%s, got %d %d\\n", #v, e, (int)n); return 1; } } while (0)
int main(void) {
    vy_state *s = vy_new();
    int32_t n = 0;
    int e = 0;
    CHECK(s);
    """ + "\n    ".join(lines) + "\n    vy_free(s);\n    return 0;\n}\n")
    for level in ("-O0", "-O2"):
        subprocess.run([cc, level, "-std=c11", "main.c", "numbers.a", "-lm", "-o", "numbers"],
                       check=True, cwd=folder)
        subprocess.run([folder / "numbers"], check=True)
    fault = "V3009 at line 3, column 40: integer result out of range"
    run = subprocess.run([driver, "run", source, "plus", str(HIGH), "1", "--checked"],
                         capture_output=True, text=True)
    ensure(run.returncode == 1 and "V3009 at numbers.vey:3:40: integer result out of range" in run.stderr, run)
    # A C module keeps its existing report. The atomic form returns status 10.
    subprocess.run([driver, "build", source, "--module-c", "--checked", "-o", folder / "module.c"], check=True)
    (folder / "use.c").write_text("#include <stdint.h>\nint32_t vx_plus(int32_t, int32_t);\n"
                                  "int main(void) { return vx_plus(INT32_MAX, 1) != 0; }\n")
    subprocess.run([cc, "-std=c11", "use.c", "module.c", "-lm", "-o", "use"], check=True, cwd=folder)
    run = subprocess.run([folder / "use"], capture_output=True, text=True)
    ensure(run.returncode == 1 and run.stderr.strip() == fault, run)
    subprocess.run([driver, "build", source, "--module-c", "--checked", "--atomic", "--budget", "100",
                    "-o", folder / "atomic.c"], check=True)
    (folder / "guard.c").write_text("""#include <stddef.h>
#include <stdint.h>
int vy_atomic(size_t limit, int (*body)(void *), void *context);
int32_t vx_add(int32_t);
static int body(void *p) { (void)p; vx_add(5); vx_add(INT32_MAX); return 1; }
static int fine(void *p) { (void)p; return vx_add(2) == 2; }
int main(void) { return vy_atomic(4096, body, NULL) != 10 || vy_atomic(4096, fine, NULL) != 0; }
""")
    subprocess.run([cc, "-std=c11", "guard.c", "atomic.c", "-lm", "-o", "guard"], check=True, cwd=folder)
    subprocess.run([folder / "guard"], check=True)


def test_reports(driver, folder):
    path = folder / "suite.vey"
    path.write_text('fn twice(n: int) -> int = n * 2\ntest "fits" { assert twice(4) == 8 }\n'
                    'test "too large" {\n    assert twice(1) == 2\n    assert twice(2000000000) < 0\n}\n')
    default = subprocess.run([driver, "test", path], capture_output=True, text=True)
    ensure(default.returncode == 1 and "V3009 at suite.vey:1:29" in default.stdout, default)
    run = subprocess.run([driver, "test", path, "--checked"], capture_output=True, text=True)
    ensure(run.returncode == 1 and run.stdout == default.stdout, run)
    run = subprocess.run([driver, "test", path, "--checked", "--json"], capture_output=True, text=True)
    tests = json.loads(run.stdout)["tests"]
    ensure(tests[0]["ok"] and "line" in tests[1] and
           (tests[1]["code"], tests[1]["column"], tests[1]["lastAssertion"]) == (10, 29, 5), tests)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    base = parser.parse_args().build_dir.resolve()
    driver = base / "veyra"
    c = Compiler(base / "veyra.wasm")
    web(c)
    checked_ranges(c)
    checked_rows(c)
    checked_columns(c)
    checked_filters(c)
    ordinary_builds(c)
    with tempfile.TemporaryDirectory(dir=base) as temp:
        constants(c, driver, Path(temp))
        native(driver, Path(temp))
        test_reports(driver, Path(temp))
    print(f"Checked integers stop at the same operator on every target ({len(CASES)} calls).")


if __name__ == "__main__":
    main()
