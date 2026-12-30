"""Differential checks for previous-store forwarding in C11 and Wasm.

Run with Python 3.10+ and Wasmtime after make verify. All generated
programs use the host-independent compiler and the same seeded buffers.
"""
from pathlib import Path
import argparse
import json
import random
import shlex
import struct
import subprocess as sp
import tempfile

import wasmtime as wasm

import debug

from optimizer import Compiler, ensure

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "forwarding.vey"
POSITIVE = set("""
minimum twoUses compound twiceStride backward lanes narrow f32 f64
conditionalSeed zeroOrigin readThrough nested highWrap wrapThroughZero
checkedOrder checkedBeforeDivision tailTrap overflowTrap endCall shifted mixedDistances shortCircuit
baseSlot negativeBase localReverse realBits doubleBits
""".split())
LOW = -(1 << 31)
HIGH = (1 << 31) - 1


def variants(seed, count):
    rng = random.Random(seed)
    for i in range(count):
        stride = rng.choice([-3, -2, -1, 1, 2, 3])
        base = rng.randrange(3, 10) if stride > 0 else rng.randrange(28, 38)
        origin = rng.choice(["lo", "0", "1"])
        source = f"path[{stride}*i+{base-stride}]"
        current = f"path[i*{stride}+{base}]"
        term = source
        for _ in range(rng.randint(1, 5)):
            operand = rng.choice([source, current, "cost[i]", "k", "i*7", "shortCost[i]"])
            op = rng.choice(["min", "max", "+", "-", "*", "&", "^", ">>", ">>>", "%", "/"])
            if op in ("min", "max"):
                term = f"{op}({term}, {operand})"
            elif op in ("%", "/"):
                term = f"({term} {op} ({operand} | 1))"
            else:
                term = f"({term} {op} {operand})"
        if i % 4 == 1:
            term = f"(i & 3) == 1 ? cost[i] : {term}"
        if i % 4 == 2:
            term = f"cost[({term}) & 31]"
        update = rng.choice(["=", "+=", "^=", "-="])
        limit = rng.choice(["..", "..="])
        yield f"""
pub fn stream{i}(lo: int, n: int, k: int) -> int {{
    for i in {origin}{limit}n {{
        {current} {update} {term}
    }}
    return path[{base}]
}}
"""


def inputs(seed):
    # Include empty and singleton ranges, a nonzero seed after a trap,
    # inclusive INT_MAX, and two competing first traps on the same row.
    yield from [(1, 41, -1), (0, 0, 0), (1, 0, 0), (0, 2, 0), (0, 2, 1),
                (1, 42, 41), (0, 41, 13), (13, 30, 13), (-1, 5, -1),
                (LOW, LOW, 2), (LOW, LOW+9, 3), (HIGH, HIGH, HIGH),
                (1, HIGH, 13), (2, 37, LOW), (1, 41, HIGH), (41, 41, 1)]
    for i in range(0, 45, 2):
        yield (i % 6, i, 257-i)
    rng = random.Random(seed)
    for _ in range(24):
        yield (rng.randint(-3, 44), rng.randint(-7, 47), rng.randint(LOW, HIGH))


def memory(rng, columns, size, name):
    cell = bytearray(rng.randbytes(size))
    struct.pack_into("<i", cell, 0, LOW)
    for col in columns:
        if col["ty"] in ("real", "double"):
            width = col["bytes"] // col["size"]
            fmt = "<f" if width == 4 else "<d"
            for j in range(col["size"]):
                v = rng.choice([-0.0, 1.0, -0.5, 1.e-37, rng.uniform(-65536, 65536)])
                struct.pack_into(fmt, cell, col["offset"] + j*width, v)
            if name in ("realBits", "doubleBits"):
                # Preserve a specific NaN payload through a pure transfer.
                pattern = 0xffc24681 if width == 4 else 0xfff8abcdef012345
                cell[col["offset"]:col["offset"]+width] = pattern.to_bytes(width, "little")
    return bytes(cell)


# Only instrument terminal faults and first failed index checks. Keep
# all expressions, storage, branch order and generated guards unchanged.
PREFIX = """
#include <setjmp.h>
static jmp_buf failed;
static int trapped, bad, width;
"""
DRIVER = """
static I (*const fns[])(I,I,I) = {FUNCTIONS};
static const size_t starts[] = {OFFSETS}, lengths[] = {SIZES};
static unsigned char data[TOTAL];
static I answer;
static void invoke(I *args){
    trapped=bad=width=answer=0;
    for(size_t j=0;j<vy_columns();j++)
        memcpy(vy_column(j),data+starts[j],lengths[j]);
    if(!setjmp(failed))answer=fns[args[0]](args[1],args[2],args[3]);
    I result[]={trapped,answer,bad,width};
    fwrite(result,sizeof result,1,stdout);
    for(size_t j=0;j<vy_columns();j++)
        memcpy(data+starts[j],vy_column(j),lengths[j]);
    fwrite(data,sizeof data,1,stdout);
}
int main(void){
    I args[4];
    while(fread(args,sizeof args,1,stdin)==1){
        if(fread(data,sizeof data,1,stdin)!=1)return 2;
        invoke(args);
    }
    return ferror(stdout);
}
"""


