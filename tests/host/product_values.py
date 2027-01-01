"""Check typed snapshots, corrupt aggregate tags and reused compiler instances."""
import argparse
import json
from pathlib import Path
import wasmtime
from optimizer import Compiler, ROOT, ensure


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    c = Compiler(parser.parse_args().build_dir / "veyra.wasm")
    s = c.store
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
    print("Persistent slots, untrusted enum tags and state writes agree in six profiles.")


if __name__ == "__main__":
    main()
