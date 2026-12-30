"""Verify descending integer groups, raw memory, wrapped values and traps."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import struct
import subprocess as sp
import tempfile

SOURCE = Path(__file__).parent / "optimizer" / "reverse.vey"
POSITIVE = {"echo", "erosion", "stamp", "stencil", "trail", "fade", "zeroGap",
            "signedDistance", "strictEdge", "firstRead", "staticThreshold"}
LANES = "#if defined(__AVX2__)\n{enum{L=16};"
WIDE = "#if defined(__AVX512F__)\n{enum{W=4*L};"
HOST = r"""
static void invoke(unsigned id, I key) {
    for (U j=0; j<vy_columns(); ++j) {
        unsigned char *p = vy_column(j);
        for (size_t n=0; n<sizes[j]; ++n)
            p[n] = (unsigned char)((U)key ^ (n*157u + j*71u));
    }
    I *frame = vy_column(0);
    for (U j=0; j<137; ++j) frame[j]=(I)((U)key ^ (j*UINT32_C(2654435761)));
    memcpy(vy_global(0), &key, sizeof key);
    RESET_BUDGET
    volatile I answer = 0;
    trap = 0;
    if (setjmp(escaped) == 0) answer = cases[id](key);
    I observed = answer;
    fwrite(&trap, sizeof(I), 1, stdout);
    fwrite(&observed, sizeof(I), 1, stdout);
    for (size_t j=0; j<vy_columns(); ++j)
        fwrite(vy_column(j), 1, sizes[j], stdout);
    for (size_t j=0; j<vy_globals(); ++j)
        fwrite(vy_global(j), sizeof(I), 1, stdout);
}

