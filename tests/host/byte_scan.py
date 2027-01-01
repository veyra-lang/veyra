"""Skip only blocks that cannot change a scanner's state."""
import argparse
import json
from pathlib import Path
import random
import struct
import wasmtime
from optimizer import Compiler, ROOT, ensure

PROGRAM = """buffer textBytes: byte[513]
buffer output: int[513]
state touched = 0
fn observe() -> bool { touched += 1 return true }
pub fn fields(seed: int) -> int {
    var quoted = (seed & 1) != 0
    var escaped = (seed & 2) != 0
    var found = 0
    for i in 0..513 {
        let ch = textBytes[i]
        if escaped {
            escaped = false
        } else if quoted && ch == 92 {
            escaped = true
        } else if ch == 34 {
            quoted = !quoted
        } else if !quoted && ch == 44 {
            output[found] = i
            found += 1
        }
    }
    touched = int(quoted) + int(escaped) * 2
    return found
}
pub fn inverted(seed: int) -> int {
    var armed = seed == 0
    for i in 5..=502 {
        let value = textBytes[i]
        if !armed { armed = true }
        else if value == 1 || value == 255 {
            armed = false
            touched += 1
        }
    }
    return int(armed)
}
pub fn writes(seed: int) -> int {
    for i in 0..512 {
        let ch = textBytes[i]
        if ch == 45 {
            textBytes[i+1] = 45
        }
        if 45 == ch || ch == 9 { touched += 1 }
    }
    return touched
}
pub fn early(seed: int) -> int {
    for i in 4..513 {
        let ch = textBytes[i]
        if ch == 44 || ch == 9 { return i }
    }
    return -1
}
pub fn atFault(seed: int) -> int {
    for i in 0..512 {
        let ch = textBytes[i]
        if ch == 34 { output[seed] = i }
    }
    return output[4]
}
pub fn effect(seed: int) -> int {
    for i in 0..513 {
        let ch = textBytes[i]
        if observe() && ch == 44 { return i }
    }
    return touched
}
pub fn otherArm(seed: int) -> int {
    for i in 0..513 {
        let ch = textBytes[i]
        if ch == 92 { touched += 3 }
        else { touched += 2 }
    }
    return touched
}
pub fn always(seed: int) -> int {
    for i in 0..513 {
        let ch = textBytes[i]
        if ch == 44 { touched -= 1 }
        touched += 3
    }
    return touched
}
pub fn differentIndex(seed: int) -> int {
    for i in 0..512 {
        let ch = textBytes[i+1]
        if ch == 44 { return i }
    }
    return seed
}
pub fn shortInput(seed: int) -> int {
    for i in 0..514 {
        let ch = textBytes[i]
        if ch == 9 { touched += 1 }
    }
    return seed
}
pub fn otherCondition(seed: int) -> int {
    for i in 0..513 {
        let ch = textBytes[i]
        if ch == 44 || i == seed { return i }
    }
    return -1
}
"""


def oracle(data, seed):
    quoted, escaped, positions = bool(seed & 1), bool(seed & 2), []
    for i, ch in enumerate(data):
        if escaped:
            escaped = False
        elif quoted and ch == 92:
            escaped = True
        elif ch == 34:
            quoted = not quoted
        elif not quoted and ch == 44:
            positions.append(i)
    return positions, int(quoted) + 2*int(escaped)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    c = Compiler(parser.parse_args().build_dir / 'veyra.wasm')
    s = c.store
    rng = random.Random(91837)
    patterns = [bytes([n])*513 for n in (0,1,34,44,45,92,255)]
    for i in (0,1,14,15,16,29,30,31,32,63,64,127,128,239,255,256,478,495,496,510,511,512):
        for text in (b',', bytes([45]), bytes([34,92,34,44,34,44]), bytes([9,0,1,255])):
            data = bytearray(513)
            data[i:] = (text + bytes(513))[:513-i]
            patterns.append(bytes(data))
    patterns.extend(rng.randbytes(513) for _ in range(24))
    count = traps = 0
    for checked in (0,1):
        c.vm["integerChecks"](s,checked)
        api = json.loads(c.build(PROGRAM, 2, target=4))
        labels = {r["fn"] for r in api["optimizations"] if r["kind"] == "byte-scan"}
        ensure(labels == {"fields","inverted","writes","early","atFault"}, labels)
        ensure(c.build(PROGRAM, 0, 200) == c.build(PROGRAM, 2, 200), "meter changed")
        hosts = [c.instance(c.build(PROGRAM, level)) for level in range(3)]
        functions = [k for k,v in hosts[0].items() if isinstance(v, wasmtime.Func)]
        start = next(entry['offset'] for entry in api["arrays"] if entry["name"] == "output")
        for sample, data in enumerate(patterns):
            for seed in (-1,0,1,2,4,513):
                for name in functions:
                    called = []
                    for host in hosts:
                        host["memory"].write(s, data+bytes(start+4*513-len(data)))
                        host["touched"].set_value(s,0)
                        try:
                            result = host[name](s,seed)
                        except wasmtime.Trap as exc:
                            ensure(exc.trap_code == wasmtime.TrapCode.UNREACHABLE, exc)
                            result = None
                        called.append((result,host["touched"].value(s),host["memory"].read(s)))
                    case = name, checked, sample, seed
                    ensure(called[0] == called[1] == called[2], (case,[r[:2] for r in called]))
                    answer, state, memory = called[0]
                    if name == "fields":
                        hits, flags = oracle(data,seed)
                        ensure((answer,state) == (len(hits),flags), case)
                        ensure(memory[start:start+4*answer] == struct.pack("<"+"i"*answer,*hits),case)
                    if name == "shortInput":
                        ensure(answer is None,case)
                    if name == "effect":
                        ensure(state == data.index(44)+1 if 44 in data else state == 513, case)
                    count += 1
                    traps += int(answer is None)
    print("Byte scanning",count,"calls per mode,",traps,"faults")


if __name__ == "__main__":
    main()
