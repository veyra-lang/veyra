"""Check read-only and writable call boundaries on both backends."""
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

HERE = ROOT / "tests/writable.vey"
SOURCE = HERE.read_text()

PROGRAM = """
buffer a = [1, 2, 3, 4, 5]
buffer b = [9, 8, 7, 6, 5]
state moving = 2
fn fill(dst: mut int[]) {
    for i in 0..dst.len {
        dst[i] = i
    }
}
fn transfer(out: mut int[], before: int[]) {
    for i in 0..min(before.len, out.len) {
        out[i] = before[i]
    }
}
fn pair(a: mut int[], b: mut int[]) {
    if min(a.len, b.len) > 0 {
        let old = a[0]
        a[0] = b[0]
        b[0] = old
    }
}
"""

REJECT = [
    ("fn f(x: int[]) { fill(x) }", 8008, "read-only"),
    ("fn f(x: int[]) { fill(x[1..x.len]) }", 8008, "read-only"),
    ("fn f(x: int[]) { x[0] += 1 }", 8008, "read-only"),
    ("fn f(x: mut int[]) { x.len = 1 }", 8008, "length"),
    ("fn f(x: mut int[]) { x = a }", 8008, "replace"),
    ("fn f(x: mut int[]) -> int = x", 8007, "buffer"),
    ("fn f(x: mut int) {}", 8007, "buffer"),
    ("pub fn f(x: mut int[]) {}", 8007, "private"),
    ("fn f(x: mut bool[]) { fill(x) }", 8007, "int"),
    ("fn f(){transfer(a, a)}", 8007, "separate"),
    ("fn f(){transfer(a[0..3], a[2..5])}", 8007, "separate"),
    ("fn f(){transfer(a[2..5], a[0..3])}", 8007, "separate"),
    ("fn f(){pair(a, a)}", 8007, "separate"),
    ("fn f(){pair(a[1..4], a[3..5])}", 8007, "separate"),
    ("fn f(x: mut int[]) { transfer(x, a) }", 8007, "separate"),
    ("fn f(x: int[]) { transfer(a, x) }", 8007, "separate"),
    ("fn f(l: int, r: int) { transfer(a[0..l], a[r..5]) }", 8007, "separate"),
    ("fn f(){transfer(a[0..moving], a[moving..5])}", 8007, "separate"),
    ("fn f(){var cut=2 transfer(a[0..cut], a[cut..5])}", 8007, "separate"),
]

ACCEPT = """
fn indexed(x: mut int[], k: int) {
    transfer(out: x[0..k], before: x[k..x.len])
}
fn local(input: int[]) -> int {
    buffer target = [0; 5]
    transfer(target, input)
    return target[0]
}
pub fn main() -> int {
    transfer(b, a)
    pair(b[0..2], b[2..5])
    let cut = 2
    transfer(a[cut..5], a[0..cut])
    transfer(a[3..3], a)
    indexed(b, 3)
    return local(a)
}
"""


def aliases(c, driver, folder):
    for program, status, message in REJECT:
        source = PROGRAM + program
        path = folder / "issue.vey"
        path.write_text(source)
        check = subprocess.run([driver, "check", path, "--json"], capture_output=True, timeout=30)
        ensure(check.returncode == 1, (program, check))
        issue = json.loads(check.stdout)["diagnostics"][0]
        ensure(issue["code"] == f"V{status}" and message in issue["message"].lower(), issue)
        try:
            c.build(source, 2)
        except ValueError as exc:
            ensure(exc.args[0] == status, (program, exc))
        else:
            raise AssertionError(("Accepted overlapping or invalid write", program))
    for level in range(3):
        vm = c.instance(c.build(PROGRAM + ACCEPT, level))
        ensure(vm["main"](c.store) == 1, "An accepted split changed the first input")


