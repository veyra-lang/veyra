"""Time the steps inside vx_compile with output checks against a normal build.

Run make verify first. On a POSIX host this needs Python 3.10+ and a C11 compiler.
Use --source file.vey multiple times to replace the included inputs. The measured
target is a stripped Wasm module by default. --emit-c profiles C generation only.
"""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import platform
import re
import shlex
import statistics
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
LABELS = ["total", "reset", "scan", "declarations", "plan", "bodies", "finish"]


def run(cmd):
    return subprocess.check_output(cmd, cwd=ROOT, text=True)


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def instrument(source):
    start = source.index("pub fn compile(length: int")
    head, body = source[:start], source[start:]
    specs = ("    scanFrom(0)\n", "    sourceTokens = total\n", "    declarations()\n",
             "    var mark = 0\n", "    if !nativeCode {\n        presetStart()")
    for number, anchor in enumerate(specs):
        if body.count(anchor) != 1:
            raise ValueError(f"Review the profiling location for stage {number}")
        mark = f"    profilePoint({number})\n"
        body = body.replace(anchor, anchor + mark if number == 2 else mark + anchor)
    return head + body + ("\npub fn profilePoint(level: int) {}\n"
                          "pub fn profileTokens() -> int = sourceTokens\n")


def probes(directory, build, cc):
    compiler = build / "veyra"
    copy, unit = directory / "probe.vey", directory / "probe.c"
    copy.write_text(instrument((build / "compiler.vey").read_text()))
    run([compiler, "build", copy, "--module-c", "-o", unit])
    generated = unit.read_text()
    match = re.search(r"void vx_profilePoint\(I v0\)\{(f\d+)\(v0\);\}", generated)
    if not match:
        raise ValueError("Missing timer binding")
    function = match[1]
    old = "static void " + function + "(I v0){\n}"
    if generated.count(old) != 1:
        raise ValueError("Timer binding changed")
    new = ("extern void profile_point(int32_t);\nstatic void " + function +
           "(I v0){profile_point(v0);}")
    unit.write_text(generated.replace(old, new))
    for mode, origin in [("plain", build / "veyra.c"), ("tracked", unit)]:
        flags = ["-DTRACKED"] if mode == "tracked" else []
        run([*cc, *flags, ROOT / "tests/host/stages.c", origin, "-lm", "-o", directory / mode])


def measure(directory, build, sources, target, rounds):
    result = []
    option = "--module-c" if target == 2 else "--strip"
    for index, src in enumerate(sources):
        expected = directory / f"reference-{index}"
        run([build / "veyra", "build", src, option, "-o", expected])
        size = src.stat().st_size
        batch = max(1, min(160, 60000 // size))
        record = {"name": src.name, "bytes": size, "input": digest(src),
                  "outputBytes": expected.stat().st_size, "output": digest(expected),
                  "batch": batch, "passes": rounds}
        order = ["plain", "tracked"]
        if index % 2:
            order.reverse()
        for mode in order:
            lines = run([directory / mode, src, expected, str(batch), str(rounds), str(target)])
            rows = [[int(v) for v in line.split()] for line in lines.splitlines()]
            if len(rows) != rounds or len({r[0] for r in rows}) != 1:
                raise ValueError("Inconsistent timing series")
            if mode == "tracked":
                if any(sum(r[2:]) != r[1] for r in rows):
                    raise ValueError("Stage accounting mismatch")
                record["tokens"] = rows[0][0]
            series = {key: [row[j + 1] for row in rows] for j, key in enumerate(LABELS)
                      if not j or mode == "tracked"}
            record[mode] = {"batchNs": series, "medianNs": {
                k: statistics.median(values) / batch for k, values in series.items()}}
        result.append(record)
        print(f"{src.name:<24} {size:>9,} B  {record['tokens']:>8,} tokens  "
              f"plain {record['plain']['medianNs']['total'] / 1000:>9.2f} µs  " +
              "  ".join(f"{key} {value / 1000:.2f}" for key, value in
                        record["tracked"]["medianNs"].items()))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--source", type=Path, action="append")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--rounds", type=int, default=15)
    parser.add_argument("--emit-c", action="store_true")
    args = parser.parse_args()
    build = args.build_dir.resolve()
    sources = [v.resolve() for v in args.source] if args.source else [
        ROOT / "examples/targets.vey", ROOT / "examples/ten/quarry.vey",
        ROOT / "tests/atlas/suite.vey", build / "compiler.vey"]
    if not 3 <= args.rounds <= 1000:
        parser.error("Choose between 3 and 1000 rounds.")
    cc = shlex.split(os.environ.get("CC", "cc")) + [
        "-O2", "-std=c11", "-ffp-contract=off", "-fno-math-errno"]
    for ext in ["c", "wasm"]:
        if digest(build / ("veyra." + ext)) != digest(build / ("rebuilt." + ext)):
            raise ValueError("Run make verify before profiling.")
    data = {"schema": 1, "sourceSHA256": digest(build / "compiler.vey"),
            "system": [platform.system(), platform.release(), platform.machine()],
            "cc": run([*cc[:1], "--version"]).splitlines()[0],
            "target": "C11" if args.emit_c else "Wasm", "warmupBatches": 2}
    with tempfile.TemporaryDirectory(prefix="veyra-profile-") as tmp:
        folder = Path(tmp)
        probes(folder, build, cc)
        data["inputs"] = measure(folder, build, sources, 2 if args.emit_c else 0, args.rounds)
    if args.output:
        args.output.write_text(json.dumps(data, indent=2) + "\n")


if __name__ == "__main__":
    main()
