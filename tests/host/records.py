"""Check zero-cost record layouts in the Wasm and native compilers.

    make verify
    python3 -B tests/host/records.py --build-dir build
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

from optimizer import Compiler, ROOT, ensure
from debug import build as trace_build, evaluate
import struct
import wasmtime as wasm


def check_layout(c, named, inline):
    for level in (0, 1, 2):
        for target in (0, 2, 4, 5):
            expected = c.build(inline, level, target=target)
            actual = c.build(named, level, target=target)
            ensure(expected == actual, ("Changed output", level, target))
    return json.loads(c.build(named, 2, target=4))


def kernels(c):
    named = (ROOT / "examples/particles.vey").read_text()
    row, body = named.split("}", 1)
    fields = row[row.index("{"):] + "}"
    inline = body.replace("sparks: Particle[4096]", "sparks[4096] " + fields)
    inline = inline.replace("embers: Particle[64]", "embers[64] " + fields)
    data = check_layout(c, named, inline)
    ensure(len(data["compute"]) == 1, data["compute"])
    ensure([r["name"] for r in data["arrays"]] ==
           [f"{s}.{v}" for s in ("sparks", "embers") for v in ("x", "y", "vx", "vy")], data)
    ensure(data["footprint"]["payload"] == (4096 + 64) * 16, data["footprint"])
    vm = c.instance(c.build(named, 2))
    ensure(vm["main"](c.store) == 12, "Drift changed")
    path = (ROOT / "examples/current.vey").read_text()
    typed = path.replace("field dotPath[STEPS] { x: real, y: real }",
                         "struct Point { x: real, y: real }\nfield dotPath: Point[STEPS]")
    views = check_layout(c, typed, path)
    ensure(len(views["views"]) == 2, views["views"])


def diagnostics(c, driver, folder):
    programs = [
        ("struct Empty {}", 8004, "at least one"),
        ("struct Point{x:int,x:int}", 8005, "Duplicate member x"),
        ("struct Tag{index:int}", 8005, ".index"),
        ("struct Vec{kind:byte}", 8007, "byte buffer"),
        ("struct f32{x:int}", 8005, "storage type"),
        ("field a: Missing[2]", 8006, "Declare struct Missing"),
        ("const N=3 field a:N[3]", 8007, "struct type"),
        ("struct P{x:int} field p:P[0]", 8012, "positive constant"),
        ("struct P{x:int} field p:P[..]", 8012, "positive constant"),
        ("struct P{x:int} field p:P[3] pub fn main()->int=p[0].y", 8006, "P has no member y"),
        ("struct P{x:int} field p:P[3] pub fn main()->int=p[3].x", 8012, "index"),
    ]
    text = "struct Box { x: int } pub fn main() -> int = 1"
    plain = "pub fn main() -> int = 1"
    expected = c.build(plain, 2)
    records = "struct P{x:int,y:int} struct Q{x:int,y:int} field a:P[2] "
    for body, status, detail in [
        ("let p=P(1,2)", 8009, "Name each"),
        ("let p=P(x:1)", 8009, "Missing a value for member y"),
        ("let p=P(x:1,x:2)", 8009, "twice"),
        ("let p=P(x:1,z:2)", 8006, "P has no member z"),
        ("let p=a[0] p.x=5", 8008, "change"),
        ("let p=a[0] p=a[1]", 8008, "mutable"),
        ("let p=a[0] let x=p.z", 8006, "P has no member z"),
        ("let p:P=1", 8007, "type P"),
        ("a[0]=Q(x:1,y:2)", 8007, "type P"),
        ("a[0]+=a[1]", 8008, "using ="),
        ("let p=P(x:false,y:1)", 8007, "int"),
        ("let p=a[-1]", 8012, "index"),
    ]:
        programs.append((records + "fn run(){" + body + "}", status, detail))
    programs.append((records+"pub fn leak()->int=a[0]", 8007, "whole record"))
    helper = records + "fn id(p:P)->P=p "
    programs += [
        ("enum K{A,B} struct Line{k:K} pub fn get(p:Line)->int=0", 8007, "public struct"),
        ("enum K{A,B} struct Line{k:K} pub fn get()->Line=Line(k:K.A)", 8007, "public struct"),
        (records + "fn get(p:mut P){}", 8007, "return the changed copy"),
        (records + "fn get(p:P[])->int=1", 8007, "row index"),
        (records + "fn get(p:P=1)->int=1", 8009, "no default"),
        ("fn get(p:P)->int=p.x struct P{x:int}", 8007, "Declare P before"),
        (records + "state p:P=1", 8007, "type P"),
        (helper + "fn run()->int=id(P(x:1,y:2))", 8007, "whole record"),
        (helper + "fn run()->int=id(Q(x:1,y:2)).x", 8007, "type P"),
        (helper + "fn run()->int=id(3).x", 8007, "type P"),
        (helper + "fn run()->int=id(a[0]).z", 8006, "P has no member z"),
        (helper + "fn run()->P=id(a[0]).x", 8007, "type P"),
        (helper + "fn run()->P{}", 8010, "every path"),
        (helper + "fn run()->P{return 1}", 8007, "type P"),
        (helper + "fn run()->bool=a[0]==Q(x:1,y:2)", 8007, "type P"),
        (helper + "fn run()->bool=a[0]<a[1]", 8007, "whole record"),
        (helper + "fn run(){id(a[0]).x=3}", 8008, "mutable"),
        (helper + "fn run(p:P){p=a[0]}", 8008, "mutable"),
        (helper + "fn run()->P=id()", 8009, "parameter p"),
    ]
    for program, status, message in programs:
        src = folder / "issue.vey"
        src.write_text(program)
        result = subprocess.run([driver, "check", src, "--json"], capture_output=True, timeout=30)
        ensure(result.returncode == 1, (program, result))
        issue = json.loads(result.stdout)["diagnostics"][0]
        ensure(issue["code"] == f"V{status}" and message.lower() in issue["message"].lower(), issue)
        try:
            c.build(program, 2)
        except ValueError as exc:
            ensure(exc.args[0] == status, (program, status, exc))
        else:
            raise AssertionError(program)
        ensure(c.build(text, 2) == expected, "A declaration allocated storage or survived reuse")


def multicode(c, driver, folder):
    schema = folder / "dimensions.vey"
    main = folder / "demo.vey"
    result = folder / "demo.wasm"
    schema.write_text("struct Point { x: real, y: real }\n")
    main.write_text("""field a: Point[9]
