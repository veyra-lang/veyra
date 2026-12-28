"""Verify the ten worked lessons and the deliberately incorrect ticket edit.

    make verify
    python3 -B tests/host/ten.py --build-dir build

Each example is an earlier unit in an actual --with build. The host links
all eleven archives together. This suite needs no npm or Wasm runtime.
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[2]
LESSONS = ROOT / "examples" / "ten"

# First result from the source default, then the explicit input and result.
# A changed test in tickets-wrong.vey passes its own check but must differ
# from the protected four-ticket answer.
CASES = {
    "arch": (7328, "1.0", 6544),
    "damping": (0.05867971, "0.0", 1.0),
    "flight": (96, "-0.6", 96),
    "jump": (33, "0", 0),
    "lamps": (0.12544, "", 0.12544),
    "quarry": (153, "1", 6),
    "replay": (12, "true", 0),
    "samples": (0, "420", 255),
    "tickets": (72, "", 72),
    "tickets-wrong": (22, "", 22),
    "wire": (41, "0", 42),
}


def ensure(ok, data):
    if not ok:
        raise AssertionError(data)


def host_check(prefix, expected, other):
    if isinstance(expected, float):
        ctype = "float"
        first = f"fabs((double)x - {expected}) <= 1e-6"
        edited = f"fabs((double)y - {other}) <= 1e-6"
    else:
        ctype = "int32_t"
        first = f"x == {expected}"
        edited = f"y == {other}"
    return f"""
    {{
        {prefix}_state *a = {prefix}_new(), *b = {prefix}_new();
        CHECK(a && b);
        int32_t *count = {prefix}_global(a, "probeCalls");
        int32_t *other = {prefix}_global(b, "probeCalls");
        CHECK(count && other && !*count && !*other);
        {ctype} x, y;
        CHECK(!{prefix}_call_probeDefault(a, &x) && {first});
        CHECK(*count == 1 && !*other);
        CHECK(!{prefix}_call_probeExplicit(b, &y) && {edited});
        CHECK(*count == 1 && *other == 1);
        {prefix}_reset(a);
        CHECK(!*count && *other == 1);
        CHECK(!{prefix}_call_probeDefault(a, &x) && {first});
        {prefix}_free(a);
        {prefix}_free(b);
        puts({prefix}_manifest());
    }}
"""


def check(options, directory):
    driver = (options.build_dir / ("veyra.exe" if os.name == "nt" else "veyra")).resolve()
    tools = ["--cc", options.cc] if os.name == "nt" else []
    if os.name == "nt" and options.ar:
        tools.extend(["--ar", options.ar])

    def run(*args):
        return subprocess.run([driver, *args], cwd=directory, check=True,
                              stdout=subprocess.PIPE, timeout=120).stdout

    found = {p.stem for p in LESSONS.glob("*.vey")}
    ensure(found == set(CASES), ("Update the lesson fixtures", found ^ set(CASES)))
    headers = ["#include <stdio.h>", "#include <math.h>"]
    archives = []
    calls = []
    tests = 0
    units = directory / "shared definitions.vey"
    units.write_text("const PROBE_STEP = 1", encoding="utf-8")
    for i, (name, (expected, argument, edited)) in enumerate(CASES.items()):
        prefix = f"lesson_{i}"
        earlier = LESSONS / f"{name}.vey"
        wrapper = directory / "call_λ.vey"
        ty = "real" if isinstance(expected, float) else "int"
        wrapper.write_text(f"""state probeCalls = 0
pub fn probeDefault() -> {ty} {{
    probeCalls += PROBE_STEP
    return main()
}}
pub fn probeExplicit() -> {ty} {{
    probeCalls += PROBE_STEP
    return main({argument})
}}
""", encoding="utf-8")
        args = [wrapper, "--with", units, "--with", earlier]
        results = json.loads(run("test", *args, "--json", *tools[:2]))
        ensure(results["ok"] and results["passed"] == results["total"] > 0, (name, results))
        tests += results["passed"]
        archive = prefix + ".a"
        run("build", *args, "--lib", "--prefix", prefix, "-o", archive, *tools)
        headers.append(f'#include "{prefix}.h"')
        archives.append(archive)
        calls.append(host_check(prefix, expected, edited))
    main = "\n".join(headers) + """
#define CHECK(value) do { if (!(value)) { fprintf(stderr, "line %d: %s\\n", __LINE__, #value); return 1; } } while (0)
int main(void) {
""" + "".join(calls) + "    return 0;\n}\n"
    (directory / "host.c").write_text(main, encoding="utf-8")
    exe = directory / "lessons.exe"
    cc = [options.cc, "cc"] if Path(options.cc).stem.lower() == "zig" else [options.cc]
    subprocess.run([*cc, "-std=c11", "host.c", *archives, "-lm", "-o", exe],
                   cwd=directory, check=True, timeout=120)
    output = subprocess.run([exe], cwd=directory, check=True, stdout=subprocess.PIPE,
                            timeout=60).stdout.splitlines()
    ensure(len(output) == len(CASES), len(output))
    for i, data in enumerate(output):
        meta = json.loads(data)
        library = meta["library"]
        prefix = f"lesson_{i}"
        ensure(library["prefix"] == prefix and library["abi"] == 1, prefix)
        names = {r["name"]: r["cName"] for r in library["functions"]}
        for public in ("main", "probeDefault", "probeExplicit"):
            ensure(names[public] == prefix + "_call_" + public, names)
        if list(CASES)[i] == "lamps":
            ensure([k["name"] for k in meta["compute"]] == ["slide", "light"], prefix)
            ensure(all(k["range"]["rows"] == 65539 for k in meta["compute"]), prefix)
            ensure(meta["flows"][0]["name"] == "frame", prefix)
    return {"lessons": 10, "intentionalWrongEdits": 1, "sourceTests": tests,
            "linkedArchives": len(archives), "independentStates": 2 * len(archives),
            "answers": 3 * len(archives)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--ar")
    with tempfile.TemporaryDirectory(prefix="veyra-ten-") as work:
        print(json.dumps(check(parser.parse_args(), Path(work))))