def native(args, folder, code, names, columns, size, payload):
    trap = r'fprintf(stderr,"Veyra trap %d\n",n);exit(1);'
    guard = "if((U)a>=n)stop(1);"
    ensure(code.count(trap) == 1 and code.count(guard) == 1, "The bounds runtime changed")
    body = code.replace(trap, "trapped=n;longjmp(failed,1);")
    body = body.replace(guard, "if((U)a>=n){bad=a;width=n;stop(1);}")
    driver = DRIVER.replace("FUNCTIONS", ",".join("vx_" + n for n in names))
    driver = driver.replace("TOTAL", str(size))
    for label, key in [("SIZES", "bytes"), ("OFFSETS", "offset")]:
        driver = driver.replace(label, ",".join(str(c[key]) for c in columns))
    unit, exe = folder / "test.c", folder / "test"
    unit.write_text(PREFIX + body + driver)
    sp.run([*shlex.split(args.cc), "-std=c11", "-O2", "-ffp-contract=off",
            str(unit), "-lm", "-o", str(exe)], check=True)
    return sp.check_output([exe], input=payload)


def observe(store, vm, name, params, before):
    mem = vm["memory"]
    mem.write(store, before)
    try:
        answer = vm[name](store, *params)
        status = 0
    except wasm.Trap as exc:
        status = {wasm.TrapCode.UNREACHABLE: 1, wasm.TrapCode.INTEGER_DIVISION_BY_ZERO: 2,
                  wasm.TrapCode.INTEGER_OVERFLOW: 2}[exc.trap_code]
        answer = 0
    return status, answer, bytes(mem.read(store, 0, len(before)))


def oracle(name, params, before, output, status, bad, width, offsets):
    lo, n, k = params
    if name == "minimum":
        words = list(struct.unpack_from("<41i", before))
        costs = struct.unpack_from("<41i", before, offsets["cost"])
        for i in range(1, min(n, 41)):
            value = LOW if words[i-1] == HIGH else words[i-1]+1
            words[i] = min(value, costs[i])
        ensure(tuple(words) == struct.unpack_from("<41i", output), ("minimum", params))
        ensure(status == int(n > 41), ("empty or excessive bound", params))
    elif name in ("realBits", "doubleBits"):
        pos, cell = (offsets["single"], 4) if name == "realBits" else (offsets["wide"], 8)
        prefix = max(1, min(n, 41))
        ensure(output[pos:pos+cell*prefix] == before[pos:pos+cell]*prefix, ("bit transfer", params))
    elif name == "narrow":
        pos = offsets["bytes"]
        expected = bytearray(before[pos:pos+41])
        for i in range(1, min(n, 41)):
            expected[i] = ((expected[i-1] >> 1) + k) & 255
        ensure(expected == output[pos:pos+41], ("byte truncation", params))
    elif name == "checkedOrder" and (lo, n, k) == (0, 2, 0):
        ensure(status == 2, "Division precedes the invalid seed")
    elif name == "checkedOrder" and (lo, n, k) == (0, 2, 1):
        ensure((status, bad, width) == (1, -1, 41), "Fail at the original seed")
    elif name == "checkedBeforeDivision" and (lo, n, k) == (13, 30, 13):
        ensure((status, bad, width) == (1, 13, 13), "A shorter RHS fails first")
    elif name == "overflowTrap" and (lo, n, k) == (1, 41, -1):
        ensure(status == 2, "Signed division overflow")
    elif name == "aliasCall" and n > 1:
        ensure(struct.unpack_from("<i", output)[0] == 9, "Aliased mutation was lost")


def callbacks(vm):
    # A host math function may write into an exported array. Even an
    # apparently harmless import before the predecessor read is a barrier.
    src = """buffer values: int[8]
pub fn step(n: int) -> int {
    for i in 1..n {
        values[i] = int(sin(double(i))) + values[i-1]
    }
    return values[6]
}
"""
    meta = json.loads(vm.build(src, 2, target=4))
    ensure(not any(p["kind"] == "forward-stores" for p in meta["optimizations"]), "Call barrier")
    for level in (0, 1, 2):
        module = wasm.Module(vm.engine, vm.build(src, level))
        def update(i):
            mem.write(vm.store, struct.pack("<i", 100 + int(i)), (int(i)-1)*4)
            return 0.0
        imports = [wasm.Func(vm.store, item.type, update) for item in module.imports]
        program = wasm.Instance(vm.store, module, imports).exports(vm.store)
        mem = program["memory"]
        ensure(program["step"](vm.store, 7) == 106, "Host mutation was hidden")


