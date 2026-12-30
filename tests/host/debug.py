"""Debug callbacks and multi-file CLI parity without JavaScript.

    make verify
    python3 -B tests/host/debug.py --build-dir build

The optional --linux-kit DIR --zig PATH mode also cross-compiles static
Linux drivers. Run sh verify.sh ./veyra-aarch64 and
sh verify.sh qemu-x86_64 ./veyra-x86_64 on an ARM64 Linux guest.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import shutil
import subprocess
import tempfile

import wasmtime as wasm

from optimizer import Compiler, ROOT, ensure

HELPER = "// Source A 🌿\r\nfn twice(x:int)->int=x+x\r\n"
MAIN = """state hits=0
buffer cells: int[8]
pub fn main(n:int)->int {
    var total=0
    for i in 0..n {
        let v=twice(i)
        cells[i]=v
        total+=v
        hits+=1
    }
    return total
}
"""
TESTS = """test "sample" for n in samples(5){assert n<2147483647}
"""
FILES = [("first_α.vey", HELPER), ("order.vey", MAIN)]
ARGS = ["order.vey", "--with", "first_α.vey", "--trace", "--budget", "5000"]


def build(compiler, files, mode, budget=0, tests=False, target=3):
    store = compiler.store
    vm = compiler.vm
    ensure(vm["tracing"](store, mode) == 0, mode)
    ensure(vm["configure"](store, 2, budget, int(tests)) == 0, budget)
    data = b"\n;\n".join(text.encode() for _, text in files)
    vm["memory"].write(store, data)
    offset = vm["inputCapacity"](store)
    start = 0
    for name, text in files:
        if mode:
            encoded = name.encode()
            vm["memory"].write(store, encoded, offset)
            ensure(vm["traceUnit"](store, len(encoded), start) == 0, name)
        start += len(text.encode()) + 3
    size = vm["compile"](store, len(data), target, 1 << 28)
    ensure(size > 0, (size, vm["errorOffset"](store)))
    return bytes(vm["memory"].read(store, offset, offset + size))


def evaluate(compiler, code, name, args, stop=0):
    """The host explicitly decides which frames are worth copying."""
    store = compiler.store
    module = wasm.Module(compiler.engine, code)
    meta = json.loads(code.rsplit(b"\x05veyra", 1)[-1])
    sites = meta["debug"]["sites"]
    trace, frames, pending, faults = [], [], [], []

    def step(index):
        site = sites[index]
        ensure(site["code"] == "V0000", site)
        trace.append(site)
        return int(not stop or len(trace) == stop)

    def capture(index):
        site = sites[index]
        ensure(len(pending) <= len(site["visible"]), site)
        values = {key: value for (key, _), value in zip(site["visible"], pending)}
        pending.clear()
        return site, values

    def frame(index):
        frames.append(capture(index))

    def trap(index, left, right):
        faults.append((*capture(index), left, right))

    hooks = {"step": step, "value": pending.append, "trap": trap, "frame": frame}
    imports = []
    for item in module.imports:
        ensure(item.module in ("math", "debug"), item.module)
        target = hooks[item.name] if item.module == "debug" else getattr(math, item.name)
        imports.append(wasm.Func(store, item.type, target))
    program = wasm.Instance(store, module, imports).exports(store)
    answer = None
    try:
        answer = program[name](store, *args)
    except wasm.Trap as exc:
        ensure(exc.trap_code == wasm.TrapCode.UNREACHABLE and len(faults) == 1, str(exc))
    ensure(not pending, "Unconsumed local values")
    return answer, trace, frames, faults


def callbacks(compiler):
    raw = build(compiler, FILES, 0)
    ensure(not wasm.Module(compiler.engine, raw).imports, "Debug switched on by default")
    for target in (1, 2):
        mapped = build(compiler, FILES, 3, target=target)
        ensure(b"#line " in mapped and all(name.encode() in mapped for name, _ in FILES),
               "Native line table omitted a source unit")
        ensure(b"#line " not in build(compiler, FILES, 0, target=target),
               "Native lines leaked into release")
    ensure(build(compiler, FILES, 0) == raw, "Native debugging changed a later Wasm build")
    vm, store = compiler.vm, compiler.store
    ensure(vm["tracing"](store, 3) == 0 and vm["compile"](store, 0, 3, 1 << 28) == -8020,
           "A native debug mode was accepted for a Wasm target")
    ensure(vm["tracing"](store, 4) == -8020, "An unknown tracing mode was accepted")
    for mode in (1, 2):
        binary = build(compiler, FILES, mode, 5000)
        metadata = json.loads(build(compiler, FILES, mode, 5000, target=4))
        ensure(metadata == json.loads(binary.rsplit(b"\x05veyra", 1)[-1]), "Inspect drift")
        ensure(metadata["debug"]["files"] == [name for name, _ in FILES], "File order")
        ensure(metadata["debug"]["lines"][1]["7"].strip() == "cells[i]=v", "Excerpt")
        ensure(not metadata["optimizations"], "A traced statement was optimized away")
        answer, trace, frames, faults = evaluate(compiler, binary, "main", [8], 5)
        if mode == 1:
            site, values, _, _ = faults[0]
            ensure(len(trace) == 5 and not frames, "Breakpoint did not stop")
        else:
            site, values = frames[0]
            ensure(answer == 56 and len(frames) == 1 and not faults, "Frame did not resume")
        ensure(site["line"] == 7 and site["source"] == 1, site)
        ensure(values == {"n": 8, "total": 0, "i": 0, "v": 0}, values)
        _, _, _, faults = evaluate(compiler, binary, "main", [9], 999)
        site, values, index, length = faults[0]
        ensure(site["code"] == "V3001" and site["buffer"] == "cells", site)
        ensure((index, length, values["total"]) == (8, 8, 56), values)
        ensure(build(compiler, FILES, 0) == raw, "Tracing changed a later release")

    probes = [
        ("pub fn f(x:int)->int=-2147483648/x", [-1], "V3002"),
        ("pub fn f(){assert 1+2==4}", [], "V3003"),
        ("pub fn f(){while true{}}", [], "V3004"),
        ("list q:int[5] pub fn f()->int=q.pop()", [], "V3005"),
        ("rng r=1 pub fn f()->int=r.roll(0)", [], "V3006"),
        ("big b[4]=100n pub fn f(){b*=1000n}", [], "V3007"),
    ]
    for src, args, code in probes:
        module = build(compiler, [("probe.vey", src)], 2, 5000)
        _, _, _, faults = evaluate(compiler, module, "f", args)
        ensure(faults[0][0]["code"] == code, faults)
    binary = build(compiler, [("sample.vey", TESTS)], 2, tests=True)
    _, _, _, faults = evaluate(compiler, binary, "$test0", [])
    ensure(faults[0][1] == {"$sample": 3, "n": 2147483647}, faults)
    vm, store = compiler.vm, compiler.store
    for invalid in (b"", b"a\0b", b"\xc0\x80", b"\xed\xa0\x80", b"\xf4\x90\x80\x80"):
        vm["tracing"](store, 2)
        vm["memory"].write(store, invalid, vm["inputCapacity"](store))
        ensure(vm["traceUnit"](store, len(invalid), 0) == -8020, invalid)
    ensure(build(compiler, FILES, 0) == raw, "Invalid source map leaked into a later build")


def fixture(driver, path, compiler):
    for name, src in FILES + [("test.vey", TESTS)]:
        (path / name).write_bytes(src.encode())
    for name, args, expected in (
        ("mapped.c", ["build", *ARGS[:-3], "--debug", "--c"],
         build(compiler, FILES, 3, target=1)),
        ("mapped-module.c", ["build", *ARGS[:-3], "--debug", "--module-c"],
         build(compiler, FILES, 3, target=2)),
        ("program.wasm", ["build", *ARGS], build(compiler, FILES, 2, 5000)),
        ("program.json", ["inspect", *ARGS], build(compiler, FILES, 2, 5000, target=4)),
        ("test.wasm", ["test", "test.vey", "--wasm", "--trace"],
         build(compiler, [("test.vey", TESTS)], 2, 10_000_000, True)),
    ):
        subprocess.run([driver, *args, "-o", name], check=True, cwd=path)
        ensure((path / name).read_bytes() == expected, ("Native and Wasm compilers disagree", name))
    result = subprocess.run([driver, "build", *ARGS, "--strip", "--json", "-o", "ignored"],
                            capture_output=True, cwd=path)
    ensure(result.returncode == 1 and json.loads(result.stdout)["diagnostics"][0]["code"] == "V8020",
           result.stderr)
    ensure(not (path / "ignored").exists(), "Invalid trace flags published an artifact")


def linux_kit(options, folder):
    build_dir = options.build_dir.resolve()
    for arch in ("aarch64", "x86_64"):
        program = folder / ("veyra-" + arch)
        subprocess.run([options.zig, "cc", "-target", arch + "-linux-musl", "-static", "-s",
                        "-O2", "-std=c11", "-ffp-contract=off", "-fno-math-errno",
                        ROOT / "compiler" / "driver.c", build_dir / "veyra.c", "-lm",
                        "-o", program], check=True)
        elf = program.read_bytes()
        ensure(elf[:5] == b"\x7fELF\x02", program)
        ensure(int.from_bytes(elf[18:20], "little") == (183 if arch == "aarch64" else 62), program)
    shutil.copyfile(build_dir / "compiler.vey", folder / "compiler.vey")
    shutil.copyfile(build_dir / "veyra.c", folder / "compiler.c")
    shutil.copyfile(build_dir / "veyra.wasm", folder / "compiler.wasm")
    script = folder / "verify.sh"
    script.write_text("""#!/bin/sh