int main(void) {
    if (vy_columns()!=sizeof(sizes)/sizeof(*sizes) || vy_globals()!=N_GLOBALS) return 2;
    for (unsigned id=0; id<sizeof(cases)/sizeof(*cases); ++id)
        for (unsigned n=0; n<sizeof(seeds)/sizeof(*seeds); ++n)
            invoke(id, seeds[n]);
    return ferror(stdout);
}
"""


def require(ok, detail):
    if not ok:
        raise AssertionError(detail)


def inputs():
    # Visit every tail length, including shifts shorter than a group.
    for length in range(1, 138):
        lo = min((length*7) % 29, 137-length)
        d = (length*5) % (lo+1)
        yield (length+lo-1) | (lo << 8) | (d << 16)
    for n in (0, 1, 2, 3, 4, 5, 7, 8, 9, 15, 16, 17, 19, 20, 31, 32, 33,
              63, 64, 65, 78, 79, 80, 95, 96, 99, 100, 115, 127, 136, 137, 255):
        yield n
        yield -n-1
    for hi, lo, gap in [(1, 2, 99), (255, 254, 250), (136, 0, 1), (132, 2, 91),
                        (132, 53, 54), (130, 77, 77), (124, 197, 50), (131, 0, 150)]:
        yield hi | (lo << 8) | (gap << 16)
    yield -2147483648
    yield 2147483647


def wrap(x):
    return (x + 2**31) % 2**32 - 2**31


def oracle(fn, key, record):
    if fn not in {"echo", "signedDistance"}:
        return
    frame = [wrap(key ^ (i*2654435761)) for i in range(137)]
    if fn == "echo":
        high, low, gap, scale = key & 255, (key >> 8) & 255, (key >> 16) & 255, 29
    else:
        high, low, gap, scale = 100, 19, key, 1
    failed = False
    while high >= low:
        at = wrap(high-gap)
        if not (0 <= high < len(frame) and 0 <= at < len(frame)):
            failed = True
            break
        frame[high] = wrap(frame[high]+frame[at]*scale)
        high -= 1
    status, result = struct.unpack_from("=ii", record)
    require((status, result) == ((1, 0) if failed else (0, high)), (fn, key, status, result))
    require(struct.unpack_from("=137i", record, 8) == tuple(frame), (fn, key, "ordered cells"))


def probe(work, args, compiler, extra, names, sizes, budget, seeds, lanes):
    unit, exe = work / "probe.c", work / "probe"
    sp.run([compiler, "build", SOURCE, "--module-c", *extra, "-o", unit], check=True)
    code = unit.read_text()
    expected = len(POSITIVE) if not extra and compiler == args.compiler else 0
    require(code.count(LANES) == expected, ("group count", code.count(LANES), extra))
    require(code.count(WIDE) == expected, ("wide group count", code.count(WIDE), extra))
    if lanes:
        width = 16 if lanes == 64 else lanes
        code = code.replace(LANES, "#if 1\n{enum{L=" + str(width) + "};")
        code = code.replace(WIDE, "#if " + str(int(lanes == 64)) + "\n{enum{W=4*L};")
    # Change only the terminal exit to let the test inspect every byte after a fault.
    stop = r'fprintf(stderr,"Veyra trap %d\n",n);exit(1);'
    require(code.count(stop) == 1, "The native trap handler changed")
    prefix = "#include <stdint.h>\n#include <setjmp.h>\nstatic jmp_buf escaped;\nstatic int32_t trap;\n"
    body = code.replace(stop, stop.replace("exit(1);", "trap=n;longjmp(escaped,1);"))
    tables = ("\nstatic I (*const cases[])(I) = {" + ",".join("vx_" + f for f in names) + "};\n"
              "static const size_t sizes[] = {" + ",".join(map(str, sizes)) + "};\n"
              "static const I seeds[] = {" + ",".join(map(str, seeds)) + "};\n")
    reset = f"vy_depth=0; vy_fuel={budget};" if budget else ""
    driver = HOST.replace("N_GLOBALS", "2" if budget else "1").replace("RESET_BUDGET", reset)
    unit.write_text(prefix + body + tables + driver)
    sp.run([args.cc, "-std=c11", "-O3", "-ffp-contract=off", "-fno-math-errno",
            *args.cflag, unit, "-lm", "-o", exe], check=True)
    result = sp.run([exe], capture_output=True, check=True, timeout=90)
    require(b"runtime error" not in result.stderr, result.stderr[:200])
    return result.stdout, result.stderr


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    parser.add_argument("--reference", type=Path)
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--cflag", action="append", default=[])
    parser.add_argument("--widths", action="store_true", help="Also test all portable group widths")
    parser.add_argument("--json", action="store_true", help="Include per-function observations")
    args = parser.parse_args()
    args.compiler = (args.build_dir / "veyra").resolve()
    data = json.loads(sp.check_output([args.compiler, "inspect", SOURCE, "--native"]))
    actual = {f["fn"] for f in data["optimizations"] if f["kind"] == "native-reverse-groups"}
    require(actual == POSITIVE, sorted(actual ^ POSITIVE))
    names = [f["name"] for f in data["functions"]]
    require(set(names) > POSITIVE, "Missing ordered controls")
    sizes = [item["bytes"] for item in data["arrays"]]
    require([g["ty"] for g in data["globals"]] == ["int"], "Unexpected globals")
    seeds = list(inputs())
    reports = []
    with tempfile.TemporaryDirectory(prefix="reverse-test-") as tmp:
        work = Path(tmp)
        for budget in (0, 17):
            options = ["--budget", str(budget)] if budget else []
            profiles = [("scalar", args.compiler, [*options, "--no-opt"], 0),
                        ("release", args.compiler, options, 0)]
            if args.reference:
                profiles.append(("previous", args.reference.resolve(), options, 0))
            if args.widths and not budget:
                profiles.extend((str(width), args.compiler, options, width) for width in (4, 8, 16, 64))
            width = 12 + sum(sizes) + (4 if budget else 0)
            for label, compiler, flags, lanes in profiles:
                raw, errors = probe(work, args, compiler, flags, names, sizes, budget, seeds, lanes)
                require(len(raw) == width*len(seeds)*len(names), (label, len(raw)))
                if label == "scalar":
                    reference, messages = raw, errors
                    faults = {}
                    for j, fn in enumerate(names):
                        codes = Counter()
                        for k, key in enumerate(seeds):
                            at = (j*len(seeds)+k)*width
                            codes[struct.unpack_from("=i", raw, at)[0]] += 1
                            if not budget:
                                oracle(fn, key, raw[at:at+width])
                        faults[fn] = codes
                    if not budget:
                        require(1 in faults["echo"] and 1 in faults["signedDistance"], faults)
                        require(2 in faults["checkedDivide"], faults["checkedDivide"])
                        require(faults["zeroGap"] == {0: len(seeds)}, faults["zeroGap"])
                    else:
                        require(3 in faults["fade"], faults["fade"])
                if raw != reference:
                    index = next(i for i, pair in enumerate(zip(raw, reference)) if pair[0] != pair[1])
                    n = index // width
                    raise AssertionError((label, names[n//len(seeds)], seeds[n % len(seeds)], index % width))
                require(errors == messages, (label, "trap messages"))
                reports.append(dict(profile=label, budget=budget, bytes=len(raw),
                                    sha256=hashlib.sha256(raw).hexdigest(),
                                    messages=hashlib.sha256(errors).hexdigest(),
                                    traps=len(errors.splitlines()), faults=faults))
    if args.json:
        print(json.dumps(dict(cases=len(names), optimized=len(POSITIVE), seeds=len(seeds),
                              callsPerProfile=len(names)*len(seeds), profiles=reports), sort_keys=True))
    else:
        for report in reports:
            if report["profile"] == "release":
                print(f"Budget {report['budget']}, {len(names)*len(seeds)} reverse calls, "
                      f"{report['bytes']} bytes and {report['traps']} traps matched")


if __name__ == "__main__":
    main()
