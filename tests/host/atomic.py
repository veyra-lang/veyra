"""Cross-check opt-in module recovery with the native and WebAssembly compilers."""
import argparse
import json
from pathlib import Path
import subprocess as sp
import tempfile

import wasmtime as wasm

ROOT = Path(__file__).resolve().parents[2]
HOST = ROOT / "tests/host"
EXAMPLE = ROOT / "examples/host/atomic"
FLAGS = ["-std=c11", "-ffp-contract=off", "-fno-math-errno"]


def require(condition, detail):
    if not condition:
        raise AssertionError(detail)


def run(*args, fail=False):
    p = sp.run(args, cwd=ROOT, timeout=90, capture_output=True)
    require((p.returncode != 0) == fail, (args, p.returncode, p.stdout[-240:], p.stderr[-500:]))
    return p


def layout(report):
    indices = {g["name"]: i for i, g in enumerate(report["globals"])}
    columns = {c["name"]: i for i, c in enumerate(report["arrays"])}
    lines = [
        f"#define COINS {indices['coins']}", f"#define MARKER {indices['marker']}",
        f"#define WIDE {indices['wide']}", f"#define FUEL {indices['$fuel']}",
        f"#define CARGO {columns['_seq_cargo_data']}", f"#define LABEL {columns['_seq_label_data']}",
        f"#define ROOM {indices['_seq_cargo_room']}",
        "static size_t read_layout(unsigned char *p) {",
        "    unsigned char *first = p;",
    ]
    for i, g in enumerate(report["globals"]):
        if g["name"] != "$fuel":
            n = 8 if g["ty"] == "double" else 4
            lines.append(f"    memcpy(p,acct_vy_global({i}),{n});p+={n};")
    for i, c in enumerate(report["arrays"]):
        if "flex" in c:
            f = c["flex"]
            n = f"{f['step']} * *(int32_t *)acct_vy_global({indices[f['room']]})"
        else:
            n = c["bytes"]
        lines.append(f"    {{size_t n={n};if(n)memcpy(p,acct_vy_column({i}),n);p+=n;}}")
    return "\n".join(lines + ["    return (size_t)(p-first);", "}"]) + "\n"


