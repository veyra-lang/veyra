"""Verify integer boundary reductions against the checked C emitter, byte for byte."""
import argparse
import collections
import hashlib
import json
import os
from pathlib import Path
import struct
import subprocess as sp
import tempfile

SOURCE = Path(__file__).resolve().parent / "optimizer" / "boundary.vey"
POSITIVE = {"scheduling", "routeCost", "lag", "dynamic", "unconditional",
            "rebate", "cheapest", "variableStart", "nestedTest", "closest"}
TRIALS = 192
DRIVER = r"""
static uint32_t mix(uint32_t x) {
    return (x ^ (x >> 13)) * UINT32_C(2654435761);
}

static uint32_t state;
static void load(void *p, size_t n, unsigned trial) {
    unsigned char *ptr = p;
    for (size_t j = 0; j < n; j++) {
        state = mix(state + 37);
        ptr[j] = trial % 7 == 0 ? 0 : trial % 7 == 1 ? 255 :
            trial % 7 == 2 ? (j % 4 == 3 ? 128 : 0) : (unsigned char)state;
    }
}

static void invoke(unsigned i, unsigned trial) {
    state = mix(trial + 13u + i * 137u);
    for (size_t j = 0; j < vy_columns(); j++)
        load(vy_column(j), sizes[j], trial);
    load(vy_global(0), sizeof(I), trial);
    RESET_BUDGET
    I arg = trial < 128 ? (I)trial : (trial & 1) ?
        INT32_MAX - (I)(trial / 2 - 64) : INT32_MIN + (I)(trial / 2 - 64);
    volatile I out = 0;
    trap = 0;
    if (setjmp(escaped) == 0)
        out = cases[i](arg);
    I answer = out;
    fwrite(&trap, sizeof(I), 1, stdout);
    fwrite(&answer, sizeof(I), 1, stdout);
    for (size_t j = 0; j < vy_columns(); j++)
        fwrite(vy_column(j), 1, sizes[j], stdout);
    for (size_t j = 0; j < vy_globals(); j++)
        fwrite(vy_global(j), sizeof(I), 1, stdout);
}

int main(void) {
    if (vy_columns() != sizeof(sizes) / sizeof(*sizes) || vy_globals() != N_GLOBALS)
        return 2;
    for (unsigned i = 0; i < sizeof(cases) / sizeof(*cases); i++)
        for (unsigned j = 0; j < N_TRIALS; j++)
            invoke(i, j);
    return ferror(stdout);
}
"""


