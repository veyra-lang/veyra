"""Check native diagnostics without a JavaScript or WebAssembly runtime.

    make verify
    python3 -B tests/host/diagnostics.py --build-dir build
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
import tempfile


def ensure(ok, detail):
    if not ok:
        raise AssertionError(detail)


def invoke(*args, expected=0):
    result = subprocess.run(args, capture_output=True, timeout=90)
    ensure(result.returncode == expected, (args, result.returncode, result.stderr))
    return result


def width(text):
    return len(text.encode("utf-16-le")) // 2


def check(compiler, folder):
    other = folder / "first.vey"
    source = folder / "word_λ.vey"
    other.write_bytes("fn twice(n:int)->int=n*2\r".encode())
    prefix = "\ufeff// Row 🌍\r\npub fn testValue(𐐀sum:int)->int = /*🌿*/ "
    missing = "𐐀smu"
    source.write_bytes((prefix + missing).encode())
    args = [compiler, "check", source, "--with", other]
    issue = json.loads(invoke(*args, "--json", expected=1).stdout)["diagnostics"][0]
    ensure(issue["code"] == "V8006" and issue["sourceCode"] == "V2102", issue)
    ensure(issue["file"] == str(source) and issue["line"] == 2, issue)
    ensure(issue["column"] == width(prefix.splitlines()[1]) + 1, issue)
    ensure(issue["byte"] == len(prefix.encode()) and issue["length"] == width(missing), issue)
    ensure(missing in issue["message"] and "𐐀sum" in issue["hint"], issue)
    printed = invoke(*args, expected=1).stderr.decode()
    ensure(issue["message"] in printed and issue["hint"] in printed, printed)

    for src, code, part in [
        ("fn n()->int {}", "V8010", "every path"),
        ("pub fn f(mask:int)->int = mask & 3", "V8004", "mask is a keyword"),
        ("fn while() {}", "V8004", "while is a keyword"),
        ("field peer[8] { pending: byte }", "V8007", "separate byte buffer"),
        ("pub fn f(t:u64)->u64=t", "V8007", "two int words"),
        ("fn t(t:i64) {}", "V8007", "bounded difference"),
        ("fn t(t:integer) {}", "V8007", "Unknown scalar type integer"),
        ("fn n()->int = true", "V8007", "Expected int, got bool"),
        ("fn testValue(){ let a=1 a=2 }", "V8008", "Cannot change"),
        ("list namesλ: int[2] fn f(){namesλ.push()}", "V8009", "parameter"),
        ("list jobs: int[] limit 8", "V8013", "Collection exceeds the 31 byte limit"),
        ("buffer jobs: int[8]", "V8013", "storage exceeds the 31 byte limit"),
    ]:
        source.write_bytes(src.encode())
        result = invoke(*args, "--max-bytes", "31", "--json", expected=1)
        error = json.loads(result.stdout)["diagnostics"][0]
        ensure(error["code"] == code and part in error["message"], error)
        ensure("hint" not in error, error)
        if "push" in src:
            ensure(error["column"] == src.index("push") + 1 and error["length"] == 4, error)

    large = folder / "first-large.vey"
    large.write_bytes(b" " * ((2 << 20) + 1))
    result = invoke(compiler, "check", source, "--with", large, "--json", expected=1)
    problem = json.loads(result.stdout)["diagnostics"][0]
    ensure(problem["code"] == "V8002" and problem["file"] == str(large), problem)
    ensure(problem["byte"] == 2 << 20, problem)

    program = """list queueλ:int[1]
big Δ[1]=9n
rng diceλ=10
pub fn bad(n:int) {
    if n==0{ /* 🌳 */ queueλ.pop() }
    if n==1{ /* 🌳 */ Δ+=1 }
    if n==2{ /* 🌳 */ diceλ.roll(0) }
}"""
    source.write_bytes(program.encode())
    app = folder / "probe"
    invoke(compiler, "build", source, "--native", "--entry", "bad", "-o", app)
    info = json.loads(invoke(compiler, "inspect", source, "--with", other).stdout)
    wasm = folder / "probe.wasm"
    invoke(compiler, "build", source, "--with", other, "--metadata", "-o", wasm)
    raw = wasm.read_bytes()
    ensure(json.loads(raw.rsplit(b"\x05veyra", 1)[-1]) == info, "Metadata drift")
    ensure(str(folder).encode() not in raw and "🌳".encode() not in raw, "Private source leaked")
    cases = [
        ("collectionFaults", "queueλ", "pop", "V3005"),
        ("bigFaults", "Δ", "add", "V3007"),
        ("randomFaults", "diceλ", "roll", "V3006"),
    ]
    for n, (group, name, operation, code) in enumerate(cases):
        line = 5 + n
        text = program.splitlines()[line - 1]
        column = width(text[: text.index(name)]) + 1
        failure = invoke(app, str(n), expected=1).stderr.decode()
        ensure(f"{code} at line {line}, column {column}" in failure, failure)
        site, = info[group]
        ensure(site["name"] == name and site["operation"] == operation, site)
        ensure(site["file"] == source.name and site["fn"] == "bad", site)
        ensure(site["line"] == line and site["column"] == column, site)
    ensure("debug" not in info and not info["imports"], info["imports"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    options = parser.parse_args()
    with tempfile.TemporaryDirectory() as work:
        check((options.build_dir / "veyra").resolve(), Path(work))
    print("Native diagnostics, Unicode spans and three runtime fault locations passed.")


if __name__ == "__main__":
    main()
