"""Compare complete replay records, including signed zeros, at each tick."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import struct
import subprocess as sp
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
FIXTURE = ROOT / "tests/host/replay"
LIBRARY = ROOT / "library/replay.vey"
SAMPLE = ROOT / "examples/replay"
FLAGS = ["-std=c11", "-ffp-contract=off", "-fno-math-errno"]


def require(ok, message):
    if not ok:
        raise AssertionError(message)


def run(*args):
    return sp.run(args, stdout=sp.PIPE, check=True, timeout=100, cwd=ROOT).stdout


def compare(actual, reference, width, start, label):
    if actual == reference:
        return
    require(len(actual) == len(reference), (label, start, "truncated batch"))
    i = next(i for i, v in enumerate(actual) if v != reference[i])
    byte = i % width
    raise AssertionError((label, "row", start + i // width + 1, "word", byte // 4,
                          "native", reference[i-byte:i-byte+width].hex(),
                          "actual", actual[i-byte:i-byte+width].hex()))


def check_game(data):
    golden = json.loads((SAMPLE / "checkpoints.json").read_text())
    row = struct.Struct("<II6fI")
    require(len(data) == row.size * golden["ticks"], "game length")
    for marker in golden["checkpoints"]:
        i = marker["tick"]
        require(data[(i-1)*row.size:i*row.size].hex() == marker["bytes"], ("checkpoint", i))
    require(hashlib.sha256(data).hexdigest() == golden["sha256"], "recording digest")
    # Independent reconstruction of the input, plus bounds on live state.
    last = 0
    for i, (tick, word, x, y, vx, vy, heading, heat, crossings) in enumerate(row.iter_unpack(data)):
        if i % 45 == 0:
            control = (i // 45 * 0x9e3779b9 + 0x16b47a2d) & 0xffffffff
            control ^= (control << 13) & 0xffffffff
            control ^= control >> 17
            control ^= (control << 5) & 0xffffffff
        require(tick == i + 1 and word == control & 0x1ffff, ("input", i))
        require(abs(x) <= 64 and abs(y) <= 64 and abs(heading) <= 3.141593, ("location", i))
        require(0 <= heat < 10 and math.isfinite(vx) and math.isfinite(vy), ("steering", i))
        require(last <= crossings <= last + 2, ("map crossings", i))
        last = crossings
    require(last == 731, "crossings")


def check_wasm(engine, binary, reference, size, words, label, chunk):
    import wasmtime as wasm
    module = wasm.Module.from_file(engine, str(binary))
    require(not module.imports, (label, "unexpected host function"))
    store = wasm.Store(engine)
    api = wasm.Instance(store, module, []).exports(store)
    memory = api["memory"]
    api["restart"](store)
    start, width = 0, words * 4
    while start < size:
        rows = min(size - start, chunk)
        end = api["record"](store, rows)
        require(end == start + rows, (label, start, end))
        compare(memory.read(store, 0, rows * width), reference[start*width:end*width],
                width, start, label)
        start = end
    api["restart"](store)
    require(api["record"](store, 10001) == -1, "oversized batch accepted")
    require(api["record"](store, 1) == 1, "failed to restart")
    compare(memory.read(store, 0, width), reference[:width], width, 0, "restart")
    if "steer" in api:
        api["restart"](store)
        api["steer"](store, 0x8080)
        require(api["record"](store, 1) == 2, "input did not advance")
        require(memory.read(store, 8, 32) != reference[width+8:width+32], "input ignored")


def exercise(driver, cc, directory, source, blocks, words, native_only):
    base = directory / source.stem
    cmd = [driver, "build", source, "--with", LIBRARY]
    info = json.loads(run(driver, "inspect", source, "--with", LIBRARY))
    require(not info["imports"], info["imports"])
    column, = info["arrays"]
    require((column["name"], column["offset"], column["bytes"]) ==
            ("trace", 0, words*40000), column)
    if not native_only:
        import wasmtime as wasm
        engine = wasm.Engine()
    reference = None
    for label, flags, chunk in [("default", [], 10000), ("scalar", ["--scalar"], 7919),
                                ("unoptimized", ["--no-opt"], 6151)]:
        cfile = base.with_suffix(".c")
        binary = base.with_suffix(".wasm")
        if not native_only:
            run(*cmd, *flags, "--strip", "-o", binary)
        if label != "scalar":
            run(*cmd, *flags, "--module-c", "-o", cfile)
            for optimization in (["-O3", "-O0"] if not flags else ["-O2"]):
                exe = base.with_suffix(".exe") if sys.platform == "win32" else base
                run(cc, *FLAGS, optimization, f"-DWORDS={words}", f"-DBLOCKS={blocks}",
                    cfile, FIXTURE / "trace.c", "-lm", "-o", exe)
                native = run(exe)
                require(len(native) == blocks*10000*words*4, ("short native run", source.stem))
                if reference is None:
                    reference = native
                    if source.stem == "courier":
                        check_game(native)
                else:
                    compare(native, reference, words*4, 0, "C " + optimization)
        if not native_only:
            check_wasm(engine, binary, reference, blocks*10000, words, label, chunk)
    print(source.stem, f"{blocks*10000:,} rows, {len(reference):,} bytes",
          "match across three C builds" if native_only else "match across three C and three Wasm builds",
          hashlib.sha256(reference).hexdigest())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--native-only", action="store_true", help="Compare native builds without Wasmtime")
    args = parser.parse_args()
    require(sys.byteorder == "little", "The binary fixture requires a little-endian host")
    build = args.build_dir.resolve()
    run(sys.executable, "-B", ROOT / "tools/replay-coefficients.py", "--check")
    with tempfile.TemporaryDirectory(dir=build) as temp:
        for path, blocks, words in [(SAMPLE / "courier.vey", 100, 9),
                                    (FIXTURE / "vectors.vey", 10, 8)]:
            driver = build / ("veyra.exe" if sys.platform == "win32" else "veyra")
            exercise(driver, args.cc, Path(temp), path, blocks, words, args.native_only)


if __name__ == "__main__":
    main()
