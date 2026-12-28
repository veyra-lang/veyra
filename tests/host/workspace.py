"""Boundary checks for the self-hosted compiler and its detached Wasm report."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

from optimizer import Compiler, ensure

HELPERS = """
list waiting: int[2]
big n[6] = 9n
rng dice = 3
field ship[25] { x: real, speed: real }
kernel fn move(dt: real) {
    each s in ship { s.x += dt * s.speed }
}
pub fn queue(bound: int) -> int {
    waiting.push(dice.roll(bound))
    n += 1
    return waiting.pop()
}
"""


def check(folder):
    c = Compiler(folder / "veyra.wasm")
    s, api = c.store, c.vm
    limit = api["inputCapacity"](s)
    output = api["outputCapacity"](s)
    tokens = api["tokenCapacity"](s)
    ensure((limit, output, tokens) == (2 << 20, 8 << 20, 393216), "Unexpected profile")
    mem = api["memory"]
    ensure(mem.data_len(s) >= limit + output, "ABI does not fit")
    workspace = mem.data_len(s)
    snippet = "pub fn main() -> int = 1024 + 17"
    small = c.build(snippet, 2)
    large = (";" * 261000 + "\n").ljust(limit-len(snippet)) + snippet
    ensure(c.build(large, 2) == small, "Thick trivia changed the binary")
    with tempfile.TemporaryDirectory() as work:
        source = Path(work) / "edge.vey"
        target = Path(work) / "edge.wasm"
        source.write_text(large)
        subprocess.run([folder/"veyra", "build", source, "--strip", "-o", target], check=True)
        ensure(target.read_bytes() == small, "Native and Wasm at the input boundary")
    ensure(api["compile"](s, limit+1, 0, 0) == -8002, "Overlong source accepted")
    ensure(api["compile"](s, -1, 0, 0) == -8002, "Negative length accepted")
    ensure(c.build(";" * (tokens-3), 2), "Last usable token rejected")
    try:
        c.build(";" * (tokens-2), 2)
    except ValueError as exc:
        ensure(exc.args[:2] == (8002, tokens-3), exc)
    else:
        raise AssertionError("Too many tokens")
    ensure(c.build(snippet, 2) == small, "Workspace contaminated after failure")

    for level in [0, 1, 2]:
        for budget in [0, 150]:
            plain = c.build(HELPERS, level, budget, 0)
            report = c.build(HELPERS, level, budget, 7)
            ensure(plain == report, "The sidecar changed executable bytes")
            n = api["copyManifest"](s)
            ensure(0 < n <= output, "Missing manifest")
            info = json.loads(mem.read(s, limit, limit+n))
            ensure(api["copyManifest"](s) == -8016, "A manifest was reused")
            vm = c.instance(report)
            ensure(vm["memory"].data_len(s) == info["memory"], info["memory"])
            ensure("faults" not in info, "Detached fault flags are unavailable")
            for g in info["globals"]:
                ensure(g["name"] in vm, g)
            for wrapper in info["compute"]:
                ensure("range" not in wrapper and "@compute" in wrapper["wgsl"], wrapper)
            ensure(info["compute"], "Missing shader")
            vm["move"](s, 1.0)
            ensure(0 <= vm["queue"](s, 12) <= 12, "Invalid dice result")
    c.build(snippet, 2, 0, 7)
    ensure(api["compile"](s, -1, 7, 0) == -8002, "Invalid build")
    ensure(api["copyManifest"](s) == -8016, "Stale manifest survived an error")
    ensure(mem.data_len(s) == workspace, "Workspace grew")
    print(f"Verified {limit} source bytes, {tokens-3} source tokens and six detachable builds.")


if __name__ == "__main__":
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("--build-dir", type=Path, default=Path("build"))
    check(arg.parse_args().build_dir)
