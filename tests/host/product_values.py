"""Check typed snapshots, corrupt aggregate tags and reused compiler instances."""
import argparse
import json
from pathlib import Path
import wasmtime
from optimizer import Compiler, ROOT, ensure


def single_column(c):
    # The hand-written updates and the equivalent row copies should have
    # identical stripped modules. Use the same export name and fresh memories.
    for size in [1, 31, 1025, 65536]:
        prefix = f"""struct R {{ mode:int, ticks:int, x:real, y:real, speed:real, cost:double }}
buffer cells: R[{size}]
pub fn step() {{
    each cell in cells {{
"""
        high = """cell = match cell.mode {
            0 => R(..cell, ticks: cell.ticks - 1),
            1 => R(..cell, x: cell.x + cell.speed),
            2 => R(..cell, y: cell.y - cell.speed),
            _ => R(..cell, cost: cell.cost * 2.0)
        }"""
        hand = """match cell.mode {
            0 => { cell.ticks -= 1 }
            1 => { cell.x += cell.speed }
            2 => { cell.y -= cell.speed }
            _ => { cell.cost *= 2.0 }
        }"""
        programs = [prefix + body + " } }" for body in (high, hand)]
        ensure(c.build(programs[0], 2) == c.build(programs[1], 2), ("column lowering", size))
    # The RHS can still trap before any write, even when its left operand
    # reuses the assignment address. The first trap must name the target.
    src = """struct R { x:int, y:int }
buffer cells:R[2] = [R(x:12,y:3);2]
pub fn step(i:int,j:int) {
    cells[i] = R(..cells[i], x: cells[i].x + cells[j].y)
}"""
    for level in [0, 2]:
        vm = c.instance(c.build(src, level))
        mem = vm["memory"]
        old = mem.read(c.store)
        for i, j in [(-1, 0), (1, 2), (2, -1)]:
            try:
                vm["step"](c.store, i, j)
            except wasmtime.Trap:
                pass
            else:
                raise AssertionError(("bad subscript", level, i, j))
            ensure(mem.read(c.store) == old, ("early write", i, j))
        vm["step"](c.store, 0, 1)
        ensure(int.from_bytes(mem.read(c.store, 0, 4), "little") == 15, level)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    c = Compiler(parser.parse_args().build_dir / "veyra.wasm")
    s = c.store
    single_column(c)
    src = (ROOT / "tests/aggregate-storage.vey").read_text()
    for level in (0, 1, 2):
        for checked in (0, 1):
            c.vm["integerChecks"](s, checked)
            meta = json.loads(c.build(src, level, target=4))
            array = {item["name"]: item for item in meta["arrays"]}
            state = {item["name"]: item for item in meta["globals"]}
            ensure(array["players.move.tag"]["enum"] == "Move", array)
            ensure(state["game.body.move.tag"]["enum"] == "Move", state)
            vm = c.instance(c.build(src, level, target=3))
            ensure(vm["read"](s) == 2, level)
            before = vm["game.body.hp"].value(s)
            try:
                vm["write"](s, 40)
            except wasmtime.Trap:
                pass
            else:
                raise AssertionError("Missing bounds check")
            ensure(vm["game.body.hp"].value(s) == before, "Partial state update")
            vm["game.body.move.tag"].set_value(s, 99)
            try:
                vm["read"](s)
            except wasmtime.Trap:
                pass
            else:
                raise AssertionError("Untrusted tag was accepted")
            # Program data and diagnostic state do not outlive this compilation.
            ensure(c.instance(c.build("pub fn f() -> int = 9", level))["f"](s) == 9, level)
    c.vm["integerChecks"](s, 0)
    text = (ROOT / "tests/columns.vey").read_text()
    for level in (0, 1, 2):
        info = json.loads(c.build(text, level, target=4))
        parts = {item["fn"] for item in info["optimizations"] if item["kind"] == "changed-columns"}
        expect = {"change", "failWrite", "transition"} if level else set()
        ensure(parts == expect, (level, parts))
        vm = c.instance(c.build(text, level, target=3))
        mem = vm["memory"]
        before = mem.read(s)
        try:
            vm["failWrite"](s, 3)
        except wasmtime.Trap:
            pass
        else:
            raise AssertionError("An invalid override was accepted")
        ensure(mem.read(s) == before, "An earlier column was written before the trap")
        vm["changedAfterCall"](s)
        offsets = {a["name"]: a["offset"] for a in info["arrays"]}
        pos = offsets["rows.b"]
        ensure(int.from_bytes(mem.read(s, pos, pos+4), "little") == 22, "Lost a snapshot")
    print("Persistent slots, variant tags, changed columns and state writes passed.")


if __name__ == "__main__":
    main()
