"""Run after make verify. Requires Python 3.10+ and wasmtime (tested on 51.0.0).

    python3 tests/host/optimizer.py --build-dir build --atlas

Use the self-hosted compiler ABI for every configuration. The optional
Atlas pass only reads the generated suite and its four checked inputs.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import struct
import subprocess
import tempfile

import wasmtime as wasm

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SEEDS = [-2147483648, -99, -1, 0, 1, 2, 3, 7, 31, 32, 63, 64, 99, 100, 101, 102, 255, 2147483647]


def ensure(ok, detail):
    if not ok:
        raise AssertionError(detail)


class Compiler:
    def __init__(self, path, *, deterministic=False):
        config = wasm.Config()
        if deterministic:
            # WebAssembly arithmetic can select a different quiet NaN on
            # different CPUs. Fix that choice inside the runtime for the
            # exact comparison. Loads, stores and copies stay bit-exact.
            config.cranelift_nan_canonicalization = True
        self.engine = wasm.Engine(config)
        self.store = wasm.Store(self.engine)
        module = wasm.Module.from_file(self.engine, str(path))
        self.vm = wasm.Instance(self.store, module, []).exports(self.store)

    def build(self, source, level, budget=0, target=0):
        s = self.store
        raw = source.encode()
        limit = self.vm["inputCapacity"](s)
        ensure(len(raw) <= limit, "Oversized test source")
        ensure(self.vm["configure"](s, level, budget, 0) == 0, "Invalid profile")
        mem = self.vm["memory"]
        mem.write(s, raw, 0)
        n = self.vm["compile"](s, len(raw), target, 1 << 28)
        if n < 0:
            at = self.vm["errorOffset"](s)
            raise ValueError(-n, at, raw[max(at - 12, 0):at + 35])
        return bytes(mem.read(s, limit, limit + n))

    def instance(self, code):
        mod = wasm.Module(self.engine, code)
        imports = []
        for item in mod.imports:
            ensure(item.module == "math", item.module)
            imports.append(wasm.Func(self.store, item.type, getattr(math, item.name)))
        return wasm.Instance(self.store, mod, imports).exports(self.store)


def bits(v):
    return struct.pack("<d", v) if isinstance(v, float) else v


def evaluate(store, vm, name, args):
    try:
        answer = ("return", bits(vm[name](store, *args)))
    except wasm.Trap as exc:
        answer = ("trap", exc.trap_code)
    state = {k: bits(v.value(store)) for k, v in vm.items() if isinstance(v, wasm.Global)}
    return answer, state, vm["memory"].read(store)


def raw_memory(width, seed):
    data = bytearray(width)
    values = (0, 0x8000000000000000, 0x7ff0000000000001, 0x7ff80000000000ff,
              0x7ff0000000000000, 0xfff0000000000000, 1, 0x3ff0000000000000)
    value = seed
    for i in range(0, width, 8):
        if seed == -99:
            word = values[(i // 8) % len(values)]
        else:
            value = (value * 1664525 + 1013904223) & 0xffffffff
            word = (value << 32) | (value ^ 0x80000000)
        struct.pack_into("<Q", data, i, word)
    return data


def check_window(memory, seed, name, observed):
    # A separate integer model checks the dataflow and visible prefix.
    def word(n):
        return (n + 2**31) % 2**32 - 2**31
    n = 195
    offset = 784
    cost = struct.unpack_from("<195i", memory)
    out = list(struct.unpack_from("<195i", memory, offset))
    if name == "neighbours":
        for r in range(1, 5):
            for x in range(39):
                i = r * 39 + x
                window = out[i - 39 - int(x > 0):i - 38 + int(x < 38)]
                out[i] = word(cost[i] + min(window) + seed)
    elif name == "gradient":
        out = [word(cost[min(i+1, n-1)] - cost[max(i-1, 0)] + seed) for i in range(n)]
    elif name in {"firstTrap", "finalTrap", "changedGuard"}:
        ensure(observed[0] == ("trap", wasm.TrapCode.UNREACHABLE), (name, seed))
        if name == "finalTrap":
            for i in range(n - 1):
                out[i] = word(cost[i] + seed)
    elif name in {"lagThree", "lagFour"}:
        lag = 3 if name == "lagThree" else 4
        for i in range(128):
            out[i + lag] = word(out[i] + seed)
    elif name == "summedArea":
        total = seed
        for i in range(n):
            total = word(total + memory[2 * offset + i])
            out[i] = word(total + (seed if i < 39 else out[i-39]))
        ensure(observed[1]["last"] == total, (name, seed, "exposed prefix"))
    elif name == "startRow":
        for r in range(1, 5):
            total = seed
            for x in range(2, 34):
                i = r * 39 + x
                total = word(total - cost[i])
                out[i] = (cost[seed & 31] if r == 1 else out[i-39]) ^ total
        ensure(observed[1]["last"] == total, (name, seed, "exposed difference"))
    elif name == "chain":
        total, prior = seed, 0
        for power in memory[2*offset:2*offset+n]:
            total = 0 if not power else 1 if power < prior else word(total + 1)
            prior = power
        ensure(observed[0] == ("return", total), (name, seed, "nested conditions"))
    else:
        return
    ensure(observed[2][offset:offset + n*4] == struct.pack("<195i", *out), (name, seed, "cells"))


def comparison(compiler, path, scalar_engine, native_driver):
    source = path.read_text()
    codes = [compiler.build(source, level) for level in range(3)]
    if native_driver:
        with tempfile.TemporaryDirectory() as work:
            out = Path(work) / "probe.wasm"
            subprocess.run([str(native_driver), "build", str(path), "--strip", "-o", str(out)], check=True)
            ensure(out.read_bytes() == codes[2], f"{path.name} host bytecode mismatch")
    for code in codes[:2]:
        wasm.Module.validate(scalar_engine, code)
    if path.stem == "integers":
        try:
            wasm.Module.validate(scalar_engine, codes[2])
        except wasm.WasmtimeError:
            pass
        else:
            raise AssertionError("Expected SIMD in optimized integer loops")
    counts = {"sizes": list(map(len, codes)), "comparisons": 0, "traps": 0}
    for budget in (0, 1, 18, 68, 267):
        builds = codes if budget == 0 else [compiler.build(source, k, budget) for k in (0, 2)]
        if budget:
            ensure(builds[0] == builds[1], f"{path.name} changed metered bytecode")
        versions = [compiler.instance(code) for code in builds]
        ref = versions[0]
        store = compiler.store
        for seed in SEEDS:
            memory = raw_memory(ref["memory"].data_len(store), seed)
            for name, fn in ref.items():
                if not isinstance(fn, wasm.Func):
                    continue
                observations = []
                for vm in versions:
                    vm["memory"].write(store, memory)
                    for key, g in vm.items():
                        if isinstance(g, wasm.Global):
                            g.set_value(store, budget if key == "$fuel" else seed)
                    observations.append(evaluate(store, vm, name, [seed]))
                expected = observations[0]
                case = (path.name, name, seed, budget)
                if name in {"upper", "negative", "wrapping"} or (budget == 1 and name == "totals"):
                    ensure(expected[0][0] == "trap", (case, "expected a trap"))
                if budget == 1:
                    ensure(expected[1]["$fuel"] == 0, (case, "function charge missing"))
                if budget == 0 and name in {"lower", "upperBound", "repeatedTie"} and seed == 7:
                    chosen = 65 if name == "repeatedTie" else 3
                    ensure(expected[0] == ("return", chosen), (case, "tie order changed"))
                if budget == 0 and name == "computed":
                    if seed in (-99, 101):
                        ensure(expected[0] == ("return", 99), (case, "filtered-out read"))
                    if seed == 102:
                        ensure(expected[0][0] == "trap", (case, "selected invalid row"))
                if budget == 0 and name in {"invalidNext", "changedStep", "negativeEnd"}:
                    ensure(expected[0][0] == "trap", (case, "expected out-of-range access"))
                if budget == 0 and name == "skipNext":
                    ensure(expected[0] == ("return", seed & 127), (case, "unexpected second read"))
                if budget == 0 and name == "downhill":
                    cells = list(struct.unpack_from("<160i", memory))
                    step = seed & 31
                    for i in range(140, step - 1, -1):
                        value = (cells[i - step] + seed + 2**31) % 2**32 - 2**31
                        cells[i] = max(cells[i], value)
                    ensure(expected[2][:640] == struct.pack("<160i", *cells), (case, "descent"))
                    ensure(expected[0] == ("return", step - 1), (case, "last cursor"))
                if budget == 0 and name == "shifting":
                    cells = list(struct.unpack_from("<160i", memory))
                    step = 1 + (seed & 15)
                    for i in range(step):
                        cells[i::step] = sorted(cells[i::step])
                    ensure(expected[2][:640] == struct.pack("<160i", *cells), (case, "shift"))
                if budget == 0 and name == "insertion":
                    cells = sorted(struct.unpack_from("<96i", memory))
                    ensure(expected[2][:384] == struct.pack("<96i", *cells), (case, "order"))
                if budget == 0 and name == "lateGuard":
                    cells = list(struct.unpack_from("<96i", memory))
                    wanted = cells[95] | seed
                    found = next((j for j in range(94, -1, -1) if cells[j] == wanted), None)
                    if found is None:
                        cells[1:] = cells[:95]
                        ensure(expected[0][0] == "trap", (case, "read before the first cell"))
                    else:
                        cells[found + 2:] = cells[found + 1:95]
                        cells[found + 1] = wanted
                    ensure(expected[2][:384] == struct.pack("<96i", *cells), (case, "moves"))
                if budget == 0 and name in {"missingGuard", "wrappedCursor"} and seed == 102:
                    ensure((expected[0][0] == "trap") == (name == "missingGuard"), (case, "edge"))
                if budget == 0 and name in {"boundary", "additive"}:
                    cells = list(struct.unpack_from("<160i", memory))
                    end = min(159, seed & 255)
                    for n in cells[:end]:
                        if name == "additive":
                            cells[end] = (cells[end] + (n ^ seed) + 2**31) % 2**32 - 2**31
                        elif n > seed:
                            candidate = (n + seed + 2**31) % 2**32 - 2**31
                            cells[end] = max(cells[end], candidate)
                    ensure(expected[0] == ("return", cells[end]), (case, "accumulator"))
                    ensure(expected[2][:640] == struct.pack("<160i", *cells), (case, "prefix"))
                if budget == 0 and path.stem == "row-stores":
                    check_window(memory, seed, name, expected)
                if budget == 0 and name == "emptySigned":
                    ensure(expected[0] == ("return", 0), (case, "empty signed range"))
                if budget == 0 and (name == "changedPair" or name == "changedBound" and seed > 0):
                    ensure(expected[0][0] == "trap", (case, "stale range after an assignment"))
                if budget == 0 and name == "shortInput" and min(159, seed & 255) > 40:
                    ensure(expected[0][0] == "trap", (case, "short input"))
                if budget == 0 and name in {"firstOutside", "nextOutside", "badLimit", "badStart"}:
                    ensure(expected[0][0] == "trap", (case, "missed scan bounds"))
                if budget == 0 and name in {"skipped", "narrower"}:
                    index = seed if name == "skipped" else seed & 127
                    if not 0 <= index < 40:
                        ensure(expected[0][0] == "trap", (case, "unjustified subscript fact"))
                if budget == 0 and name == "switched":
                    flag = seed
                    total = 0
                    for value in struct.unpack_from("<156i", memory, 4):
                        if value > 0:
                            flag = (-flag) % 2**32 - 2**31
                        if flag < 0:
                            total = (total + value + 2**31) % 2**32 - 2**31
                    ensure(expected[0] == ("return", total), (case, "toggle accumulation"))
                    ensure(expected[1]["observed"] == flag, (case, "toggle state"))
                if budget == 0 and name in {"lastFails", "badKeys"}:
                    ensure(expected[0][0] == "trap", (case, "bad indexed update"))
                if budget == 0 and name == "signs":
                    length, peak = 5, 7
                    for value in struct.unpack_from("<160i", memory):
                        length = length + 1 if value >= 0 else 0
                        peak = max(peak, length)
                    ensure(expected[1]["observed"] == length, (case, "bit suffix"))
                    ensure(expected[0] == ("return", (peak + seed + 2**31) % 2**32 - 2**31),
                           (case, "bit peak"))
                if budget == 0 and name == "readTree":
                    if seed >= 160:
                        ensure(expected[0][0] == "trap", (case, "initial invalid cursor"))
                    elif seed <= 0:
                        ensure(expected[1]["observed"] == seed, (case, "empty traversal"))
                if budget == 0 and name == "byteStream" and seed < 0:
                    ensure(expected[0][0] == "trap", (case, "negative initial cursor"))
                if budget == 0 and name == "countWords":
                    n = sum(v.bit_count() for v, in struct.iter_unpack("<I", memory[12:1036]))
                    total = (seed + n + 2**31) % 2**32 - 2**31
                    ensure(expected[0] == ("return", total), (case, "incorrect bit count"))
                    ensure(expected[1]["observed"] == 0, (case, "word not cleared"))
                if budget == 0 and name == "upper":
                    prefix = struct.pack("<101I", *((seed + i) & 0xffffffff for i in range(101)))
                    ensure(expected[2][:len(prefix)] == prefix, (case, "incorrect prefix"))
                if budget == 0 and name in {"negative", "wrapping"}:
                    ensure(expected[2] == memory, (case, "memory changed before trap"))
                if budget == 0 and name == "copy" and path.stem == "weights":
                    # Copying a NaN must never canonicalize its payload. The
                    # two destination columns start at 560 and 1,408 bytes.
                    ensure(expected[2][584:1112] == memory[24:552], (case, "double copy"))
                    ensure(expected[2][1408:1676] == memory[1120:1388], (case, "real copy"))
                if budget == 0 and name == "signedZero":
                    # The second contiguous column starts after 70 doubles.
                    ensure(expected[2][568:1088] == struct.pack("<d", -0.0) * 65, case)
                if expected[0][0] == "trap":
                    counts["traps"] += 1
                for other in observations[1:]:
                    ensure(other == expected, (case, expected[:2], other[:2]))
                    counts["comparisons"] += 1
    return counts


def atlas(compiler):
    folder = ROOT / "tests" / "atlas"
    source = (folder / "suite.vey").read_text()
    fixtures = json.loads((folder / "fixtures.json").read_text())
    codes = [compiler.build(source, level) for level in range(3)]
    modules = [compiler.instance(code) for code in codes]
    count = 0
    for f in fixtures:
        for vm in modules:
            for j, key in enumerate("ab"):
                column = f[key]
                vm["memory"].write(compiler.store, struct.pack("<4096i", *column), j * 16384)
                floats = [v / 256 for v in column]
                vm["memory"].write(compiler.store, struct.pack("<4096d", *floats), 65536 + j * 32768)
        for i, wanted in enumerate(f["results"]):
            observed = [evaluate(compiler.store, vm, f"task{i}", []) for vm in modules]
            ensure(observed[0] == observed[1] == observed[2], (f["seed"], i, "state mismatch"))
            status, value = observed[0][0]
            ensure(status == "return", (f["seed"], i, "unexpected trap"))
            if isinstance(value, bytes):
                value = struct.unpack("<d", value)[0]
                ensure(math.isclose(value, wanted, rel_tol=1e-8, abs_tol=1e-8), (f["seed"], i))
            else:
                ensure(value == wanted, (f["seed"], i))
            count += 1
    ensure(count == 480, count)
    return {"sizes": list(map(len, codes)), "answers": count}


def reused_compiler(compiler):
    valid = """buffer cells: int[16]