field b: Point[2]
pub fn main() -> real {
    a[2].x = 31.0
    b[1].y = a[2].x * 0.5
    return b[1].y
}
""")
    subprocess.run([driver, "build", main, "--with", schema, "--strip", "-o", result], check=True)
    instance = c.instance(result.read_bytes())
    ensure(instance["main"](c.store) == 15.5, "Cross-file field read")
    focus = subprocess.run([driver, "focus", main, "main", "--with", schema],
                           capture_output=True, check=True).stdout
    ensure(b"struct Point" in focus and b"field b: Point" in focus, "Focus omitted the shape")


def scalar_copies(c, driver, folder):
    fixture = ROOT / "tests/local-records.vey"
    source = fixture.read_text()
    s = c.store
    for level in (0, 1, 2):
        module = c.build(source, level)
        meta = json.loads(c.build(source, level, target=4))
        footprint = meta["footprint"]
        ensure(footprint["payload"] == 400 and not footprint.get("scratch"), footprint)
        offsets = {item["name"]: item["offset"] for item in meta["arrays"]}
        vm = c.instance(module)
        ensure(vm["main"](s) == 17 and vm["order"].value(s) == 132451, level)
        ensure(vm["sample"](s, 1) == 28, level)
        mem = vm["memory"]
        snapshot = mem.read(s)
        for args, code, effects in [
            ((17, 0), wasm.TrapCode.UNREACHABLE, 0),
            ((-1, 1), wasm.TrapCode.UNREACHABLE, 0),
            ((1, 0), wasm.TrapCode.INTEGER_DIVISION_BY_ZERO, 9),
        ]:
            try:
                vm["trapValue"](s, *args)
            except wasm.Trap as exc:
                ensure(exc.trap_code == code, (args, exc))
            else:
                raise AssertionError(("Missing trap", args))
            ensure(mem.read(s) == snapshot, ("Partially overwritten row", args))
            ensure(vm["order"].value(s) == effects, ("Unexpected side effects", args))
        # Noncanonical host booleans normalize at the read. Signed zeros keep their bits.
        hot = offsets["flyers.hot"]
        radius = offsets["flyers.radius"]
        mem.write(s, struct.pack("<i", -5), hot)
        mem.write(s, struct.pack("<I", 0x80000000), radius)
        vm["copy"](s, 0, 2)
        ensure(struct.unpack("<i", mem.read(s, hot + 8, hot + 12))[0] == 1, "Boolean")
        ensure(mem.read(s, radius + 8, radius + 12) == struct.pack("<I", 0x80000000), "Signed zero")
        ensure(vm["order"].value(s) == 20, "Row indexes ran out of order")
    for args in ([], ["--scalar"]):
        tests = folder / "values.wasm"
        subprocess.run([driver, "test", fixture, "--wasm", *args, "-o", tests], check=True)
        code = tests.read_bytes()
        manifest = json.loads(code.rsplit(b"\x05veyra", 1)[-1])
        ensure(len(manifest["tests"]) == 4, "Missing local tests")
        for case in manifest["tests"]:
            c.instance(code)[case["name"]](s)
    debug = trace_build(c, [("local-records.vey", source)], 2)
    result, _, frames, faults = evaluate(c, debug, "main", [])
    ensure(not faults and result == 17, faults)
    ensure(any(values.get("moved.n") == 12 and values.get("base.n") == 5
               for _, values in frames), "The debugger lost a local member")
    _, _, _, faults = evaluate(c, debug, "sample", [17])
    ensure(len(faults) == 1 and faults[0][2:] == (17, 17), faults)
    c.vm["tracing"](s, 0)


def record_calls(c, driver, folder):
    fixture = ROOT / "tests/record-calls.vey"
    source = fixture.read_text()
    s = c.store
    for level in (0, 1, 2):
        meta = json.loads(c.build(source, level, target=4))
        ensure(not meta["footprint"].get("scratch") and
               [f["name"] for f in meta["functions"]] == ["main", "overrun"], meta)
        vm = c.instance(c.build(source, level))
        ensure(vm["main"](s, 4) == 1358, level)
        for index in (-1, 17):
            try:
                vm["overrun"](s, index)
            except wasm.Trap:
                pass
            else:
                raise AssertionError(("Missing trap", index))
    for args in ([], ["--scalar"], ["--no-opt"]):
        tests = folder / "calls.wasm"
        subprocess.run([driver, "test", fixture, "--wasm", *args, "-o", tests], check=True)
        code = tests.read_bytes()
        for case in json.loads(code.rsplit(b"\x05veyra", 1)[-1])["tests"]:
            c.instance(code)[case["name"]](s)
    debug = trace_build(c, [("record-calls.vey", source)], 2)
    result, _, frames, faults = evaluate(c, debug, "main", [4])
    ensure(not faults and result == 1358, faults)
    ensure(any(values.get("m.n") == 9 and values.get("left") == 1
               for _, values in frames), "The debugger lost a record parameter")
    c.vm["tracing"](s, 0)
    # A signature carries at most 1000 values. One more is refused.
    rows = "struct W { " + ", ".join(f"x{i}: int" for i in range(100)) + " } "
    fits = rows + "fn f(" + ", ".join(f"p{i}: W" for i in range(10)) + ")->int=p9.x99 " \
        "fn w(n: int)->W=W(" + ",".join(f"x{i}: n+{i}" for i in range(100)) + ") " \
        "pub fn main()->int=f(" + ",".join(f"w({i})" for i in range(10)) + ")"
    ensure(c.instance(c.build(fits, 2))["main"](s) == 108, "Wide signature")
    try:
        c.build(fits.replace(")->int=p9", ", q: int)->int=p9"), 2)
    except ValueError as exc:
        ensure(exc.args[0] == 8002, exc)
    else:
        raise AssertionError("Accepted 1001 parameters")


def native_records(driver, folder):
    fixture = ROOT / "tests/local-records.vey"
    cc = os.environ.get("CC", "cc")
    compiler = [cc, "cc"] if Path(cc).stem.lower() == "zig" else [cc]
    host = folder / ("records.exe" if os.name == "nt" else "records")
    flags = ["--cc", cc] if os.name == "nt" else []
    subprocess.run([driver, "build", fixture, "--lib", "--prefix", "trail", *flags,
                    "-o", folder/"marks.a"], check=True, capture_output=True)
    (folder/"driver.c").write_text("""
