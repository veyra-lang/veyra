"""Check enums, their diagnostics and the columns that a host can see.

    make verify
    python3 -B tests/host/enums.py --build-dir build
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

MOVE = "enum M { Idle, Walk(speed: real), Jump(power: real, held: int) } "

PHASES = """enum Phase { Ready, Run(left: int), Done(score: double, left: real) }
field phase: Phase[3]
state hits = 0

pub fn step(at: int) {
    var p = phase[at]
    match p {
        Phase.Ready => { p = Phase.Run(2) }
        Phase.Run(left) => {
            p = left == 0 ? Phase.Done(9.5f64, 0.25) : Phase.Run(left - 1)
            hits += left
        }
        else => {}
    }
    phase[at] = p
}

pub fn score(at: int) -> int = match phase[at] {
    Phase.Ready => 0,
    Phase.Run(left) => left,
    Phase.Done(score, left) => int(score) + int(left * 400.0),
}

pub fn same(a: int, b: int) -> bool = phase[a] == phase[b]

pub fn share(d: int) -> int {
    let p = Phase.Run(8)
    match p {
        Phase.Run(left) => { return left / d }
        else => { return 0 }
    }
}
"""


def diagnostics(c, driver, folder):
    value = "fn f(m: M) -> int = match m { %s }"
    block = "fn f(m: M) { match m { %s } }"
    programs = [
        (value % "M.Idle => 1", 8010, "leaves out M.Walk and M.Jump"),
        (block % "M.Walk(s) => {}", 8010, "leaves out M.Idle and M.Jump"),
        (block % "", 8010, "M.Idle, M.Walk and M.Jump"),
        (value % "M.Idle => 1, M.Idle => 2, else => 3", 8005, "M.Idle already has an arm"),
        (value % "M.Idle => 1, M.Walk => 2, M.Jump => 3, _ => 4", 8010, "Every case of M"),
        (value % "else => 1, M.Idle => 2", 8004, "else arm comes last"),
        (value % "Walk(s) => 1, else => 2", 8004, "Write M.Walk"),
        (value % "3 => 1, else => 2", 8004, "Expected a case of M"),
        (value % "M.Fly => 1, else => 2", 8006, "Choose Idle, Walk or Jump"),
        (value % "M.Jump(p) => 1, else => 2", 8009, "carries power and held"),
        (value % "M.Jump(held, power) => 1, else => 2", 8005, "declared order"),
        (value % "M.Idle(x) => 1, else => 2", 8009, "carries no payload"),
        (value % "M.Idle => 1 else => 2", 8004, "with commas"),
        (value % "M.Walk(s) => s, else => 2", 8007, "Expected int, got real"),
        (block % "M.Idle => 1, else => 2", 8004, "one block for each arm"),
        (block % "M.Walk(s) => { s = 1.0 } else => {}", 8008, "read-only"),
        (block % "M.Walk(s) => {} else => { let x = s }", 8006, ""),
        ("fn f() -> M = M", 8007, "M is an enum"),
        ("fn f() -> M = M.Walk", 8009, "Missing a value for speed"),
        ("fn f() -> M = M.Walk(dist: 1.0)", 8006, "no payload dist"),
        ("fn f() -> M = M.Jump(power: 1.0, 2)", 8009, "come before named"),
        ("fn f() -> M = M.Jump(1.0, 2, 3)", 8009, "carries power and held"),
        ("fn f() -> M = M.Idle()", 8009, "without parentheses"),
        ("fn f() -> M = 1", 8007, "type M"),
        ("fn f(m: M) -> int = m", 8007, "Use match"),
        ("fn f(m: M) -> real = m.speed", 8007, "Read speed with match"),
        ("field a: M[4] fn f() { a[1].speed = 1.0 }", 8007, "Read speed with match"),
        ("field a: M[4] fn f() { a[4] = M.Idle }", 8012, "index"),
        ("pub fn f(m: M) -> int = 1", 8007, "scalar parameters"),
        ("pub fn f() -> M = M.Idle", 8007, "returns one scalar"),
        ("state s: M = 1", 8007, "type M"),
        ("const s = M.Idle fn f() { s = M.Idle }", 8008, "mutable"),
        ("buffer s: M[4] fn f() { s[0] = 1 }", 8007, "type M"),
        ("struct P { m: M } fn f() -> P = P(m: 0)", 8007, "type M"),
        ("enum N { Idle } fn f(m: M) -> bool = m == N.Idle", 8007, "type M"),
        ("enum N { A, A }", 8005, "already declared"),
        ("enum N { }", 8004, "at least one case"),
        ("enum N { A B }", 8004, "with commas"),
        ("enum N { A(int) }", 8004, "A(value: int)"),
        ("enum N { A(x: int, x: real) }", 8005, "Duplicate member x"),
        ("enum N { A(tag: int) }", 8005, "called tag"),
        ("enum N { A(m: N) }", 8007, "unfinished type"),
        ("enum N { A(m: M) } fn f() -> N = N.A(3)", 8007, "type M"),
        ("enum N { A(m: M) } fn f(n: N) -> int = match n { .A(m) => m.held }", 8007, "match"),
        ("struct V { x: int } enum N { A(m: V) } fn f(n: N) { match n { .A(m) => { m.x = 1 } } }",
         8008, "change"),
        ("struct V { x: int } enum N { A(p: int), B(p: V), C(p_V: V) }", 8005, "Duplicate member"),
        ("enum N { A(x: int), B(x: real), C(x_real: int) }", 8005, "Duplicate member"),
        ("fn f(n: int) { match n { 1 => {} } }", 8010, "else => {}"),
        ("fn f(n:u64)->int = match n { 0..18446744073709551615 => 1 }", 8004, "default arm"),
        ("fn f(n:i64){ match n { -9223372036854775808..0 => {} 1..=9223372036854775807 => {} } }",
         8010, "else => {}"),
        ("fn f(n:u64)->int = match n { 0..9007199254740993 => 0, 9007199254740994..=18446744073709551615 => 1 }",
         8004, "default arm"),
        ("fn f(n:u64)->int = match n { 9007199254740993 => 1, 9007199254740993 => 2, _ => 3 }",
         8005, "already handles"),
        ("fn f(n:u32){ match n { 0..=2147483648 => {} 2147483648 => {} else => {} } }",
         8005, "already handles"),
        ("fn f(n:u64)->int = match n { 0..0 => 1, _ => 2 }", 8012, "empty range"),
        ("fn f(n:i64){ match n { -9223372036854775808..-9223372036854775808 => {} else => {} } }",
         8012, "empty range"),
        ("fn f(n:u64)->int = match n { 1.0 => 1, _ => 2 }", 8007, "Expected u64"),
        ("fn f(b:bool)->int? = b ? true : none", 8007, "Expected int"),
        ("fn f(n:int)->int? = match n { 0 => none, _ => 1.5 }", 8007, "Expected int"),
        ("fn f(n:int?)->int = n.item", 8007, "Unwrap"),
        ("fn f(n:int?)->int = n + 1", 8007, "Unwrap"),
        ("fn f(n:int)->int { guard let x = n else { return 1 } return x }", 8007, "needs an int?"),
        ("fn f(n: int) { match n { 1 => {} 1 => {} else => {} } }", 8005, "already handles"),
        ("fn f(n: int) -> int { match n { 1 => { return 1 } else => {} } }", 8010, "every path"),
        ("struct P { x: int } fn f(p: P) -> int = match p { else => 1 }", 8007, "member of P"),
    ]
    clean = c.build("pub fn main() -> int = 1", 2)
    for text, status, message in programs:
        text = MOVE + text
        src = folder / "issue.vey"
        src.write_text(text)
        result = subprocess.run([driver, "check", src, "--json"], capture_output=True, timeout=30)
        ensure(result.returncode == 1, (text, result))
        issue = json.loads(result.stdout)["diagnostics"][0]
        ensure(message.lower() in issue["message"].lower(), (text, issue))
        try:
            c.build(text, 2)
        except ValueError as exc:
            ensure(exc.args[0] == status, (text, status, exc))
        else:
            raise AssertionError(text)
        # The next build in the same compiler starts from an empty table.
        ensure(c.build("pub fn main() -> int = 1", 2) == clean, text)
    unused = c.build(MOVE + "pub fn main() -> int = 1", 2)
    ensure(unused == clean, "An unused enum changed the program")
    # This file has no explicit optional annotation. The guard supplies it.
    guard = "pub fn pick(i:int)->int { guard let n = i < 0 ? none : i else { return 25 } return n }"
    vm = c.instance(c.build(guard, 2))
    ensure([vm["pick"](c.store, i) for i in (-1, 0, 3)] == [25, 0, 3], guard)
    # The word is only special in front of a name and a brace.
    old = "pub fn main(enum: int = 2) -> int { let match_ = enum return match_ * enum }"
    ensure(c.instance(c.build(old, 2))["main"](c.store, 3) == 9, "enum became a keyword")


def host_columns(c):
    s = c.store
    for level in (0, 1, 2):
        meta = json.loads(c.build(PHASES, level, target=4))
        arrays = {a["name"]: a for a in meta["arrays"]}
        ensure(list(arrays) == ["phase.tag", "phase.left", "phase.score", "phase.left_real"], arrays)
        ensure(arrays["phase.tag"]["enum"] == "Phase" and
               all("enum" not in a for n, a in arrays.items() if n != "phase.tag"), arrays)
        cases = meta["enums"][0]["cases"]
        ensure([case["name"] for case in cases] == ["Ready", "Run", "Done"], cases)
        ensure(cases[2]["payload"] == [
            {"name": "score", "type": "double", "column": "score"},
            {"name": "left", "type": "real", "column": "left_real"}], cases)
        vm = c.instance(c.build(PHASES, level))
        mem = vm["memory"]
        at = {name: a["offset"] for name, a in arrays.items()}

        def read(name, form):
            return struct.unpack(form, mem.read(s, at[name], at[name] + struct.calcsize(form)))[0]
        seen = []
        for _ in range(5):
            vm["step"](s, 0)
            seen.append((read("phase.tag", "<i"), read("phase.left", "<i"), vm["score"](s, 0)))
        ensure(seen == [(1, 2, 2), (1, 1, 1), (1, 0, 0), (2, 0, 109), (2, 0, 109)], seen)
        ensure(read("phase.score", "<d") == 9.5 and vm["hits"].value(s) == 3, level)
        # A host may leave a payload of another case behind.
        ensure(vm["same"](s, 1, 2) == 1, level)
        mem.write(s, struct.pack("<i", 7), at["phase.left"] + 4)
        ensure(vm["same"](s, 1, 2) == 1 and vm["same"](s, 0, 1) == 0, level)
        for bad in (3, -1, 2147483647):
            mem.write(s, struct.pack("<i", bad), at["phase.tag"] + 8)
            before = mem.read(s)
            for name, args in (("score", (2,)), ("step", (2,)), ("same", (0, 2))):
                try:
                    vm[name](s, *args)
                except wasm.Trap as exc:
                    ensure(exc.trap_code == wasm.TrapCode.UNREACHABLE, exc)
                else:
                    raise AssertionError((name, bad))
            ensure(mem.read(s) == before, "A failed read changed memory")


def nested_columns(c, driver, folder):
    fixture = ROOT / 'tests/nested.vey'
    source = fixture.read_text()
    store = c.store
    for level in (0, 1, 2):
        meta = json.loads(c.build(source, level, target=4))
        arrays = {a['name']: a for a in meta['arrays']}
        root = 'items.event.'
        tags = {n: a['enum'] for n, a in arrays.items() if 'enum' in a}
        ensure(tags == {root+'tag': 'Event', root+'item.tag': 'Item',
                        root+'prize.item.tag': 'Item'}, tags)
        columns = meta['enums'][1]['cases'][1]['payload']
        ensure(columns[0] == {'name': 'item.tag', 'type': 'int', 'column': 'item.tag',
                              'enum': 'Item'}, columns)
        ensure([a['column'] for a in columns[1:]] ==
               ['item.amount', 'item.where.x', 'item.where.y', 'pos.x', 'pos.y'], columns)
        vm = c.instance(c.build(source, level))
        mem = vm['memory']

        def raw(key, value):
            mem.write(store, struct.pack('<i', value), arrays[root+key]['offset'])

        ensure(vm['score'](store, 0) == 14 and vm['same'](store), 'nested initial state')
        raw('prize.item.tag', -1)
        raw('item.amount', 27)
        ensure(vm['score'](store, 0) == 14 and vm['same'](store), 'inactive payload')
        raw('item.where.x', 6)
        ensure(vm['score'](store, 0) == 17 and not vm['same'](store), 'active payload')
        for tag, invalid in [(1, 'item.tag'), (2, 'item.tag'), (5, 'prize.item.tag')]:
            raw('tag', tag)
            raw(invalid, 9)
            before = mem.read(store)
            for fn, args in [('score', [0]), ('same', [])]:
                try:
                    vm[fn](store, *args)
                except wasm.Trap as e:
                    ensure(e.trap_code == wasm.TrapCode.UNREACHABLE, e)
                else:
                    raise AssertionError((invalid, tag, fn))
            ensure(mem.read(store) == before, 'A rejected nested tag changed memory')
        raw('tag', 0)
        ensure(vm['score'](store, 0) == 0, 'invalid tags under an inactive parent')
        vm['clear'](store, 0)
        for name, row in arrays.items():
            if name.startswith(root):
                at = row['offset']
                ensure(mem.read(store, at, at+4) == bytes(4), name)

    cc = os.environ.get("CC", "cc")
    subprocess.run([driver, "build", fixture, "--lib", "--checked", "-o", folder / "nested.a"],
                   check=True, capture_output=True)
    (folder / "client.c").write_text("""