def reused(build, source):
    engine = wasm.Engine()
    store = wasm.Store(engine)
    mod = wasm.Module.from_file(engine, str(build / "veyra.wasm"))
    api = wasm.Instance(store, mod, []).exports(store)
    mem = api["memory"]
    capacity = api["inputCapacity"](store)
    invalid = b"pub fn run() -> int = missing"
    mem.write(store, invalid, 0)
    api["configure"](store, 2, 20000, 0)
    require(api["compileAtomic"](store, len(invalid), 2, 1 << 24) == -8006, "missing name")
    require(api["errorCode"](store) == 2102 and api["errorOffset"](store) > 0, "source error")
    mem.write(store, source, 0)
    require(api["compileAtomic"](store, len(source), 1, 1 << 24) == -8019, "bad target")
    require((api["errorCode"](store), api["errorOffset"](store), api["errorWidth"](store))
            == (0, 0, 1), "stale source error")
    for target in [0, 1, 3, 4, 6, 7]:
        require(api["configure"](store, 2, 20000, 0) == 0, target)
        require(api["compileAtomic"](store, len(source), target, 1 << 24) == -8019, target)
    for budget, tests in [(0, 0), (100, 1)]:
        api["configure"](store, 2, budget, tests)
        require(api["compileAtomic"](store, len(source), 2, 1 << 24) == -8019, (budget, tests))
    api["configure"](store, 2, 20000, 0)
    def compile_as(entry, target):
        size = api[entry](store, len(source), target, 1 << 24)
        require(size > 0, (entry, target, size))
        return bytes(mem.read(store, capacity, capacity + size))
    plain = compile_as("compile", 2)
    require(b"vy_atomic" not in plain and b"setjmp" not in plain, "regular path")
    atomic = compile_as("compileAtomic", 2)
    require(b"vy_atomic" in atomic and b"longjmp" in atomic, "recovery path")
    require(api["configure"](store, 2, 30000, 0) == 0, "change pending budget")
    size = api["copyManifest"](store)
    require(size > 0, "manifest unavailable")
    info = json.loads(bytes(mem.read(store, capacity, capacity + size)))
    require(info["moduleC"]["atomic"]["call"] == "vy_atomic", info)
    require(info["moduleC"]["atomic"]["budget"] == 20000, "stale budget")
    require(api["configure"](store, 2, 20000, 0) == 0, "restore budget")
    require(compile_as("compile", 2) == plain, "compiler leaked atomic mode")
    require(api["compileAtomic"](store, len(source), 1, 1 << 24) == -8019, "bad target")
    require(api["copyManifest"](store) < 0, "stale manifest after a rejected request")
    require("moduleC" not in json.loads(compile_as("compile", 5)), "manifest leaked mode")
    for budget, tests in [(0, 0), (30000, 1), (0, 1)]:
        require(api["configure"](store, 2, 20000, 0) == 0, "reset budget")
        require(compile_as("compileAtomic", 2) == atomic, "changed on reuse")
        require(api["configure"](store, 2, budget, tests) == 0, "next job")
        size = api["copyManifest"](store)
        require(size > 0, "missing report")
        require(json.loads(bytes(mem.read(store, capacity, capacity + size))) == info,
                ("changed report", budget, tests))
        current = json.loads(compile_as("compile", 4))
        names = {g["name"] for g in current["globals"]}
        require(("$fuel" in names) == bool(budget) and ("$testLine" in names) == bool(tests),
                ("lost pending settings", names))
    api["configure"](store, 2, 20000, 0)
    require(compile_as("compileAtomic", 2) == atomic, "final compile")
    require(api["isolateTrial"](store, 0) == 0, "isolate")
    require(api["compileAtomic"](store, len(source), 2, 1 << 24) < 0, "bad test selection")
    require(api["copyManifest"](store) < 0, "stale report after bad test selection")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--sanitize", action="store_true")
    args = parser.parse_args()
    build = args.build_dir.resolve()
    driver = build / "veyra"
    source = HOST / "atomic.vey"
    reused(build, source.read_bytes())
    with tempfile.TemporaryDirectory(dir=build) as temp:
        work = Path(temp)
        tiny = work / "tiny.vey"
        tiny.write_text("pub fn verify(approved:bool)->bool = approved\n")
        opts = ["--atomic", "--budget", "20000"]
        for invalid in [["--module-c", "--atomic"], ["--module-c", *opts, "--atomic"],
                        ["--module-c", "--atomic", "--budget", "0"], ["--lib", *opts],
                        ["--c", *opts], ["--strip", *opts], ["--metadata", *opts]]:
            dest = work / "forbidden"
            run(driver, "build", source, *invalid, "-o", dest, fail=True)
            require(not dest.exists(), invalid)
        for tag, program in [("second", EXAMPLE / "shop.vey"), ("", tiny)]:
            extra = ["--prefix", tag] if tag else []
            run(driver, "build", program, "--module-c", *opts, *extra,
                "-o", work / ((tag or "tiny") + ".c"))
        for mode, extra in [("fast", []), ("debug", ["--debug"]), ("plain", ["--no-opt"])]:
            names = ["--prefix", "acct", *opts]
            info = json.loads(run(driver, "inspect", source, "--native", *names).stdout)
            require(info["moduleC"]["atomic"] == dict(call="acct_vy_atomic",
                bytes="acct_vy_atomic_bytes", budget=20000, commitVote=1, rejectionStatus=-1), info)
            (work / "layout.h").write_text(layout(info))
            run(driver, "build", source, "--module-c", *names, *extra, "-o", work / "account.c")
            binary = work / mode
            flags = (["-O1", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"]
                     if args.sanitize else ["-O3" if mode == "fast" else "-O0"])
            run(args.cc, *FLAGS, *flags, "-I", work, HOST / "atomic.c", work / "second.c",
                work / "tiny.c", "-lm", "-o", binary)
            result = run(binary)
            require(b"5000 decisions" in result.stdout, result.stdout)
            raw = run(binary, "raw", fail=True)
            require(raw.returncode == 1 and b"Veyra trap 5" in raw.stderr, raw.stderr)
            print(mode, result.stdout.decode().strip())


if __name__ == "__main__":
    main()
