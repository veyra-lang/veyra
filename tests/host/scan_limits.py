"""Check position metadata and tracing across the whole advertised input arena.

Run after make verify. Requires the same Python environment as tests/host/debug.py.
"""
import argparse
import ctypes
import json
from pathlib import Path
import platform
import subprocess
import tempfile

from optimizer import Compiler, ensure

HERE = Path(__file__).resolve().parents[2]


def native_compiler(build, folder):
    name = folder / ("scanner.dylib" if platform.system() == "Darwin" else "scanner.so")
    flags = "-dynamiclib" if platform.system() == "Darwin" else "-shared"
    subprocess.run(["cc", "-O2", "-fPIC", "-std=c11", "-ffp-contract=off",
                    "-fno-math-errno", flags, str(build / "veyra.c"), "-o", str(name), "-lm"],
                   check=True)
    lib = ctypes.CDLL(str(name))
    lib.vx_source.restype = ctypes.c_void_p
    lib.vx_output.restype = ctypes.c_void_p
    return lib


def compile_both(engine, lib, raw, target, mode, tests=False):
    data = engine.vm
    store = engine.store
    start = data["inputCapacity"](store)
    ensure(data["tracing"](store, mode) == lib.vx_tracing(mode) == 0, mode)
    ensure(data["configure"](store, 2, 0, int(tests)) ==
           lib.vx_configure(2, 0, int(tests)) == 0, target)
    data["memory"].write(store, raw, 0)
    ctypes.memmove(lib.vx_source(), raw, len(raw))
    size = data["compile"](store, len(raw), target, 1 << 28)
    ensure(size > 0, (len(raw), target, mode, size, data["errorOffset"](store)))
    other = lib.vx_compile(len(raw), target, 1 << 28)
    ensure(other == size, (target, mode, size, other))
    result = bytes(data["memory"].read(store, start, start + size))
    ensure(result == ctypes.string_at(lib.vx_output(), size), (target, mode, "different output"))
    return result


def source(size, shift):
    # The supplementary scalar moves across byte checkpoints without a
    # change to its count in editor columns. CRLF counts as one newline.
    line = "/*" + " " * shift + "\U0001f331*/ pub fn main(k:int=0)->int=x[k]"
    tail = ("\r\nbuffer x:int[8]\r\n" + line + "\n").encode()
    return b" " * (size - len(tail)) + tail, line


def verify_location(result, target, line):
    if target == 3:
        result = result.rsplit(b"\x05veyra", 1)[-1]
    trace = json.loads(result)["debug"]
    site = next(item for item in trace["sites"] if item["code"] == "V3001")
    column = len(line[:line.rindex("k]")].encode("utf-16-le")) // 2 + 1
    ensure((site["line"], site["column"]) == (3, column), site)
    ensure(trace["lines"][0]["3"] == line, trace["lines"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=HERE / "build")
    opts = parser.parse_args()
    build = opts.build_dir.resolve()
    engine = Compiler(build / "veyra.wasm")
    limit = engine.vm["inputCapacity"](engine.store)
    checks = 0
    with tempfile.TemporaryDirectory(prefix="veyra-scanner-") as tmp:
        lib = native_compiler(build, Path(tmp))
        ensure(lib.vx_inputCapacity() == limit, "different input capacities")
        sizes = [limit // 2 + d for d in (-1, 0, 1, 255, 256, 257)]
        sizes.extend([limit - 1, limit, 257, 513])
        marker = limit // 2 + 256
        length = len("\U0001f331*/ pub fn main(k:int=0)->int=x[k]\n".encode())
        sizes.extend(marker - d + length for d in (1, 2, 3, 4))
        first, _ = source(128, len(sizes))
        sizes.append(marker - 1 + 128 - first.index(b"\r"))
        for shift, n in enumerate(sizes):
            raw, line = source(n, shift)
            ensure(len(raw) == n, "test length")
            for target in range(8):
                compile_both(engine, lib, raw, target, 0)
                checks += 1
            for target in (3, 4):
                for mode in (1, 2):
                    result = compile_both(engine, lib, raw, target, mode)
                    verify_location(result, target, line)
                    checks += 1
            compile_both(engine, lib, raw, 3, 0, True)
            checks += 1
        # A truncated scalar at the final byte cannot read stale bytes
        # from a previous input. The first bad byte is the diagnostic site.
        broken = b"#" + b" " * (limit - 2) + b"\xf0"
        data = engine.vm
        data["memory"].write(engine.store, broken, 0)
        ctypes.memmove(lib.vx_source(), broken, limit)
        ensure(data["tracing"](engine.store, 0) == lib.vx_tracing(0) == 0, "trace reset")
        ensure(data["configure"](engine.store, 2, 0, 0) == lib.vx_configure(2, 0, 0) == 0,
               "profile reset")
        for target in range(8):
            ensure(data["compile"](engine.store, limit, target, 1 << 28) == -8003,
                   "Wasm accepted malformed UTF-8")
            ensure(lib.vx_compile(limit, target, 1 << 28) == -8003, "Native accepted malformed UTF-8")
            ensure(data["errorOffset"](engine.store) == lib.vx_errorOffset() == limit - 1,
                   "incorrect final-byte position")
            checks += 1
            ensure(engine.vm["compile"](engine.store, limit + 1, target, 1 << 28) == -8002,
                   "Wasm accepted an oversized source")
            ensure(lib.vx_compile(limit + 1, target, 1 << 28) == -8002,
                   "Native accepted an oversized source")
            checks += 1
    print(f"{checks} capacity checks passed on both compilers, including all eight targets.")


if __name__ == "__main__":
    main()