#include "nested.h"
#include <stdint.h>
#define CHECK(v) do { if (!(v)) return __LINE__; } while (0)
int main(void) {
    vy_state *s = vy_new();
    CHECK(s);
    int32_t *outer = vy_buffer(s, "items.event.tag", 0);
    int32_t *child = vy_buffer(s, "items.event.item.tag", 0);
    int32_t *unused = vy_buffer(s, "items.event.prize.item.tag", 0);
    int32_t n = 0;
    CHECK(outer && child && unused);
    unused[0] = 17;
    CHECK(!vy_call_score(s, 0, &n) && n == 14);
    child[0] = -1;
    CHECK(vy_call_score(s, 0, &n) == 1 && n == 14);
    outer[0] = 0;
    CHECK(!vy_call_score(s, 0, &n) && n == 0);
    outer[0] = 5;
    CHECK(vy_call_score(s, 0, &n) == 1 && n == 0);
    CHECK(!vy_call_clear(s, 0) && !outer[0] && !child[0] && !unused[0]);
    vy_free(s);
    return 0;
}
""")
    subprocess.run([cc, "-std=c11", "client.c", "nested.a", "-lm", "-o", "client"], cwd=folder, check=True)
    subprocess.run([folder / "client"], check=True, cwd=folder)


def tracing(c):
    debug = trace_build(c, [("phases.vey", PHASES)], 2)
    result, _, frames, faults = evaluate(c, debug, "share", [2])
    ensure(result == 4 and not faults, faults)
    ensure(any(v.get("p.tag") == 1 and v.get("left") == 8 for _, v in frames), frames)
    _, _, _, faults = evaluate(c, debug, "share", [0])
    ensure(len(faults) == 1 and faults[0][0]["code"] == "V3002", faults)
    c.vm["tracing"](c.store, 0)


def tests_on_each_target(c, driver, folder):
    fixture = ROOT / "tests/enums.vey"
    for args in ([], ["--scalar"], ["--no-opt"]):
        out = folder / "enums.wasm"
        subprocess.run([driver, "test", fixture, "--wasm", *args, "-o", out], check=True)
        code = out.read_bytes()
        cases = json.loads(code.rsplit(b"\x05veyra", 1)[-1])["tests"]
        ensure(len(cases) == 9, cases)
        for case in cases:
            c.instance(code)[case["name"]](c.store)


def native(driver, folder):
    cc = os.environ.get("CC", "cc")
    (folder / "phases.vey").write_text(PHASES)
    for args in ([], ["--no-opt"]):
        subprocess.run([driver, "build", folder / "phases.vey", "--lib", *args,
                        "-o", folder / "phases.a"], check=True, capture_output=True)
        (folder / "main.c").write_text("""