def locations(vm, source):
    files = [("forwarding.vey", source)]
    code = debug.build(vm, files, 2)
    for name, args, expected, index, left, right in [
        ("checkedOrder", [0, 2, 0], "/", 0, 0, 0),
        ("checkedOrder", [0, 2, 1], "path", 0, -1, 41),
        ("checkedBeforeDivision", [13, 30, 13], "shortCost", 13, 13, 13),
        ("tailTrap", [1, 41, 5], "shortCost", 13, 13, 13),
        ("minimum", [0, 42, 0], "path", 41, 41, 41),
    ]:
        _, _, _, faults = debug.evaluate(vm, code, name, args)
        ensure(len(faults) == 1, faults)
        site, live, a, b = faults[0]
        ensure((site.get("op", site.get("buffer")), live["i"], a, b) ==
               (expected, index, left, right), (name, site, live, a, b))
        line = source.splitlines()[site["line"]-1]
        spot = site["column"] - 1
        ensure((line[spot] == "/") if expected == "/" else
               (line[spot] == "i" or line[spot] == "-"), (name, line, site))
    ensure(vm.vm["tracing"](vm.store, 0) == 0, "Reset tracing")


def check(args):
    vm = Compiler(args.build_dir / "veyra.wasm")
    callbacks(vm)
    locations(vm, SOURCE.read_text())
    source = SOURCE.read_text() + "".join(variants(args.seed, args.programs))
    positive = POSITIVE | {f"stream{i}" for i in range(args.programs)}
    for target in (4, 5):
        for level in (1, 2):
            data = json.loads(vm.build(source, level, target=target))
            actual = {p["fn"] for p in data["optimizations"] if p["kind"] == "forward-stores"}
            ensure(actual == positive, (target, level, "missing", positive-actual, "unsafe", actual-positive))
        for level, budget in [(0, 0), (2, 9)]:
            data = json.loads(vm.build(source, level, budget, target))
            ensure(not data["optimizations"], (target, level, budget))
    for target in (0, 2):
        ensure(vm.build(source, 0, 9, target) == vm.build(source, 2, 9, target),
               "Budgeted output changed")
    columns = data["arrays"]
    offsets = {c["name"]: c["offset"] for c in columns}
    size = max(c["offset"]+c["bytes"] for c in columns)
    names = [f["name"] for f in data["functions"]]
    rng = random.Random(args.seed)
    attempts = [(i, params, memory(rng, columns, size, names[i]))
                for i in range(len(names)) for params in inputs(args.seed)]
    payload = b"".join(struct.pack("=4i", i, *params) + block for i, params, block in attempts)
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        unit = folder / "source.vey"
        unit.write_text(source)
        native_ref = None
        wasm_runs = []
        for level in (0, 1, 2):
            c = vm.build(source, level, target=2)
            w = vm.build(source, level)
            wasm_runs.append(vm.instance(w))
            if level == 2:
                for flags, ref in [(["--module-c"], c), (["--strip"], w)]:
                    result = folder / "output"
                    sp.run([args.build_dir / "veyra", "build", unit, *flags, "-o", result], check=True)
                    ensure(result.read_bytes() == ref, "Self-hosted compiler parity")
            native_result = native(args, folder, c.decode(), names, columns, size, payload)
            if native_ref is None:
                native_ref = native_result
            if native_result != native_ref:
                pos = next(i for i, pair in enumerate(zip(native_result, native_ref)) if pair[0] != pair[1])
                case = attempts[pos // (size+16)]
                raise AssertionError(("C", level, names[case[0]], case[1], pos % (size+16)))
    ensure(len(native_ref) == (size+16)*len(attempts), "Short C output")
    faults = 0
    for j, (i, params, before) in enumerate(attempts):
        at = j*(size+16)
        status, answer, bad, width = struct.unpack_from("=4i", native_ref, at)
        after = native_ref[at+16:at+16+size]
        name = names[i]
        faults += int(status != 0)
        oracle(name, params, before, after, status, bad, width, offsets)
        for level, runtime in enumerate(wasm_runs):
            result = observe(vm.store, runtime, name, params, before)
            ensure(result == (status, answer, after), ("Wasm", level, name, params, status, result[:2]))
    print(f"{len(names)} functions, {args.programs} generated, {len(attempts)} inputs, "
          f"{faults} faults, three C and three Wasm builds agree")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    parser.add_argument("--seed", type=int, default=18371)
    parser.add_argument("--programs", type=int, default=48)
    check(parser.parse_args())
