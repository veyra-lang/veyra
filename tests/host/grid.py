"""Compare every returned value, failure, global and byte of two integer grids.

Uses the native compiler, a C11 toolchain and Python's standard library.
Pass --sanitize to also check generated C with Wasmtime, ASan and UBSan.
"""
from pathlib import Path
import argparse
import json
import re
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "optimizer/grids.vey"
HARNESS = r"""
#include "grid.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef int (*action)(vy_state *, int32_t, int32_t *);
static const action methods[] = { _METHODS_ };

static uint32_t series;
static uint32_t next(void) {
    series = series * 1664525u + 1013904223u;
    return series;
}

static void record(const void *p, size_t n) {
    if (!p || fwrite(p, 1, n, stdout) != n) exit(5);
}

int main(int argc, char **argv) {
    if (argc > 1) return puts(vy_manifest()) < 0;
    vy_state *state = vy_new();
    if (!state) return 1;
    const int32_t edge[] = {INT32_MIN, INT32_MAX, -1, 0, 1, 31, 32, -32768};
    const int bytes = 357 * sizeof(int32_t);
    for (uint32_t t = 0; t < 512; ++t) {
        series = t;
        // The small seeds include all 16 pivot slots in matching and disjoint rows.
        int32_t seed = t < 8 ? edge[t] : t < 256 ? (int32_t)t : (int32_t)next();
        for (size_t j = 0; j < sizeof methods / sizeof methods[0]; ++j) {
            vy_reset(state);
            for (int k = 0; k < 2; ++k) {
                size_t size = 0;
                int32_t *p = vy_buffer(state, k ? "layer" : "plane", &size);
                if (!p || size != (size_t)bytes) return 2;
                for (int i = 0; i < 357; ++i) {
                    switch (t % 8) {
                    case 0: p[i] = edge[i % 8]; break;
                    case 1: p[i] = 0; break;
                    case 2: p[i] = seed; break;
                    case 3: p[i] = -1; break;
                    case 4: p[i] = (int32_t)(next() >> 27); break;
                    default: p[i] = (int32_t)next(); break;
                    }
                }
            }
            int32_t answer = 1234567;
            int32_t failed = methods[j](state, seed, &answer);
            if (failed && answer != 1234567) return 3;
            record(&failed, 4);
            record(&answer, 4);
            record(vy_global(state,"cursor"), 4);
            record(vy_global(state,"value"), 4);
            record(vy_buffer(state,"plane",NULL), bytes);
            record(vy_buffer(state,"layer",NULL), bytes);
        }
    }
    vy_free(state);
    return 0;
}
"""


def run(compiler, cc, sanitize):
    names = re.findall(r"^pub fn (\w+)\(", SOURCE.read_text(), re.M)
    code = HARNESS.replace("_METHODS_", ", ".join("vy_call_" + s for s in names))
    flags = ["-O3", "-std=c11", "-ffp-contract=off"]
    if sanitize:
        from optimizer import Compiler
        host = Compiler(compiler.with_suffix(".wasm"))
        flags.extend(["-fsanitize=undefined,address", "-fno-sanitize-recover=all"])
    with tempfile.TemporaryDirectory() as work:
        path = Path(work)
        (path / "compare.c").write_text(code)
        for args in (["--no-opt"], [], ["--scalar"], ["--budget", "150"], ["--budget", "150", "--no-opt"]):
            if sanitize:
                budget = 150 if "--budget" in args else 0
                level = 0 if "--no-opt" in args else 1 if "--scalar" in args else 2
                data = host.build(SOURCE.read_text(), level, budget, 6)
                cut = host.vm["headerOffset"](host.store)
                if not 0 < cut < len(data):
                    raise ValueError("Missing header")
                (path / "grid.h").write_bytes(data[cut:])
                (path / "grid.c").write_bytes(data[:cut])
                module = "grid.c"
            else:
                module = "grid.a"
                subprocess.run([compiler, "build", SOURCE, "--lib", *args, "-o", module],
                               cwd=work, check=True)
            out = path / "check"
            subprocess.run([cc, *flags, "compare.c", module, "-o", out, "-lm"],
                           cwd=work, check=True)
            info = json.loads(subprocess.check_output([out, "abi"]))
            plans = {(o["fn"], o["kind"]) for o in info["optimizations"]}
            required = {
                ("neighbours", "native-affine-neighbours"),
                ("symmetries", "native-affine-neighbours"),
                ("refresh", "native-conditional-write"),
                ("prefix", "native-modular-prefix"),
                ("pivot", "native-pivot-update"),
                ("flipped", "native-pivot-update"),
                ("products", "i32x4-columns"),
            }
            if not args and not required <= plans:
                raise ValueError(f"Missing native plans {required-plans}")
            if args and plans & required:
                raise ValueError(f"Unexpected transformation {args}")
            if ("badMask","native-modular-prefix") in plans or any(
                (name,"native-conditional-write") in plans for name in ("dependent","mayTrap")
            ):
                raise ValueError("An unproved array access was reordered")
            values = subprocess.check_output([out])
            stride = (4 + 357 * 2) * 4
            if len(values) != stride * 512 * len(names):
                raise ValueError("Short output")
            if args == ["--no-opt"] or args == ["--budget", "150"]:
                baseline = values
            elif values != baseline:
                at = next(i for i, (a, b) in enumerate(zip(values, baseline)) if a != b)
                index, offset = divmod(at, stride)
                trial, case = divmod(index, len(names))
                raise ValueError((names[case], "trial", trial, "byte", offset, args))
            print(args, len(values)//stride, "snapshots", len(values), "bytes")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--build-dir", type=Path, default=Path("build"))
    p.add_argument("--cc", default="cc")
    p.add_argument("--sanitize", action="store_true")
    args = p.parse_args()
    run((args.build_dir / "veyra").resolve(), args.cc, args.sanitize)
