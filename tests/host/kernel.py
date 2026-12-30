"""Verify the standalone kernel compiler, row partitioning and C module ABI.

After make verify, run python3 -B tests/host/kernel.py --build-dir build.
Requires Python 3.10+, wasmtime and a C11 compiler. No browser, GPU or JS
implementation is involved. Device tests are separate from this check.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import struct
import subprocess
import tempfile

import wasmtime as wasm

from optimizer import Compiler, ROOT, ensure

SCENE = """
buffer label: byte[5]
mask visible[37]
state gain = 0.125
state marker = 17
state large = 1.5f64
state active = true
field a[17] { x:real, y:real, n:int }
buffer tail:real[19]
list stack: int[] limit 100000
pub fn grow(n:int)->bool=stack.reserve(n)
tensor left[13,7]
tensor right[7,5]
tensor weights[5,7]
tensor bias[5]
tensor out[13,5]
tensor reused[7,7]
tensor square[7,7]
kernel fn step(dt:real) {
    let v=gain+dt
    each p in a {
        p.x+=p.y*v
        p.y-=p.x*v
        tail[p.index]=p.x
    }
}
kernel fn product(){matmul(left,right,out)}
kernel fn layer(){affine(left,weights,bias,out)}
kernel fn alias(){matmul(reused,reused,square)}
"""


# Intentionally non-monotone, with empty ranges and a 1-row tail.
def slices(n):
    return [(n, n), (1, n // 2), (n - 1, n), (0, 0), (0, 1), (n // 2, n - 1)]


def invalid(n):
    return [(-1, 0), (1, 0), (0, n + 1), (n, n + 1), (-2147483648, 2147483647)]


def seed(column, number):
    if column["ty"] != "real":
        return bytes(column["bytes"])
    values = (((17 * (j + number)) % 23 - 11) / 8 for j in range(column["size"]))
    return struct.pack(f"<{column['size']}f", *values)


def describe(compiler, level, budget):
    manifests = [json.loads(compiler.build(SCENE, level, budget, t)) for t in (4, 5)]
    code = compiler.build(SCENE, level, budget, 3)
    ensure(json.loads(code.rsplit(b"\x05veyra", 1)[-1]) == manifests[0], "Wasm metadata drift")
    for group in ("arrays", "globals", "functions", "compute"):
        ensure(manifests[0][group] == manifests[1][group], ("C metadata drift", group))
    report = manifests[0]
    ensure(all(not f["name"].startswith("$range") for f in report["functions"]), "Private entry")
    expected = [
        ("each", 17, {"a.x": 1, "a.y": 1, "tail": 1}),
        ("matmul", 13, {"left": 7, "right": 0, "out": 5}),
        ("affine", 13, {"left": 7, "weights": 0, "bias": 0, "out": 5}),
        ("matmul", 7, {"reused": 0, "square": 7}),
    ]
    ensure(len(report["compute"]) == len(expected), "Missing kernel")
    for index, (job, (kind, rows, widths)) in enumerate(zip(report["compute"], expected)):
        plan = job["range"]
        ensure(plan["name"] == f"$range{index}", plan)
        ensure(re.fullmatch(r"vx_[a-z0-9_]+", plan["cName"]), plan)
        ensure(job["kind"] == kind and plan["axis"] == "row" and plan["rows"] == rows, plan)
        ensure({s["name"]: s["width"] for s in plan["slices"]} == widths, plan)
        for column in plan["slices"]:
            key = column["name"]
            ensure(column["read"] == (key in job["reads"]), key)
            ensure(column["write"] == (key in job["writes"]), key)
            ensure(not column["write"] or column["width"] > 0, key)
        ensure("@compute @workgroup_size(" in job["wgsl"], job["name"])
    first = report["compute"][0]
    ensure("tail" in first["reads"], "Write-only view would lose its untouched suffix")
    ensure(first["params"] == [{"global": "gain"}, {"arg": "dt"}], first["params"])
    ensure(report["compute"][2]["groups"] == [1, 2, 1], "Wrong affine dispatch")
    return code, report


def wasm_results(compiler, level, code, report):
    store = compiler.store
    whole = compiler.instance(compiler.build(SCENE, level))
    part = compiler.instance(code)
    ensure("$range0" not in whole, "Stripped binary exports a companion")
    columns = [c for c in report["arrays"] if "flex" not in c]
    for i, c in enumerate(report["arrays"]):
        if "flex" not in c:
            for vm in (whole, part):
                vm["memory"].write(store, seed(c, i), c["offset"])
    snapshots = bytearray()
    for kernel in report["compute"]:
        name = kernel["name"]
        plan = kernel["range"]
        n = plan["rows"]
        fn = part[plan["name"]]
        args = [0.25] if name == "step" else []
        original = whole["memory"].read(store)
        for lo, hi in invalid(n):
            try:
                fn(store, lo, hi, *args)
            except wasm.Trap as exc:
                ensure(exc.trap_code == wasm.TrapCode.UNREACHABLE, str(exc))
            else:
                raise AssertionError((name, lo, hi, "missing trap"))
            ensure(part["memory"].read(store) == original, "Trap after partial write")
        whole[name](store, *args)
        final = whole["memory"].read(store)
        expected = bytearray(original)
        by_name = {c["name"]: c for c in columns}
        for lo, hi in slices(n):
            fn(store, lo, hi, *args)
            for s in plan["slices"]:
                if s["write"]:
                    offset = by_name[s["name"]]["offset"]
                    stride = 4 * s["width"]
                    window = slice(offset + lo * stride, offset + hi * stride)
                    expected[window] = final[window]
            ensure(part["memory"].read(store) == expected, (level, name, lo, hi))
            for c in columns:
                offset = c["offset"]
                snapshots += expected[offset:offset + c["bytes"]]
        ensure(expected == final, ("Unexpected data beyond the sliced columns", name))
    return snapshots


def c_host(report):
    arrays = report["arrays"]
    globals_ = report["globals"]
    index = next(i for i, c in enumerate(arrays) if "flex" in c)
    trailer = "".join(f'if (fwrite(vy_column({i}), 1, {c["bytes"]}, stdout) != {c["bytes"]}) exit(7);\n'
                      for i, c in enumerate(arrays) if "flex" not in c)
    host = f"""#include "module.c"
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif
static void snapshot(void) {{
{trailer}
}}
int main(int argc, char **argv) {{
#ifdef _WIN32
    _setmode(_fileno(stdout), _O_BINARY);
#endif
    if (vy_columns() != {len(arrays)} || vy_globals() != {len(globals_)}) return 2;
    if (vy_column(-1) || vy_column({len(arrays)}) || vy_global(-1) || vy_global({len(globals_)})) return 3;
    if (vy_column({index}) || !vx_grow(8)) return 4;
    ((int32_t *)vy_column({index}))[7] = 123;
    if (!vx_grow(100000) || ((int32_t *)vy_column({index}))[7] != 123) return 5;
    if (*(float *)vy_global(0) != .125f || *(int32_t *)vy_global(1) != 17 ||
        *(double *)vy_global(2) != 1.5 || *(int32_t *)vy_global(3) != 1) return 6;
"""
    if globals_[-1]["name"] == "$fuel":
        host += f"    if (*(int32_t *)vy_global({len(globals_) - 1}) <= 0) return 8;\n"
    for i, c in enumerate(arrays):
        if c["ty"] == "real":
            host += (f'    for (int j=0; j<{c["size"]}; ++j) '
                     f'((float *)vy_column({i}))[j] = ((17*(j+{i}))%23-11)/8.f;\n')
    for i, job in enumerate(report["compute"]):
        plan = job["range"]
        fn = plan["cName"]
        args = ", .25f" if job["name"] == "step" else ""
        host += (f'    if (argc == 4 && atoi(argv[1]) == {i}) {{ '
                 f'{fn}(atoi(argv[2]), atoi(argv[3]){args}); return 9; }}\n')
        for lo, hi in slices(plan["rows"]):
            host += f"    {fn}({lo}, {hi}{args}); snapshot();\n"
    return host + "    return 0;\n}\n"


def native_results(compiler, level, budget, report, expected, options):
    with tempfile.TemporaryDirectory() as work:
        root = Path(work)
        (root / "module.c").write_bytes(compiler.build(SCENE, level, budget, 2))
        source = root / "probe.c"
        source.write_text(c_host(report), encoding="utf-8")
        exe = root / "probe.exe"
        flags = ["-O1", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"] if options.sanitize else ["-O3"]
        subprocess.run([options.cc, "-std=c11", "-ffp-contract=off", *flags,
                        str(source), "-lm", "-o", str(exe)], check=True)
        actual = subprocess.check_output([str(exe)])
        ensure(actual == expected, ("C row data", level, budget, len(actual), len(expected)))
        for i, job in enumerate(report["compute"]):
            for lo, hi in invalid(job["range"]["rows"]):
                result = subprocess.run([str(exe), str(i), str(lo), str(hi)], capture_output=True)
                ensure(result.returncode == 1 and b"Veyra trap 1" in result.stderr, (i, lo, hi, result.stderr))


PARTS = """
field sand{0}[{0}] {{ x: real, y: real, speed: real }}
buffer trail{0}: real[{1}]
kernel fn fall{0}(dt: real, drag: real) {{
    each g in sand{0} {{
        let d = g.x - lift
        g.speed = (g.speed - d * dt) * drag
        g.x += g.speed
        trail{0}[g.index] = g.y / (d * d + 0.004)
    }}
}}
kernel fn settle{0}(dt: real, top: real) {{
    each g in sand{0} {{ g.y = clamp(mix(g.y, trail{0}[g.index], dt), -top, top) + abs(g.x) }}
}}
"""
PART_ROWS = (1, 3, 4, 7, 8, 15, 33, 67, 139)
PART_VALUES = (0.0, -0.0, 1e-42, 3e38, float("inf"), -1.5, 0.375, 2.25, -7.0, 0.03125, 11.0)


def parts(compiler, options):
    """A range of any size and start equals the same rows without optimization."""
    source = "state lift = 0.375\n" + "".join(PARTS.format(n, n + 5) for n in PART_ROWS)
    reports = [json.loads(compiler.build(source, level, target=4)) for level in (0, 2)]
    arrays = reports[1]["arrays"]
    kinds = {(p["fn"], p["kind"]) for p in reports[1]["optimizations"]}
    jobs = []
    for i, job in enumerate(reports[1]["compute"]):
        n = job["range"]["rows"]
        ensure((job["range"]["name"], "proved-bounds") in kinds, ("Rows are still checked", n))
        ensure(n < 4 or (job["range"]["name"], "f32x4") in kinds, ("No lanes in a range", n))
        # Every length from every early start, then the last rows.
        jobs += [(i, lo, hi) for lo in range(min(n, 5)) for hi in range(lo, n + 1, 1 + n // 40)]
        jobs += [(i, max(0, n - k), n) for k in range(20)]
    machines = [compiler.instance(compiler.build(source, level, target=3)) for level in (0, 1, 2)]
    store = compiler.store

    def fill(column, number):
        count = len(PART_VALUES)
        return struct.pack(f"<{column['size']}f", *(PART_VALUES[(j * 3 + number) % count]
                                                    for j in range(column["size"])))

    for vm in machines:
        for i, c in enumerate(arrays):
            vm["memory"].write(store, fill(c, i), c["offset"])
    for i, lo, hi in jobs:
        for vm in machines:
            vm[f"$range{i}"](store, lo, hi, 0.25, 0.875)
        whole = [bytes(vm["memory"].read(store)) for vm in machines]
        ensure(whole[0] == whole[1] == whole[2], ("Range differs", reports[1]["compute"][i]["name"], lo, hi))
    # C may pick another operand's NaN. Every other result has the same bits.
    def numbers(data):
        return [None if v != v else struct.pack("<f", v) for v, in struct.iter_unpack("<f", data)]

    expected = numbers(b"".join(whole[0][c["offset"]:c["offset"] + c["bytes"]] for c in arrays))
    names = [job["range"]["cName"] for job in reports[1]["compute"]]
    host = ['#include "module.c"', "int main(void) {"]
    for i, c in enumerate(arrays):
        values = ",".join(v.hex() if v - v == 0 else "INFINITY" for v in PART_VALUES)
        host.append(f"{{static const float v[]={{{values}}};for(int j=0;j<{c['size']};++j)"
                    f"((float *)vy_column({i}))[j]=v[(j*3+{i})%{len(PART_VALUES)}];}}")
    host += [f"{names[i]}({lo},{hi},.25f,.875f);" for i, lo, hi in jobs]
    host += [f"if(!fwrite(vy_column({i}),{c['bytes']},1,stdout))return 2;" for i, c in enumerate(arrays)]
    with tempfile.TemporaryDirectory() as work:
        root = Path(work)
        module = compiler.build(source, 2, target=2)
        ensure(b"indexOf(v" not in module, "A row is still checked in C")
        (root / "module.c").write_bytes(module)
        (root / "parts.c").write_text("\n".join(host + ["return 0;}"]), encoding="utf-8")
        flags = ["-O1", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"] if options.sanitize else ["-O2"]
        subprocess.run([options.cc, "-std=c11", "-ffp-contract=off", *flags, str(root / "parts.c"),
                        "-lm", "-o", str(root / "parts.exe")], check=True)
        ensure(numbers(subprocess.check_output([str(root / "parts.exe")])) == expected, "Ranges differ in C")
    return len(jobs)


def diagnostics(compiler):
    prefix = "field a[16]{x:real} state q=3.0 "
    single = prefix + "kernel fn run(){each p in a{"
    huge = "\n".join(f"state u{i} = 0.125" for i in range(4097))
    huge += "\n" + single + "\n".join(f"p.x+=u{i}" for i in range(4097)) + "}}"
    invalid_sources = [
        (2501, prefix + "kernel fn f(x:int){each p in a{p.x+=1.0}}"),
        (2502, prefix + "kernel fn f(){q+=1.0}"),
        (2502, prefix + "kernel fn f(){each p in a{p.x=1.0} each p in a{p.x=2.0}}"),
        (2502, "tensor v[9] kernel fn f(){softmax(v)}"),
        (2503, single + "p.x=real(p.index)}}"),
        (2503, "rng stream=0 " + single + "p.x=stream.real()}}"),
        (2504, single + "p.x=a[0].x+1.0}}"),
        (2504, single + "p.x=a[p.index+0].x}}"),
        (2504, "buffer c:real[15] " + single + "c[p.index]=p.x}}"),
        (2505, single + "q=p.x}}"),
        (2505, single + "var x=p.x x+=1.0 p.x=x}}"),
        (2505, single + "p.x=1.0 continue}}"),
        (2505, "fn local(){} " + single + "local() p.x=0.0}}"),
        (2506, single + "p.x=0.0/0.0}}"),
        (2507, huge),
        (2508, "tensor a[524281,1] tensor b[1,1] tensor y[524281,1] kernel fn f(){matmul(a,b,y)}"),
    ]
    valid = single + "p.x+=q}}"
    normal = compiler.build(valid, 2, target=3)
    for code, source in invalid_sources:
        for target in range(6):
            expect_error(compiler, source + "\npub fn main()->int=0", target, code)
            ensure(compiler.build(valid, 2, target=3) == normal, ("Stale kernel", target, code))
    return len(invalid_sources) * 6


def expect_error(compiler, source, target, code):
    try:
        compiler.build(source, 2, target=target)
    except ValueError as exc:
        ensure(exc.args[0] == code and 0 <= exc.args[1] < len(source.encode()) + int(code == 8002), exc.args)
        return
    raise AssertionError(("Invalid kernel was accepted", code, target))


def workspace(compiler):
    # The gap must fit the largest literal copied by one direct writer.
    folder = ROOT / "compiler" / "engine"
    code = "\n".join((folder / f"{name}.vey").read_text(encoding="utf-8")
                     for name in (folder / "order").read_text().split())
    gap = int(re.search(r"const SHADER_GAP = (\d+)", code)[1])
    # The focus fingerprint starts at byte zero. Both fixed and moving
    # cursors must use a bounded literal and pass the same gap check.
    strings = re.findall(r'writeText\(\s*output\s*,\s*(?:used|0)\s*,\s*("(?:[^"\\]|\\.)*")\s*\)', code)
    ensure(len(strings) == len(re.findall(r"writeText\(\s*output\s*,", code)), "Unchecked output writer")
    ensure(max(len(json.loads(value).encode()) for value in strings) <= gap, "Increase SHADER_GAP")

    def heavy(count):
        name = "x" * 110000
        columns = ",".join(f"x{i}:real" for i in range(count))
        body = " ".join(f"p.x{i}+=0.125" for i in range(count))
        return f"field {name}[8]{{{columns}}}\n" + "\n".join(
            f"kernel fn f{i}(){{each p in {name}{{{body}}}}}" for i in range(2))

    # Very long shared prefixes force the two output cursors to approach
    # one another. Restore the original valid output after every rejection.
    good, bad = heavy(10), heavy(17)
    large = compiler.build(good, 2, target=4)
    ensure(len(large) > 7_000_000 and len(json.loads(large)["compute"]) == 2, "Truncated metadata")
    small = compiler.build(SCENE, 2, target=3)
    for target in (3, 4, 5):
        expect_error(compiler, bad, target, 8002)
        ensure(compiler.build(SCENE, 2, target=3) == small, ("Stale bytes after capacity error", target))
    ensure(compiler.build(good, 2, target=4) == large, "Large rebuild mismatch")
    return len(large)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--sanitize", action="store_true")
    options = parser.parse_args()
    compiler = Compiler(options.build_dir / "veyra.wasm")
    total = 0
    for level, budget in ((0, 0), (1, 0), (2, 0), (2, 100000)):
        code, report = describe(compiler, level, budget)
        expected = wasm_results(compiler, level, code, report)
        native_results(compiler, level, budget, report, expected, options)
        total += len(expected)
    print(json.dumps({"comparedBytes": total, "ranges": parts(compiler, options), "diagnostics": diagnostics(compiler),
                      "metadataBytes": workspace(compiler)}))


if __name__ == "__main__":
    main()
