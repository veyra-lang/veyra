"""Check row-wise score selection against scalar Wasm and an independent tie oracle."""
import argparse
import json
import math
from pathlib import Path
import random
import struct
import wasmtime
from optimizer import Compiler, ROOT, ensure

CASES = [
    ("firstLow", "<", 1, 64, False, "both"),
    ("lastLow", "<=", 1, 37, True, "indices"),
    ("firstHigh", ">", 3, 40, True, "values"),
    ("lastHigh", ">=", 3, 23, False, "both"),
    ("oneGroup", "<", 1, 20, True, "both"),
    ("shortRows", "<", 1, 15, False, "both"),
]


def source(ty):
    program = f"""buffer points: {ty}[128]
buffer ref: {ty}[128]
buffer scores: {ty}[128]
buffer picks: int[128]
state calls = 0
fn observe(i: int) -> {ty} {{ calls += 1 return ref[i] }}
"""
    for name, op, start, count, reverse, output in CASES:
        low = op.startswith("<")
        seed = 1024 if low else -1024
        rel = op if not reverse else {">": "<", "<": ">", ">=": "<=", "<=": ">="}[op]
        condition = f"best {rel} distance" if reverse else f"distance {rel} best"
        score = f"var best: {ty} = {seed}.0"
        index = "var chosen = -5"
        init = (index, score) if reverse else (score, index)
        update = "chosen = j best = distance" if reverse else "best = distance chosen = j"
        store = {"indices": "picks[i] = chosen", "values": "scores[i] = best",
                 "both": "picks[i] = chosen scores[i] = best"}[output]
        body = f"""pub fn {name}() {{
    for i in {start}..{start+count} {{
        {init[0]}
        {init[1]}
        for j in 2..20 {{
            let gap = points[i-1] - ref[2+j]
            let distance = gap * gap
            if {condition} {{ {update} }}
        }}
        {store}
    }}
}}
"""
        program += body
        if name == "firstLow":
            for test, old, new in [
                ("alias", "scores[i]", "ref[i]"),
                ("badRow", "points[i-1]", "points[i+64]"),
                ("badItem", "ref[2+j]", "ref[109+j]"),
                ("extraWrite", "best = distance", "calls += 1 best = distance"),
                ("visible", "ref[2+j]", "observe(2+j)"),
                ("otherArm", "chosen = j }", "chosen = j } else { chosen = 8 }"),
                ("wrongIndex", "chosen = j", "chosen = i"),
                ("afterLoop", "scores[i] = best", "scores[i] = best calls += 1"),
                ("competing", "let distance = gap * gap", "let distance = gap * gap + best"),
                ("wrongValue", "best = distance", "best = gap"),
                ("changed", "let gap", "var gap"),
            ]:
                ensure(old in body, test)
                program += body.replace(name, test).replace(old, new)
    return program


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    c = Compiler(parser.parse_args().build_dir / 'veyra.wasm')
    s = c.store
    rng = random.Random(360381)
    calls = traps = 0
    for ty, code in (("real", "f"), ("double", "d")):
        text = source(ty)
        size = struct.calcsize(code)
        patterns = [
            [0.0] * 256, [1.0, -1.0] * 128, [-0.0, 0.0] * 128,
            [math.nan] * 256, [math.inf, -math.inf, 1.0, -0.0] * 64,
            [math.nan, 1.0, 2.0, -1.0, 0.0, math.inf, -math.inf, 32.0] * 32,
            [0.0] * 128 + [32.0] * 128, [0.0] * 128 + [50.0] * 128,
        ]
        patterns.extend([[rng.randrange(-100, 101) / 8 for _ in range(256)] for _ in range(32)])
        for checked in (0, 1):
            c.vm["integerChecks"](s, checked)
            plans = json.loads(c.build(text, 2, target=4))
            active = {r["fn"] for r in plans["optimizations"] if r["kind"] == "ranked-rows"}
            ensure(active == {r[0] for r in CASES if r[3]>=16}, (ty, checked, active))
            ensure(c.build(text, 0, 30) == c.build(text, 2, 30), "budgeted loop was replaced")
            vms = [c.instance(c.build(text, level)) for level in range(3)]
            names = [k for k, f in vms[0].items() if isinstance(f, wasmtime.Func)]
            for values in patterns:
                initial = struct.pack("<256" + code, *values)
                for name in names:
                    answers = []
                    for vm in vms:
                        vm["calls"].set_value(s, 0)
                        vm["memory"].write(s, initial + bytes(128*(size+4)))
                        try:
                            vm[name](s)
                            result = None
                        except wasmtime.Trap as error:
                            result = error.trap_code
                        answers.append((result, vm["calls"].value(s), vm["memory"].read(s)))
                    ensure(answers[0] == answers[1] == answers[2], (ty, name, checked, values[:8]))
                    error, events, data = answers[0]
                    ensure((error is not None) == (name in ("badItem", "badRow")), name)
                    if name == "visible":
                        ensure(events == 64*18, (name, events))
                    if name == "afterLoop":
                        ensure(events == 64, (name, events))
                    for test, op, start, count, _, output in CASES:
                        if name != test:
                            continue
                        for i in range(start, start+count):
                            best = 1024.0 if op.startswith("<") else -1024.0
                            pos = -5
                            for j in range(2,20):
                                d = (values[i-1] - values[128+2+j])**2
                                if {"<": d < best, "<=": d <= best, ">": d > best, ">=": d >= best}[op]:
                                    best, pos = d, j
                            if output != "values":
                                got, = struct.unpack_from("<i", data, 384*size + 4*i)
                                ensure(got == pos, (ty, name, i, "tie", got, pos))
                            if output != "indices":
                                got, = struct.unpack_from("<"+code, data, (256+i)*size)
                                ensure(got == best, (ty, name, i, "score", got, best))
                    calls += 1
                    traps += int(error is not None)
    print("Paired score and winner", calls, "cases per profile,", traps, "traps")


if __name__ == "__main__":
    main()