set -eu
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
"$@" build compiler.vey --module-c -o "$work/compiler.c"
cmp compiler.c "$work/compiler.c"
"$@" build compiler.vey --strip -o "$work/compiler.wasm"
cmp compiler.wasm "$work/compiler.wasm"
"$@" build order.vey --with first_α.vey --trace --budget 5000 -o "$work/program.wasm"
cmp program.wasm "$work/program.wasm"
"$@" inspect order.vey --with first_α.vey --trace --budget 5000 -o "$work/program.json"
cmp program.json "$work/program.json"
"$@" test test.vey --wasm --trace -o "$work/test.wasm"
cmp test.wasm "$work/test.wasm"
if "$@" build order.vey --with first_α.vey --trace --strip -o "$work/invalid" 2>"$work/error"; then
    exit 1
fi
grep -q V8020 "$work/error"
test ! -e "$work/invalid"
echo 'Two fixed points and four debugger checks passed'
""", encoding="utf-8")
    subprocess.run(["sh", "-n", script], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--linux-kit", type=Path)
    parser.add_argument("--zig")
    options = parser.parse_args()
    driver = (options.build_dir / "veyra").resolve()
    compiler = Compiler(options.build_dir / "veyra.wasm")
    callbacks(compiler)
    if options.linux_kit:
        ensure(options.zig, "Supply --zig PATH")
        folder = options.linux_kit.resolve()
        folder.mkdir(parents=True, exist_ok=False)
        fixture(driver, folder, compiler)
        linux_kit(options, folder)
        print(folder)
    else:
        with tempfile.TemporaryDirectory() as work:
            fixture(driver, Path(work), compiler)
    print("Both debugger modes, seven fault codes and native metadata passed")


if __name__ == "__main__":
    main()