pub fn readAt(i: int) -> int { return cells[i] }"""
    broken = """buffer cells: int[16]
pub fn bad() -> int {
    var total = 0
    for i in 0..16 { total += cells[i] total += missing }
    return total
}"""
    code = compiler.build(valid, 2)
    for level in (0, 1, 2):
        try:
            compiler.build(broken, level)
        except ValueError as exc:
            ensure(exc.args[0] == 8006, exc.args)
        else:
            raise AssertionError("Invalid program accepted")
        ensure(compiler.build(valid, 2) == code, "Stale optimizer state")
    vm = compiler.instance(code)
    status = evaluate(compiler.store, vm, "readAt", [16])[0]
    ensure(status[0] == "trap", "A preceding loop leaked its range proof")


def optimizations(compiler):
    source = (HERE / "optimizer" / "integers.vey").read_text()
    report = json.loads(compiler.build(source, 2, target=4))["optimizations"]
    embedded = compiler.build(source, 2, target=3)
    wasm.Module.validate(compiler.engine, embedded)
    metadata = json.loads(embedded.rsplit(b"\x05veyra", 1)[-1])
    ensure(report == metadata["optimizations"], "Embedded and inspected plans disagree")
    facts = {(item["fn"], item["kind"]) for item in report}
    ensure(len(facts) == len(report), "Repeated optimization in a function")
    ensure(("totals", "i32x4-reduction") in facts, "No integer reduction")
    ensure(("update", "bulk-fill") in facts, "No byte fill")
    ensure(("masked", "i32x4-reduction") not in facts, "Call marked as vectorized")
    for target in (4, 5):
        for level, budget in ((0, 0), (2, 1)):
            data = json.loads(compiler.build(source, level, budget, target))
            ensure(data["optimizations"] == [], (target, level, budget, data["optimizations"]))
    native = json.loads(compiler.build(source, 2, target=5))
    ensure(any(x["kind"] == "proved-bounds" for x in native["optimizations"]), "No native proof")
    tiny = "pub fn result() -> int = 1"
    ensure(json.loads(compiler.build(tiny, 2, target=4))["optimizations"] == [], "Stale facts")
    for target in (4, 5):
        pop = (HERE / "optimizer" / "population.vey").read_text()
        entries = json.loads(compiler.build(pop, 2, target=target))["optimizations"]
        lowered = {x["fn"] for x in entries if x["kind"] == "popcnt"}
        ensure({"countWords", "scaled", "plain"} <= lowered, (target, "missing bit count"))
        ensure(not lowered.intersection({"signed", "dependent", "effect", "early"}),
               (target, "unsafe bit count"))
    windows = (HERE / "optimizer" / "windows.vey").read_text()
    entries = json.loads(compiler.build(windows, 2, target=4))["optimizations"]
    masks = {(e["fn"], e["kind"]) for e in entries}
    ensure(("neighbourhood", "i32x4-taps") in masks, "Missing shared pointer")
    ensure(("exchange", "compare-exchange") in masks, "Missing compare and exchange")
    ensure(("visibleTemp", "compare-exchange") not in masks, "Dropped an observable temporary")
    ensure(("carriedCell", "scalar-slots") not in masks, "Missed a loop-carried dependency")
    history = (HERE / "optimizer" / "history.vey").read_text()
    entries = json.loads(compiler.build(history, 2, target=4))["optimizations"]
    carries = {x["fn"] for x in entries if x["kind"] == "i32x4-history"}
    ensure({"rising", "falling", "carry", "highMask"} <= carries, "Missing carry path")
    ensure(not carries.intersection({"nonMask", "feedback", "repeatedRead"}),
           "An unproved dependency was vectorized")
    ensure(any(x["kind"] == "interval-test" for x in entries), "Missing interval test")
    extrema = (HERE / "optimizer" / "extrema.vey").read_text()
    entries = json.loads(compiler.build(extrema, 2, target=4))["optimizations"]
    chosen = {(e["fn"], e["kind"]) for e in entries}
    ensure(("lower", "argmin") in chosen and ("upperBound", "argmax") in chosen, "Missing extrema")
    ensure(("computed", "argmin") in chosen, "Missing computed score")
    ensure(("symmetric", "i32x4-gather") in chosen, "Missing proved gathers")
    ensure(("feedback", "argmin") not in chosen, "Loop-carried scores changed")
    ensure(("repeatedTie", "argmin") not in chosen, "Non-strict tie treated as first")
    sweeps = (HERE / "optimizer" / "sweeps.vey").read_text()
    for target in (4, 5):
        entries = json.loads(compiler.build(sweeps, 2, target=target))["optimizations"]
        selected = lambda kind: {e["fn"] for e in entries if e["kind"] == kind}
        descending = {"downhill", "repeated", "varying"} if target == 4 else set()
        paired = {"paired"} if target == 4 else set()
        moves = {"shifting", "fixedStep"} if target == 4 else {"shifting"}
        ensure(selected("i32x4-descending") == descending, (target, "descent", entries))
        ensure(selected("paired-guard") == paired, (target, "paired guard", entries))
        ensure(selected("guarded-store") == moves, (target, "guarded store", entries))
        ensure("captured" in selected("proved-bounds"), (target, "missing range proof"))
    dynamic = (HERE / "optimizer" / "dynamic.vey").read_text()
    entries = json.loads(compiler.build(dynamic, 2, target=4))["optimizations"]
    pairs = {(e["fn"], e["kind"]) for e in entries}
    ensure(len(pairs) == len(entries), "Duplicate optimization")
    merged = {n for n, k in pairs if k == "i32x4-cell-reduction"}
    ranged = {n for n, k in pairs if k == "i32x4-dynamic-range"}
    ensure(merged == {"boundary", "additive"}, ("unsafe cell accumulator", pairs))
    ensure(ranged == merged | {"variableSubset", "upperEdge"}, ("unsafe runtime bounds", pairs))
    ensure(("additive", "i32x4-last") not in pairs, "Replayed additive term")
    ensure(("boundary", "i32x4-last") in pairs, "Missing idempotent suffix")
    ensure(json.loads(compiler.build(tiny, 2, target=4))["optimizations"] == [], "Stale high bits")
    for level, budget, target in ((1, 0, 4), (2, 1, 4), (2, 0, 5)):
        entries = json.loads(compiler.build(dynamic, level, budget, target))["optimizations"]
        ensure(all(not e["kind"].startswith("i32x4-") for e in entries), (level, budget, target))
    series = (HERE / "optimizer" / "series.vey").read_text()
    for target in (4, 5):
        entries = json.loads(compiler.build(series, 2, target=target))["optimizations"]
        names = {e["fn"] for e in entries if e["kind"] == "integer-series"}
        ensure(names == {"arithmetic", "reordered", "weighted"}, (target, "invalid series", names))
        if target == 4:
            pairs = {(e["fn"], e["kind"]) for e in entries}
            indexed = {n for n, k in pairs if k == "checked-indirect"}
            ensure(indexed == {"readThenWrite", "writeThenRead", "partial", "repeatedInvalid"},
                   ("invalid indexed update", indexed))
            ensure(("adjust", "i32x4-rows") in pairs, "Missing guarded correction")
            ensure(("previousCell", "i32x4-rows") not in pairs, "Cross-row dependency")
            ensure(("forward", "forward-stores") in pairs, "Missing carried cell")
            ensure(("columns", "i32x4-search-rows") in pairs, "Missing column scan")
            ensure(("shortColumns", "i32x4-search-rows") not in pairs, "Short column scan")
            ensure(("shifts", "unroll") in pairs, "Missing short inner loop")
    scans = (HERE / "optimizer" / "search.vey").read_text()
    for target in (4, 5):
        entries = json.loads(compiler.build(scans, 2, target=target))["optimizations"]
        pairs = {(e["fn"], e["kind"]) for e in entries}
        widened = {n for n, k in pairs if k == "i32x4-scan"}
        ensure(widened == {"firstMiss", "shiftedMiss", "lowNeedle", "badLimit", "badStart",
                           "signedLimit"}, (target, "scan", widened))
        ensure(("reuse", "proved-bounds") in pairs, (target, "missing checked subscript"))
        ensure(("skipped", "proved-bounds") not in pairs, "Assumed a skipped read succeeded")
        if target == 4:
            prefix = {n for n, k in pairs if k == "i32x4-prefix"}
            ensure(prefix == {"schedule", "window"}, ("prefix", prefix))
            ensure(("switched", "i32x4-history") in pairs, "Missing conditional toggle")
            ensure(("repeatedSwitch", "i32x4-history") not in pairs, "Ignored second write")
    maps = (HERE / "optimizer" / "row-stores.vey").read_text()
    entries = json.loads(compiler.build(maps, 2, target=4))["optimizations"]
    for kind, names in {
        "i32x4-rows": {"neighbours", "gradient", "summedArea", "startRow", "firstTrap",
                       "finalTrap", "lagFour"},
        "i32x4-prefix": {"summedArea", "startRow"},
    }.items():
        actual = {e["fn"] for e in entries if e["kind"] == kind}
        ensure(actual == names, (kind, names, actual))
    rows = (HERE / "optimizer" / "rows.vey").read_text()
    entries = json.loads(compiler.build(rows, 2, target=4))["optimizations"]
    expected = {
        "i32x4-row-update": {"revise", "negativeBase"},
        "i32x4-bit-runs": {"signs"},
        "i32x4-index-fill": {"indexFill"},
        "checked-pairs": {"badKeys", "selectKeys"},
        "i32x4-ascending": {"nextRow"},
        "forward-stores": {"twoColumns"},
    }
    for kind, names in expected.items():
        actual = {e["fn"] for e in entries if e["kind"] == kind}
        ensure(actual == names, (kind, names, actual))
    events = (HERE / "optimizer" / "events.vey").read_text()
    for target in (4, 5):
        entries = json.loads(compiler.build(events, 2, target=target))["optimizations"]
        expected = {
            "i32x4-pair-sum": {"collapseStream", "byteStream"},
            "paired-indices": {"grouped"},
            "bounded-run-fill": {"expand", "sparse"} if target == 4 else set(),
            "bit-step": {"addTree", "readTree"} if target == 4 else set(),
        }
        for kind, names in expected.items():
            actual = {e["fn"] for e in entries if e["kind"] == kind}
            ensure(actual == names, (target, kind, names, actual))
        ensure(json.loads(compiler.build(tiny, 2, target=target))["optimizations"] == [],
               (target, "stale optimization bank"))
    return len(facts)


def event_edges(compiler):
    source = (HERE / "optimizer" / "events.vey").read_text()
    vm = compiler.instance(compiler.build(source, 2))
    mem = vm["memory"]
    store = compiler.store
    checks = 0

    # A match may span groups or end at the last available element.
    for j in range(159):
        values = [1] * 160
        values[j:j+2] = [13, 10]
        mem.write(store, struct.pack("<160i", *values))
        ensure(vm["collapseStream"](store, 0) == 168, ("integer pair", j))
        ensure(vm["observed"].value(store) == (10 if j == 158 else 1), ("last integer", j))
        checks += 1
    for j in range(158):
        values = bytearray([1] * 160)
        values[j:j+2] = bytes([255, 0])
        mem.write(store, values, 928)
        ensure(vm["byteStream"](store, 0) == 157 - 2**31, ("byte pair", j))
        ensure(vm["observed"].value(store) == (-2**31 if j == 157 else 1), ("last byte", j))
        checks += 1

    # A failure of the second key must preserve the first write.
    for second in (False, True):
        for j in range(40):
            keys = [i & 15 for i in range(160)]
            shifts = [0] * 40
            totals = [0] * 32
            if second:
                shifts[j] = 31 - keys[j]
            else:
                keys[j] = 32
            mem.write(store, struct.pack("<160i40i32i", *keys, *shifts, *totals))
            for i in range(j + int(second)):
                k = keys[i]
                totals[k] = (totals[k] + 2147483647 + 2**31) % 2**32 - 2**31
                if i < j:
                    totals[k + 1] = (totals[k + 1] - 3 + 2**31) % 2**32 - 2**31
            result = evaluate(store, vm, "grouped", [0])[0]
            ensure(result == ("trap", wasm.TrapCode.UNREACHABLE), ("key trap", second, j))
            ensure(mem.read(store, 800, 928) == struct.pack("<32i", *totals),
                   ("partial indexed updates", second, j))
            checks += 1

    for length in range(1, 9):
        copies = [i for i in range(20) for _ in range(length)]
        mem.write(store, bytes(640) + struct.pack("<40i32i", *([length - 1] * 40), *range(32)))
        ensure(vm["expand"](store, 0) == sum(copies), ("run sum", length))
        ensure(vm["observed"].value(store) == len(copies), ("run extent", length))
        ensure(mem.read(store, 0, 640) == struct.pack("<160i", *copies, *([0] * (160 - len(copies)))),
               ("run content", length))
        checks += 1
    mem.write(store, bytes(640))
    ensure(evaluate(store, vm, "noRoom", [0])[0][0] == "trap", "missing final capacity check")
    ensure(mem.read(store, 0, 640) == struct.pack("<160i", 0, *copies[:159]), "partial run")
    return checks + 1


def row_edges(compiler):
    source = (HERE / "optimizer" / "rows.vey").read_text()
    vm = compiler.instance(compiler.build(source, 2))
    mem = vm["memory"]
    store = compiler.store
    count = 0

    # Use the sequential recurrence as an independent oracle. The source
    # row can be the destination, and a negative or overflowing diagonal
    # can change the stationary operand partway through a group of four.
    for seed in range(512):
        dst = 32 * ((seed >> 5) & 3)
        src = 32 * ((seed >> 7) & 3)
        pivot = dst + (seed & 31)
        initial = raw_memory(640, seed)
        for name in ("revise", "negativeBase"):
            cells = list(struct.unpack("<160i", initial))
            cells[pivot] = 2147483647 if name == "revise" else -2147483648
            mem.write(store, struct.pack("<160i", *cells))
            for col in range(32):
                other = cells[src + col]
                value = other + cells[pivot] if name == "revise" else other - cells[pivot]
                wrapped = (value + 2**31) % 2**32 - 2**31
                combine = min if name == "revise" else max
                cells[dst + col] = combine(cells[dst + col], wrapped)
            result = vm[name](store, seed)
            ensure(result == cells[dst + 31], (name, seed, "row result"))
            ensure(vm["observed"].value(store) == dst + 31, (name, seed, "last destination"))
            ensure(mem.read(store, 0, 640) == struct.pack("<160i", *cells), (name, seed, "row"))
            count += 1

    # Check every possible failing key within each group. Earlier pairs
    # must commit exactly once and no later output is allowed to change.
    for index in range(128):
        scores = list(range(40))
        cells = [i & 31 for i in range(128)] + [0] * 32
        cells[index] = 40
        mem.write(store, bytes(640) + struct.pack("<40i", *scores))
        for k in range(index // 2):
            cells[k] = cells[2 * k + 1]
        answer = evaluate(store, vm, "badKeys", [index])[0]
        ensure(answer == ("trap", wasm.TrapCode.UNREACHABLE), ("key trap", index))
        ensure(mem.read(store, 0, 640) == struct.pack("<160i", *cells), ("partial pair", index))
        count += 1
    return count


def search_edges(compiler):
    source = (HERE / "optimizer" / "search.vey").read_text()
    vm = compiler.instance(compiler.build(source, 2))
    mem = vm["memory"]
    store = compiler.store
    for pos in range(161):
        values = [0] * 160
        if pos < 160:
            values[pos] = 17
        if pos + 1 < 160:
            values[pos + 1] = 17
        cells = struct.pack("<160i", *values)
        mem.write(store, cells)
        ensure(vm["firstMiss"](store, 17) == pos, ("wrong first miss", pos))
        ensure(vm["observed"].value(store) == pos, ("lost final cursor", pos))
        ensure(mem.read(store, 0, 640) == cells, ("scan wrote to input", pos))
    mem.write(store, bytes(640))
    for end in (-2147483648, -1, 0, 1, 3, 4, 15, 16, 17, 143, 156, 159, 160, 161, 2147483647):
        result = evaluate(store, vm, "signedLimit", [end])[0]
        if end > 160:
            ensure(result == ("trap", wasm.TrapCode.UNREACHABLE), ("unchecked suffix", end))
        else:
            ensure(result == ("return", max(0, end)), ("signed limit", end))
    return 176


def series_edges(compiler):
    # Limit the external VM, leaving Veyra's generated program unmetered.
    # A bad branch back into the update loop must fail this test promptly.
    shortcuts = (HERE / "optimizer" / "shortcuts.vey").read_text()
    previous = (HERE / "optimizer" / "previous.vey").read_text()
    chosen = {(e["fn"], e["kind"]) for text in (shortcuts, previous)
              for e in json.loads(compiler.build(text, 2, target=4))["optimizations"]}
    shifted = {n for n, k in chosen if k == "i32x4-previous"}
    ensure(shifted == {"wordStarts", "signChanges", "variation", "differences", "twoRows"},
           ("previous row", shifted))
    ensure({n for n, k in chosen if k == "i32x4-columns"} == {"products"}, "Integer columns")
    for name, kind in (("insertion", "split-conditions"), ("insertion", "shared-access-base"),
                       ("insertion", "foot-tested-loop"), ("compact", "branchless-choice"),
                       ("clamped", "lane-conversion"), ("shifted", "shared-access-base")):
        ensure((name, kind) in chosen, ("missing body pass", name, kind))
    ensure(("movedByCall", "proved-bounds") not in chosen, "A call kept a global bound")
    lanes = (HERE / "optimizer" / "lanes.vey").read_text()
    spread = {(e["fn"], e["kind"]) for e in
              json.loads(compiler.build(lanes, 2, target=4))["optimizations"]}
    ensure({n for n, k in spread if k == "mixed-lanes"} ==
           {"noise", "quantized", "chosenRows", "helpers", "moved", "unchecked", "shortRows",
            "bytes", "bounce", "twoArms", "fourApart"}, ("mixed lanes", spread))
    ensure({n for n, k in spread if k == "inlined-call"} == {"noise", "helpers", "effects"},
           ("copied helpers", spread))
    ensure({n for n, k in spread if k == "carried-load"} == {"rope"}, ("carried load", spread))
    ensure({n for n, k in spread if k == "unroll"} >= {"noise", "neighbours"},
           ("short loops", spread))
    for level, budget in ((0, 0), (2, 40)):
        entries = json.loads(compiler.build(shortcuts, level, budget, 4))["optimizations"]
        ensure(entries == [], ("body pass in checked mode", level, budget, entries))
    config = wasm.Config()
    config.consume_fuel = True
    engine = wasm.Engine(config)
    store = wasm.Store(engine)
    source = (HERE / "optimizer" / "series.vey").read_text()
    module = wasm.Module(engine, compiler.build(source, 2))
    vm = wasm.Instance(store, module, []).exports(store)
    mem = vm["memory"]
    for lane in range(128):
        store.set_fuel(250000)
        mem.write(store, bytes(800))
        trip = evaluate(store, vm, "partial", [lane])
        ensure(trip[0] == ("trap", wasm.TrapCode.UNREACHABLE), ("invalid branch", lane, trip[0]))
        expected = [0] * 40
        for i in range(lane):
            key = i if lane & 1 and i & 8 else i >> 3
            expected[(key + lane) & 31] += 5
        ensure(trip[2][640:800] == struct.pack("<40i", *expected), ("partial update", lane))

    # An exclusive signed range can be longer than INT_MAX. Compute
    # its expected sum using Python's unbounded integer arithmetic.
    wide = """pub fn wide(a: int, b: int, factor: int) -> int {
        var total = 17
        for i in a..b { total += factor * i }
        return total
    }"""
    module = wasm.Module(engine, compiler.build(wide, 2))
    vm = wasm.Instance(store, module, []).exports(store)
    count = 128
    for a, b in ((-2147483648, 2147483647), (-2147483648, 0), (-1, 2147483647),
                 (0, 0), (2147483647, -2147483648), (-2147483648, -2147483647)):
        for factor in SEEDS:
            store.set_fuel(1000)
            n = max(0, b - a)
            exact = 17 + factor * (a * n + n * (n - 1) // 2)
            result = vm["wide"](store, a, b, factor)
            ensure(result == (exact + 2**31) % 2**32 - 2**31, (a, b, factor, result))
            count += 1
    return count


def division(compiler):
    # Compare against exact signed integer arithmetic, independent of both emitters.
    divisors = sorted({1, 2, 3, 5, 7, 9, 15, 16, 31, 255, 257, 65535, 65537, 1000000007,
                       1073741824, 1073741825, 2147483646, 2147483647})
    source = "buffer x: int[65] buffer q: int[65] buffer r: int[65]\n"
    for i, d in enumerate(divisors):
        source += f"""pub fn test{i}() {{
            for k in 0..65 {{ q[k] = x[k] / {d} }}
            for k in 0..65 {{ r[k] = x[k] % {d} }}
        }}\n"""
    vm = compiler.instance(compiler.build(source, 2))
    mem = vm["memory"]
    n = 0
    for i, d in enumerate(divisors):
        edge = [k for k in (d-1, d, d+1, 2*d-1, 2*d, 2*d+1) if k <= 2147483647]
        values = SEEDS + edge + [-k for k in edge]
        for j in range(65-len(values)):
            values.append(((j+17) * 1122334455 & 0xffffffff) - 2147483648)
        mem.write(compiler.store, struct.pack("<65i", *values))
        vm[f"test{i}"](compiler.store)
        raw = mem.read(compiler.store)
        # Each column begins at a 16-byte boundary.
        for j, v in enumerate(values):
            quotient = abs(v) // d * (-1 if v < 0 else 1)
            q, = struct.unpack_from("<i", raw, 272 + j * 4)
            r, = struct.unpack_from("<i", raw, 544 + j * 4)
            ensure((q, r) == (quotient, v - quotient * d), (v, d, q, r))
            n += 1
    return n


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--atlas", action="store_true")
    parser.add_argument("--native", action="store_true", help="Compare native and Wasm compiler bytes")
    args = parser.parse_args()
    compiler = Compiler(args.build_dir / "veyra.wasm")
    config = wasm.Config()
    config.wasm_relaxed_simd = False
    config.wasm_simd = False
    scalar_engine = wasm.Engine(config)
    reused_compiler(compiler)
    result = {"reported": optimizations(compiler), "divisions": division(compiler),
              "series_edges": series_edges(compiler), "search_edges": search_edges(compiler),
              "row_edges": row_edges(compiler), "event_edges": event_edges(compiler)}
    driver = (args.build_dir / "veyra").resolve() if args.native else None
    exact = Compiler(args.build_dir / "veyra.wasm", deterministic=True)
    for path in sorted((HERE / "optimizer").glob("*.vey")):
        result[path.stem] = comparison(exact, path, scalar_engine, driver)
    # Exercise payload-preserving transfers in the ordinary runtime too.
    result["raw_transfers"] = comparison(
        compiler, HERE / "optimizer" / "weights.vey", scalar_engine, driver)
    ensure({"guards", "integers", "weights"} <= result.keys(), "Missing fixture")
    if args.atlas:
        result["atlas"] = atlas(compiler)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
