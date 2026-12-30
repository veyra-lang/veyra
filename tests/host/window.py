"""Check adjacent full-width loads, guarded SIMD lanes and compiler reuse."""
from pathlib import Path
import argparse
import json
import random
import struct
import wasmtime as wasm

from optimizer import Compiler, ensure

HERE = Path(__file__).resolve().parent
SIZES = (32, 33, 34, 35, 63, 64, 65, 66, 67, 68, 96, 129, 195)
MODES = ("sum", "update", "gather", "readBack", "overlap", "partial")


def i32(value):
    return ((value + 2147483648) & 0xFFFFFFFF) - 2147483648


def variants(first, n):
    def group(name, body, start="0", answer="out"):
        return f"""
pub fn {name}(seed: int) -> int {{
    var out = {start}
    var total = seed
    for i in {first}..{n} {{
        if samples[i] > 0 {{
            {body}
        }}
    }}
    observed = {answer}
    return total
}}
"""
    return (f"buffer samples:int[{n}] buffer dest:int[{n}] buffer smaller:int[7] state observed=0\n"
            + group("sum", "total += samples[i] dest[i] = total out ^= total")
            + group("update", "samples[i] += seed total += samples[i] out ^= total")
            + group("gather", "dest[out] = samples[i] out += 1 total += out")
            + group("readBack", "dest[out] = samples[i] total += dest[out] out += 1")
            + group("overlap", "samples[out] = samples[i] out = (out + 1) & 31 total += out", "seed & 15")
            + group("partial", "smaller[out] = samples[i] total += smaller[out] out += 1"))


def oracle(kind, initial, columns, first, n, seed):
    data = bytearray(initial)
    def read(name, i):
        return struct.unpack_from("<i", data, columns[name]+4*i)[0]
    def store(name, i, value):
        struct.pack_into("<i", data, columns[name]+4*i, value)
    total = seed
    out = seed & 15 if kind == "overlap" else 0
    for i in range(first, n):
        value = read("samples", i)
        if value <= 0:
            continue
        if kind in ("sum", "update"):
            if kind == "update":
                value = i32(value + seed)
                store("samples", i, value)
            total = i32(total + value)
            if kind == "sum":
                store("dest", i, total)
            out ^= total
        elif kind == "overlap":
            store("samples", out, value)
            out = (out+1) & 31
            total = i32(total+out)
        else:
            if kind == "partial" and out >= 7:
                return None, seed, data
            store("smaller" if kind == "partial" else "dest", out, value)
            out += 1
            total = i32(total + (out if kind == "gather" else value))
    return total, out, data


def grouped(c):
    rng = random.Random(190827)
    comparisons = faults = width = restored = 0
    for first in (0, 3):
        for span in SIZES:
            n = first + span
            source = variants(first, n)
            info = json.loads(c.build(source, 2, target=4))
            columns = {x["name"]: x["offset"] for x in info["arrays"]}
            tags = {(x["fn"],x["kind"]) for x in info["optimizations"]}
            ensure(("gather", "grouped-conditions") in tags, (first,n,"no grouped loop"))
            ensure(("gather", "cell-reuse") in tags, (first,n,"no forwarded value"))
            restored += 1
            vm = c.instance(c.build(source,2))
            s = c.store
            mem = vm["memory"]
            for pattern, seed in enumerate((0, -1, 2147483647, -2147483648, 11, 777, 7, -77, 9, 41)):
                data = bytearray(rng.randbytes(mem.data_len(s)))
                for i in range(n):
                    value = i32(rng.getrandbits(32))
                    if pattern == 0:
                        value = 0
                    elif pattern == 1:
                        value = i+1
                    elif pattern == 2:
                        value = 2147483647
                    elif pattern == 3:
                        value = 1 if i == n-1 else -1
                    elif 4 <= pattern < 8:
                        value = 19+i if (i-first) % 4 == pattern-4 else -i
                    struct.pack_into("<i",data,columns["samples"]+4*i,value)
                for name in MODES:
                    expected, mark, after = oracle(name,data,columns,first,n,seed)
                    mem.write(s,data)
                    vm["observed"].set_value(s,seed)
                    try:
                        actual = vm[name](s,seed)
                    except wasm.Trap as exc:
                        ensure(exc.trap_code == wasm.TrapCode.UNREACHABLE, (name,exc.trap_code))
                        actual = None
                        faults += 1
                    case = (name, first, span, pattern, seed)
                    ensure(actual == expected, (case,"answer",actual,expected))
                    ensure(vm["observed"].value(s)==mark, (case,"state"))
                    ensure(mem.read(s)==after, (case,"memory"))
                    comparisons += 1
                    width += len(data)
    ensure(faults>0, "Missing partial-write fault")
    return {"runs":comparisons,"traps":faults,"fullMemoryBytes":width,"groupedShapes":restored}