def profiles(c):
    s = c.store
    for level in range(3):
        for budget in (0, 100000):
            module = c.build(SOURCE, level, budget)
            vm = c.instance(module)
            ensure(vm["main"](s) == 200 and vm["main"](s) == 400, "Lifetime of a local array")
            ensure(vm["bytes"](s, 257) == 130816, "Packed writes")
            vm = c.instance(module)
            ensure(vm["edit"](s, 0, 5) == 12 and vm["order"].value(s) == 12, "Compound load")
            before = vm["memory"].read(s)
            for name, args in [
                ("roundTrip", (-1,)), ("roundTrip", (7,)), ("roundTrip", (2147483647,)),
                ("edit", (6, 4)), ("edit", (-1, 4)), ("edit", (-2147483648, 4)),
                ("ratio", (3, 0)), ("ratio", (0, 0)),
            ]:
                try:
                    vm[name](s, *args)
                except wasm.Trap as exc:
                    expected = wasm.TrapCode.INTEGER_DIVISION_BY_ZERO if args == (0, 0) else wasm.TrapCode.UNREACHABLE
                    ensure(exc.trap_code == expected, (name, args, str(exc)))
                else:
                    raise AssertionError(("Missing write failure", name, args))
                ensure(vm["memory"].read(s) == before, ("Write happened before a trap", name, args))
                if name == "edit":
                    ensure(vm["order"].value(s) == 1, "Evaluated the RHS of an invalid destination")
            ensure(vm["ratio"](s, 0, 2) == 5, "Post-trap use")
            for cut in range(7):
                state = c.instance(module)
                state["roundTrip"](s, cut)
                raw = state["memory"].read(s, 0, 24)
                values = [7, 11, 13, 17, 19, 23]
                for i in range(min(cut, 6 - cut)):
                    values[i], values[cut+i] = values[cut+i], values[i]
                ensure(raw == struct.pack("<6i", *values), (level, budget, cut, values))
    traced = trace_build(c, [("writable.vey", SOURCE)], 2)
    _, _, _, faults = evaluate(c, traced, "edit", [6, 3])
    ensure(len(faults) == 1 and faults[0][0]["buffer"] == "dst" and faults[0][2:] == (6, 6), faults)
    c.vm["tracing"](s, 0)


HOST = """
#include "write.h"
#define CHECK(v) do {if(!(v)) return __LINE__;} while(0)
int main(void) {
    edit_state *s=edit_new();
    CHECK(s);
    int32_t n=0;
    int32_t *order=edit_global(s, "order");
    CHECK(order && !edit_call_main(s,&n) && n==200);
    CHECK(!edit_call_bytes(s,257,&n) && n==130816);
    CHECK(!edit_call_edit(s,0,5,&n) && n==12 && *order==12);
    CHECK(edit_call_edit(s,6,9,&n)==1 && *order==1);
    CHECK(edit_call_roundTrip(s,-1,&n)==1);
    CHECK(edit_call_roundTrip(s,7,&n)==1);
    CHECK(edit_call_ratio(s,3,0,&n)==1);
    CHECK(edit_call_ratio(s,0,0,&n)==2);
    CHECK(!edit_call_ratio(s,0,2,&n) && n==5);
    edit_free(s);
    return 0;
}
"""


def native(c, driver, folder):
    cc = os.environ.get("CC", "cc")
    compiler = [cc, "cc"] if Path(cc).stem.lower() == "zig" else [cc]
    host = folder / ("checked.exe" if os.name == "nt" else "checked")
    flags = ["--cc", cc] if os.name == "nt" else []
    (folder/"driver.c").write_text(HOST)
    for mode in ([], ["--debug"], ["--budget", "10000"]):
        subprocess.run([driver, "build", HERE, "--lib", "--prefix", "edit", *flags,
                        *mode, "-o", folder/"write.a"], check=True, capture_output=True)
        subprocess.run([*compiler, "-std=c11", "driver.c", "write.a", "-lm", "-o", host],
                       check=True, cwd=folder)
        subprocess.run([host], check=True, cwd=folder)
    for mode in ([], ["--scalar"]):
        path = folder/"suite.wasm"
        subprocess.run([driver, "test", HERE, "--wasm", *mode, "-o", path], check=True)
        code = path.read_bytes()
        manifest = json.loads(code.rsplit(b"\x05veyra", 1)[-1])
        ensure(len(manifest["tests"]) == 4, "Missing write suite")
        for case in manifest["tests"]:
            c.instance(code)[case["name"]](c.store)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    base = parser.parse_args().build_dir.resolve()
    c = Compiler(base / "veyra.wasm")
    with tempfile.TemporaryDirectory(dir=base) as temp:
        driver = base / "veyra"
        aliases(c, driver, Path(temp))
        profiles(c)
        native(c, driver, Path(temp))
    print("Writable windows passed disjointness, live alias, packed write and bounds checks.")


if __name__ == "__main__":
    main()