#include "phases.h"
#include <stdint.h>
#define CHECK(v) do { if (!(v)) return __LINE__; } while (0)
int main(void) {
    vy_state *s = vy_new();
    int32_t n = 0;
    CHECK(s);
    for (int i = 0; i < 4; i++) CHECK(!vy_call_step(s, 0));
    CHECK(!vy_call_score(s, 0, &n) && n == 109);
    int32_t *tag = vy_buffer(s, "phase.tag", 0);
    double *score = vy_buffer(s, "phase.score", 0);
    CHECK(tag && tag[0] == 2 && score[0] == 9.5 && score[1] == 0);
    tag[1] = 3;
    CHECK(vy_call_score(s, 1, &n) == 1 && n == 109);
    tag[1] = -1;
    CHECK(vy_call_step(s, 1) == 1 && tag[1] == -1);
    tag[1] = 1;
    CHECK(!vy_call_score(s, 1, &n) && n == 0);
    vy_free(s);
    return 0;
}
""")
        host = folder / "phases"
        subprocess.run([cc, "-std=c11", "main.c", "phases.a", "-lm", "-o", host], check=True, cwd=folder)
        subprocess.run([host], check=True, cwd=folder)


def agent_tools(driver, folder):
    """An editing agent sees the enum and learns about a missing case."""
    path = folder / "agent.vey"
    pad = "\n".join(f"fn pad{i}(x: int) -> int {{\n    return x * {i} + 1\n}}" for i in range(80))
    path.write_text(MOVE + "\n" + pad + """