#include "marks.h"
#include <stdint.h>
#define CHECK(v) do { if(!(v)) return __LINE__; } while(0)
int main(void) {
    trail_state *s=trail_new();
    CHECK(s);
    int32_t n=0;
    CHECK(!trail_call_main(s,&n) && n==17);
    CHECK(!trail_call_sample(s,1,&n) && n==28);
    int32_t *order=trail_global(s,"order");
    CHECK(order && *order==132451);
    CHECK(trail_call_trapValue(s,17,0)==1 && *order==0);
    CHECK(trail_call_trapValue(s,1,0)==2 && *order==9);
    CHECK(!trail_call_sample(s,1,&n) && n==28);
    CHECK(!trail_call_copy(s,1,0) && *order==1);
    CHECK(!trail_call_sample(s,0,&n) && n==28);
    CHECK(trail_call_copy(s,17,0)==1 && *order==17);
    CHECK(!trail_call_sample(s,0,&n) && n==28);
    trail_free(s);
    return 0;
}
""")
    subprocess.run([*compiler, "-std=c11", "driver.c", "marks.a", "-lm", "-o", host],
                   check=True, cwd=folder)
    subprocess.run([host], check=True, cwd=folder)


def public_records(c, driver, folder):
    fixture = ROOT / "tests/host/ball.vey"
    source = fixture.read_text()
    step, main, echo, through = json.loads(c.build(source, 2, target=4))["functions"]
    ensure([p["name"] for p in step["params"]] ==
           ["b.pos.x", "b.pos.y", "b.active", "b.hp", "dx", "hits"], step)
    ensure([p["name"] for p in step["results"]] == ["pos.x", "pos.y", "active", "hp"], step)
    ensure(step["result"] == main["result"] == echo["result"] == "record", main)
    ensure("results" not in through and len(through["params"]) == 10, through)
    for level in (0, 1, 2):
        vm = c.instance(c.build(source, level))
        ensure(vm["main"](c.store, 1.0, 2.0, -77, 9) == [1.5, 2.0, 1, 8], level)
        ensure(vm["echo"](c.store, 4) == 1, level)
        ensure(vm["through"](c.store, 10, 1.0, 2.0, 0, 9, 1.0, 2.0, 1, 8, 3) == 30, level)
    flags = []
    cc = os.environ.get("CC", "cc")
    compiler = [cc, "cc"] if Path(cc).stem.lower() == "zig" else [cc]
    if os.name == "nt":
        flags = ["--cc", cc]
    for args in [[], ["--entry", "step"], ["--entry", "step", "--debug"]]:
        p = subprocess.run([driver, "run", fixture, *flags, *args, "1", "2", "4", "9"],
                           capture_output=True, check=True, text=True)
        ensure(json.loads(p.stdout) == [1.5, 2.0, True, 8], p)
    for target, output in [("--lib", "ball.a"), ("--module-c", "module.c")]:
        subprocess.run([driver, "build", fixture, target, "--checked",
                        *(flags if target == "--lib" else []), "-o", folder/output],
                       capture_output=True, check=True)
    (folder/"host.c").write_text(r"""