def capacity(c):
    def program(length):
        return ("buffer values:int[16]\npub fn challenge(seed:int)->int { "
                "let i=seed&15 var tally=0 let more=1 values[i]=seed tally=values[i]\n"
                + "tally=max(tally,more)\n"*length + "return tally }\n")
    # Four body/argument slots and two ordinary i32 slots per extremum
    # consume the workspace exactly. An optional optimization may not
    # turn this valid input into a limit error.
    full = program(16382)
    module = c.build(full,2)
    ensure(module == c.build(full,1), "Capacity fallback changed the checked loop")
    vm = c.instance(module)
    for value in (0, 7, -1, 2147483647, -2147483648):
        ensure(vm["challenge"](c.store,value) == max(value,1), value)
    try:
        c.build(program(16383),2)
    except ValueError as exc:
        ensure(exc.args[0]==8002, ("Unexpected limit error",exc.args))
    else:
        raise AssertionError("A genuinely oversized function was accepted")
    return len(module)


def scope(c):
    source = (HERE / "optimizer/cell-window.vey").read_text()
    before = [c.build(source,2,target=t) for t in (0,3,4)]
    entries = json.loads(before[2])["optimizations"]
    active = {x["fn"] for x in entries if x["kind"]=="cell-reuse"}
    ensure({"fromTest","fromRight","fromSecondColumn","fromStore","bindingUse","returning",
            "localCells","chain","trappedAddress","groupedReadback"} <= active, active)
    ensure(not active.intersection({"callFirst","callInGuard","callInAddress","otherField",
            "sameSpelling","mutableIndex","narrowCell","unneeded","skip","interveningCall"}), active)
    for target in (4,5):
        for level,budget in ((0,0),(1,0),(2,19),(2,0)):
            if target == 4 and level == 2 and not budget:
                continue
            kinds = json.loads(c.build(source,level,budget,target))["optimizations"]
            ensure(all(x["kind"]!="cell-reuse" for x in kinds),(target,level,budget))
    no_use = """
field first[13] { value:int }
field other[13] { value:int }
pub fn shadow(n:int)->int {
    let k=n&7
    first[k].value=n
    var a=0
    if first[k].value > 0 { a=other[k].value }
    return a
}
pub fn effect(n:int)->int {
    let k=n&7
    first[k].value=n
    other[k].value=3
    return first[k].value
}
"""
    ensure(c.build(no_use,2) == c.build(no_use,1), "Dead tee or local")
    limit_bytes = capacity(c)
    after = [c.build(source,2,target=t) for t in (0,3,4)]
    ensure(before==after, "State leaked past a limit error or fallback")
    return {"forwarded":len(active),"exactLimitBytes":limit_bytes}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir",type=Path,default=Path("build"))
    cli = parser.parse_args()
    compiler = Compiler(cli.build_dir / "veyra.wasm")
    print(json.dumps({"grouped":grouped(compiler),"scope":scope(compiler)}))


if __name__=="__main__":
    main()
