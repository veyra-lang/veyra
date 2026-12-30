"""Link independent snapshots with and without state on a POSIX host."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
SOURCES = ROOT / "examples/host/link"
STORAGE = {"vy_column", "vy_columns", "vy_global", "vy_globals"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def verify(compiler, cc, rust, work):
    for source in SOURCES.iterdir():
        if source.suffix in (".c", ".vey", ".rs"):
            shutil.copyfile(source, work / source.name)

    def call(*args, expected=0):
        proc = subprocess.run(args, cwd=work, text=True, capture_output=True, timeout=60)
        matched = proc.returncode != 0 if expected == "failure" else proc.returncode == expected
        require(matched, f"{args} returned {proc.returncode}\n{proc.stdout}\n{proc.stderr}")
        return proc

    flags = ["-std=c11", "-ffp-contract=off", "-fno-math-errno"]

    def symbols(label, path, *extra):
        obj = label + ".o"
        call(cc, *flags, *extra, "-c", path, "-o", obj)
        listing = call("nm", "-g", obj).stdout
        return set(re.findall(r"\bT\s+_?([a-zA-Z0-9_]+)", listing))

    def host(name, *inputs, answer="42"):
        call(cc, *flags, *inputs, "-lm", "-o", name)
        require(call("./" + name).stdout.strip() == answer, name)

    def digest(name):
        return hashlib.sha256((work / name).read_bytes()).digest()

    snapshots = {}
    for stem in ("grid", "offset", "step_a", "step_b", "quotient"):
        name = stem + ".generated.c"
        call(compiler, "build", stem + ".vey", "--module-c", "-o", name)
        snapshots[name] = digest(name)
    grid = symbols("grid", "grid.generated.c")
    offset = symbols("offset", "offset.generated.c")
    require(grid == STORAGE | {"vx_quantize"}, grid)
    require(offset == STORAGE | {"vx_offset"}, offset)
    (work / "empty.c").write_text("int main(void) { return 0; }\n")
    # Check the symbol sets independently of the linker's diagnostic language.
    call(cc, *flags, "empty.c", "grid.o", "offset.o", "-lm", "-o", "bare", expected="failure")

    for level in ("-O0", "-O2"):
        host("pair", level, "grid_unit.c", "offset_unit.c", "module_host.c")
    for stem in ("grid", "offset"):
        definitions = ["-D" + sym + "=" + stem + sym[2:] for sym in sorted(STORAGE)]
        symbols(stem + "_local", stem + ".generated.c", *definitions)
    host("defined", "grid_local.o", "offset_local.o", "module_host.c")
    for tag in ("a", "b"):
        source = "step_" + tag + ".generated.c"
        names = symbols("same_" + tag, source)
        require("vx_step" in names, names)
    call(cc, *flags, "empty.c", "same_a.o", "same_b.o", "-lm", "-o", "same", expected="failure")
    host("states", "step_a_unit.c", "step_b_unit.c", "step_host.c", answer="9 13")

    def named(stem, prefix, label):
        source = stem + ".vey"
        path = label + ".c"
        call(compiler, "build", source, "--prefix", prefix, "--module-c", "-o", path)
        meta = json.loads(call(compiler, "inspect", source, "--native", "--prefix", prefix).stdout)
        contract = meta["moduleC"]
        require(contract["prefix"] == prefix and contract["state"] == "module-static" and
                contract["checkedFailure"] == "process-exit", "Raw ABI " + prefix)
        bindings = {contract[k[3:]] for k in STORAGE}
        require(bindings == {prefix + "_" + k for k in STORAGE}, "Storage exports")
        names = {row["symbol"] for row in contract["exports"]}
        require(len(names) == len(contract["exports"]), "Duplicate export")
        require(symbols(label, path) == bindings | names, "Inspect/link mismatch " + prefix)
        return {row["name"]: row for row in contract["exports"]}

    for tag, prefix in (("a", "gain"), ("b", "spend")):
        values = named("step_" + tag, prefix, prefix)
        require(values["step"]["symbol"] == prefix + "_vx_step", values)
        require(values["step"]["kind"] == "function", values)
    for level in ("-O0", "-O3"):
        host("prefixed", level, "gain.c", "spend.c", "namespaced.c", answer="9 13")
    untouched = json.loads(call(compiler, "inspect", "grid.vey", "--native").stdout)
    require("moduleC" not in untouched, "Unrequested module metadata")
    raw = named("grid", "ld_rules", "ld_rules")
    require(raw["quantize"]["symbol"] == "ld_rules_vx_quantize", raw)
    # A default library prefix can still explicitly namespace a raw module.
    raw = named("grid", "vy", "vy_grid")
    require(raw["quantize"]["symbol"] == "vy_vx_quantize", raw)
    raw = named("offset", "x" * 128, "long")
    require(raw["offset"]["symbol"] == "x" * 128 + "_vx_offset", raw)
    (work / "unicode.vey").write_text(
        "buffer bytes: byte[8]\npub fn café(x: int) -> int = x + bytes[1]\n"
        "pub fn u__caps(x: int) -> int = x + 1\n", encoding="utf-8")
    raw = named("unicode", "unit_7", "vectors")
    require(raw["bytes"]["kind"] == "buffer" and raw["bytes"]["symbol"] == "unit_7_vx_bytes", raw)
    for name in ("café", "u__caps"):
        require(raw[name]["symbol"].startswith("unit_7_vx_u__"), raw)

    for name in ("_one", "two_", "one__two", "3rd", "r-1", "abc;main", "é", "a" * 129, ""):
        call(compiler, "build", "grid.vey", "--module-c", "--prefix", name, "-o", "bad.c",
             expected="failure")
        require(not (work / "bad.c").exists(), "Invalid name wrote a module")
    for args in (["--wasm"], ["--native"], ["--c"], ["--module-c", "--tests"]):
        call(compiler, "build", "grid.vey", *args, "--prefix", "unit", "-o", "bad",
             expected="failure")
        require(not (work / "bad").exists(), "Invalid mode wrote a file")
    call(compiler, "inspect", "grid.vey", "--prefix", "unit", expected="failure")
    call(compiler, "inspect", "grid.vey", "--native", "--tests", "--prefix", "unit",
         expected="failure")

    for stem, prefix in (("grid", "grid"), ("offset", "offset"), ("quotient", "safe")):
        call(compiler, "build", stem + ".vey", "--lib", "--prefix", prefix, "-o", stem + ".a")
    host("libraries", "library_host.c", "grid.a", "offset.a")
    host("checked", "library_trap.c", "quotient.a", answer="2 111 8")
    call(cc, *flags, "quotient.generated.c", "module_trap.c", "-lm", "-o", "direct")
    require("Veyra trap 2" in call("./direct", expected=1).stderr, "Direct trap")
    bad = call(compiler, "build", "grid.vey", "--lib", "--prefix", "9bad", "-o", "invalid.a",
               expected=1)
    require("V8017" in bad.stderr and not list(work.glob("invalid.*")), "Invalid prefix")
    if rust:
        for stem, prefix in (("step_a", "gain"), ("step_b", "spend")):
            call(compiler, "build", stem + ".vey", "--lib", "--prefix", prefix,
                 "-o", "lib" + prefix + ".a")
        call("rustc", "--edition=2024", "-O", "pair.rs", "-L", ".", "-l", "static=gain",
             "-l", "static=spend", "-l", "m", "-o", "rust_pair")
        require(call("./rust_pair").stdout.strip() == "9 13", "Rust pair")
    require(all(digest(path) == old for path, old in snapshots.items()), "Snapshot changed")
    print("C libraries, wrapped modules, state isolation and both trap paths passed.")
    if rust:
        print("Two Rust owners used four distinct states.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--cc", default=os.environ.get("CC", "cc"))
    parser.add_argument("--rust", action="store_true")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as work:
        verify(args.build_dir.resolve() / "veyra", args.cc, args.rust, Path(work))
