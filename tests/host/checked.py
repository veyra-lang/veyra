"""Check that --checked stops at the operator whose int result does not fit.

    make verify
    python3 -B tests/host/checked.py --build-dir build
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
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
    ordinary_builds(c)
    with tempfile.TemporaryDirectory(dir=base) as temp:
        constants(c, driver, Path(temp))
        native(driver, Path(temp))
        test_reports(driver, Path(temp))
    print(f"Checked integers stop at the same operator on every target ({len(CASES)} calls).")


if __name__ == "__main__":
    main()