#include "ball.h"
#include <stdio.h>
#define CHECK(v) do { if(!(v)) return __LINE__; } while(0)
int main(void) {
    vy_state *s=vy_new();
    CHECK(s);
    float x=-3;
    double y=-2;
    int32_t flag=-1, hp=-4, v=0;
    int32_t *visits=(int32_t*)vy_global(s,"visits");
    CHECK(visits && !*visits);
    int32_t *practice=(int32_t*)vy_global(s,"Practice.visits");
    CHECK(practice && *practice==17 && practice!=visits);
    CHECK(vy_call_main(s,1,2,55,9,&x,&y,&flag,NULL)==4);
    CHECK(!*visits && x==-3 && y==-2 && flag==-1 && hp==-4);
    CHECK(vy_call_main(s,1,2,55,INT32_MIN,&x,&y,&flag,&hp)!=0);
    CHECK(*visits==1 && x==-3 && y==-2 && flag==-1 && hp==-4);
    CHECK(!vy_call_main(s,1,2,55,9,&x,&y,&flag,&hp));
    CHECK(*visits==2 && x==1.5 && y==2 && flag==1 && hp==8);
    CHECK(!vy_call_echo(s,-1,&v) && v==1);
    CHECK(!vy_call_through(s,10,1,2,0,9,1,2,1,8,3,&v) && v==30);
    puts(vy_manifest());
    vy_free(s);
    return 0;
}
""")
    (folder/"raw.c").write_text("""
#include "module.c"
int main(void) {
    return vx_main(1,2,4,9).m3!=8 || vx_echo(-1).m0!=1 ||
        vx_through(10,1,2,0,9,1,2,1,8,3)!=30;
}
""")
    exe = folder / ("host.exe" if os.name == "nt" else "host")
    subprocess.run([*compiler, "-std=c11", "raw.c", "-lm", "-o", exe], cwd=folder, check=True)
    subprocess.run([exe], cwd=folder, check=True)
    cpp = [cc, "c++"] if len(compiler) == 2 else [os.environ.get("CXX", "c++")]
    for lang, tool in [("c", compiler), ("c++", cpp)]:
        name = "host.c" if lang == "c" else "host.cpp"
        if lang != "c":
            (folder/name).write_text((folder/"host.c").read_text())
        subprocess.run([*tool, "-std=c11" if lang == "c" else "-std=c++17",
                        name, "ball.a", "-lm", "-o", exe], cwd=folder, check=True)
        report = json.loads(subprocess.check_output([exe], cwd=folder))
        ensure(report["library"]["abi"] == 2 and report["functions"][0] == step, report)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    options = parser.parse_args()
    base = options.build_dir.resolve()
    driver = base / "veyra"
    c = Compiler(base / "veyra.wasm")
    kernels(c)
    with tempfile.TemporaryDirectory(dir=base) as temp:
        diagnostics(c, driver, Path(temp))
        scalar_copies(c, driver, Path(temp))
        record_calls(c, driver, Path(temp))
        native_records(driver, Path(temp))
        public_records(c, driver, Path(temp))
        multicode(c, driver, Path(temp))
    print("Record fields preserve native and Wasm bytes, metadata, graphics and computed layouts.")


if __name__ == "__main__":
    main()