def ensure(ok, detail):
    if not ok:
        raise AssertionError(detail)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def probe(work, args, compiler, extra, names, sizes, budget):
    unit, exe = work / "probe.c", work / "probe"
    sp.run([compiler, "build", SOURCE, "--module-c", *extra, "-o", unit], check=True)
    code = unit.read_text()
    if extra:
        ensure("I fold=" not in code, ("unexpected replacement", extra))
    # Rejoin the harness from the terminal trap handler. Leave every
    # generated check, effect before the trap and diagnostic intact.
    stop = r'fprintf(stderr,"Veyra trap %d\n",n);exit(1);'
    ensure(code.count(stop) == 1, "The native trap handler changed")
    prefix = "#include <setjmp.h>\n#include <stdint.h>\nstatic jmp_buf escaped;\nstatic int32_t trap;\n"
    body = code.replace(stop, stop.replace("exit(1);", "trap=n;longjmp(escaped,1);"))
    tables = ("\nstatic I (*const cases[])(I) = {" + ",".join("vx_" + f for f in names) + "};\n"
              "static const size_t sizes[] = {" + ",".join(map(str, sizes)) + "};\n")
    reset = f"vy_depth=0; vy_fuel={budget};" if budget else ""
    driver = (DRIVER.replace("N_TRIALS", str(TRIALS)).replace("RESET_BUDGET", reset)
              .replace("N_GLOBALS", "2" if budget else "1"))
    unit.write_text(prefix + body + tables + driver)
    sp.run([args.cc, "-std=c11", "-O3", "-ffp-contract=off", "-fno-math-errno",
            *args.cflag, unit, "-lm", "-o", exe], check=True)
    raw = sp.run([exe], capture_output=True, check=True, timeout=90)
    return raw.stdout, raw.stderr


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    parser.add_argument("--reference", type=Path, help="Additional unmodified compiler driver")
    parser.add_argument("--cc", default=os.environ.get("CC", "cc"))
    parser.add_argument("--cflag", action="append", default=[])
    parser.add_argument("--json", action="store_true", help="Include per-function observations")
    args = parser.parse_args()
    compiler = (args.build_dir / "veyra").resolve()
    data = json.loads(sp.check_output([compiler, "inspect", SOURCE, "--native"]))
    sizes = [item["bytes"] for item in data["arrays"]]
    ensure([g["ty"] for g in data["globals"]] == ["int"], "Unexpected globals")
    names = [f["name"] for f in data["functions"]]
    positive = {f["fn"] for f in data["optimizations"] if f["kind"] == "native-boundary-extrema"}
    ensure(positive == POSITIVE, ("lowering changed", positive ^ POSITIVE))
    ensure(len(names) >= 40, "Missing control functions")
    profiles = []
    with tempfile.TemporaryDirectory() as tmp:
        for budget in (0, 17):
            options = ["--budget", str(budget)] if budget else []
            builds = [("checked", compiler, ["--no-opt", *options]), ("release", compiler, options)]
            if args.reference:
                builds.append(("reference", args.reference.resolve(), options))
            width = 8 + sum(sizes) + (8 if budget else 4)
            expected = None
            for name, tool, flags in builds:
                raw, errors = probe(Path(tmp), args, tool, flags, names, sizes, budget)
                ensure(len(raw) == TRIALS * len(names) * width, ("invalid record count", name))
                if expected is not None:
                    if raw != expected[0]:
                        pos = next(i for i, pair in enumerate(zip(raw, expected[0])) if pair[0] != pair[1])
                        ensure(False, (name, names[pos // width // TRIALS], pos // width % TRIALS, pos % width))
                    ensure(errors == expected[1], ("trap diagnostic", name))
                else:
                    expected = raw, errors
                traces = {}
                for i, fn in enumerate(names):
                    block = raw[i * TRIALS * width:(i + 1) * TRIALS * width]
                    codes = collections.Counter(struct.unpack_from("=i", block, j * width)[0]
                                                for j in range(TRIALS))
                    traces[fn] = {"codes": dict(codes), "sha256": digest(block)}
                if budget == 0:
                    for fn, code in (("readTrap", 1), ("partialTrap", 2), ("divideOverflow", 2),
                                     ("destinationTrap", 1), ("trapOrder", 1), ("remainderTrap", 2)):
                        ensure(code in traces[fn]["codes"], ("expected trap", fn))
                    for fn in POSITIVE | {"maskedTrap", "noRead", "maskedStart", "inverted"}:
                        ensure(traces[fn]["codes"] == {0: TRIALS}, ("unexpected trap", fn))
                else:
                    ensure(3 in traces["scheduling"]["codes"], "Missing budget trap")
                profiles.append({"name": name, "budget": budget, "visibleBytesPerCall": width - 8,
                                 "bytes": len(raw), "sha256": digest(raw), "traps": len(errors.splitlines()),
                                 "stderr": digest(errors), "cases": traces})
    if args.json:
        print(json.dumps({"seeds": TRIALS, "functions": len(names), "callsPerProfile": TRIALS * len(names),
                          "positive": sorted(positive), "negative": sorted(set(names) - positive),
                          "flags": args.cflag, "profiles": profiles}, indent=2))
    else:
        for record in profiles:
            if record["name"] == "release":
                print(f"Budget {record['budget']}, {TRIALS * len(names)} native boundary calls, "
                      f"{record['bytes']} bytes and {record['traps']} traps matched")


if __name__ == "__main__":
    main()