fn reach(m: M) -> real = match m { M.Idle => 0.0, M.Walk(s) => s, M.Jump(p, _) => p }
test "reach" { assert reach(M.Walk(2.0)) == 2.0 }
""")
    focus = subprocess.run([driver, "focus", path, "reach", "--max-chars", "1200"],
                           capture_output=True, check=True, text=True).stdout
    ensure("enum M { Idle" in focus and "pad40" not in focus, focus)
    base = focus.split("Base ")[1].split()[0]
    for number, (body, accepted) in enumerate([
            ("= match m { M.Walk(s) => s, else => 0.0 }", True),
            ("= match m { M.Walk(s) => s }", False)]):
        (folder / "body.txt").write_text(body)
        out = folder / f"new{number}.vey"
        result = subprocess.run([driver, "patch", path, "reach", "--base", base, "--replacement",
                                 folder / "body.txt", "-o", out], capture_output=True, text=True)
        ensure((result.returncode == 0) == accepted == out.exists(), result)
        ensure(accepted or "leaves out M.Idle and M.Jump" in result.stderr, result)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    options = parser.parse_args()
    base = options.build_dir.resolve()
    driver = base / "veyra"
    c = Compiler(base / "veyra.wasm")
    host_columns(c)
    tracing(c)
    with tempfile.TemporaryDirectory(dir=base) as temp:
        nested_columns(c, driver, Path(temp))
        diagnostics(c, driver, Path(temp))
        tests_on_each_target(c, driver, Path(temp))
        native(driver, Path(temp))
        agent_tools(driver, Path(temp))
    print("Enums agree on every target and incomplete matches name the missing cases.")


if __name__ == "__main__":
    main()
