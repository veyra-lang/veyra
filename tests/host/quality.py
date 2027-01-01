"""Exercise CLI defaults, checked fault reporting and independent diagnostics."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile


def unique(entries):
    data = dict(entries)
    assert len(data) == len(entries), entries
    return data


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--build-dir", default="build")
    driver = (Path(cli.parse_args().build_dir) / "veyra").resolve()

    with tempfile.TemporaryDirectory() as td:
        root = Path(td)

        def run(*args, code=0):
            r = subprocess.run([driver, *args], text=True, cwd=root, capture_output=True, timeout=30)
            assert r.returncode == code, (args, r)
            return r

        def write(name, src):
            (root / name).write_bytes(src.encode())
            return name

        heal = write("heal.vey", """state hp = 2_147_483_600
pub fn heal(by: int) -> int { hp += by return hp }
pub fn main() -> int { heal(20) heal(20) return heal(20) }
""")
        for args in [[], ["--checked"], ["--debug"], ["--release"]]:
            error = run("run", heal, *args, code=1).stderr
            assert "V3009 at heal.vey:2:34" in error and "(add 2147483640, 20)" in error, error
        assert "--cpu native" in run("--help").stdout
        run("build", heal, "--native", "--release", "-o", "app")
        assert subprocess.check_output([root / "app"], text=True).strip() == "-2147483636"
        cache = ["build", heal, "--native", "-o", "app", "--incremental", "cache"]
        for profile in [[], ["--cpu", "native"], []]:
            assert "rebuilt object" in run(*cache, *profile).stderr
            assert "reused object" in run(*cache, *profile).stderr
        for bad in [["--cpu", "native"], ["--native", "--cpu", "other"],
                    ["--native", "--cpu", "native", "--cpu", "native"]]:
            run("build", heal, *bad, "-o", "bad", code=2)
            assert not (root / "bad").exists()

        # Edits must pass the same checked tests even if the release
        # artifact would give the wrapping result expected by a test.
        demo = write("increment.vey", 'pub fn main(n:int)->int=n +% 1\n'
                     'test "wrap" { assert main(2147483647)==-2147483648 }')
        receipt = json.loads(run("focus", demo, "main", "--json").stdout)
        update = write("proposal.vey", "= n + 1")
        problem = json.loads(run("patch", demo, "main", "--base", receipt["revision"],
                                 "--replacement", update, "-o", "unsafe.vey", "--json", code=1).stdout)
        assert problem["diagnostic"]["code"] == "V3009" and not (root / "unsafe.vey").exists()

        # A failing helper is in another file. Count UTF-16 code units, not bytes.
        get = "fn get(i: int) -> int = /*🌿*/ a[i]"
        src = write('bag"λ.vey', 'buffer a: int[4]\r\n' + get + '\r\n')
        col = len(get.split('[')[0].encode('utf-16-le')) // 2 + 2
        suite = write("check.vey", """pub fn main(n: int = 9) -> int = get(n)
test "past end" { assert main() == 0 }
test "negative" { assert get(-2) == 0 }
test "good after traps" { assert main(0) == 0 }
""")
        args = [suite, "--with", src]
        error = run("run", *args, code=1).stderr
        assert f"V3001 at {src}:2:{col}" in error and "called from main at check.vey:1:" in error, error
        assert "index 9" in error and "length 4" in error, error
        tests = json.loads(run("test", *args, "--json", code=1).stdout, object_pairs_hook=unique)["tests"]
        for i, index in enumerate([9, -2]):
            t = tests[i]
            assert (t["file"], t["line"], t["column"]) == (src, 2, col), t
            assert (t["testFile"], t["testLine"], t["lastAssertion"]) == (suite, i+2, i+2), t
            assert (t["buffer"], t["index"], t["length"], t["sourceCode"]) == ("a", index, 4, "V3001"), t
        assert tests[2]["ok"] and "index" not in tests[2], tests
        more = write("more.vey", """buffer grid: int[5]
fn pick(a: int[], n: int) -> int = a[n]
pub fn main(n: int = 3) -> int = pick(grid[1..3], n)
pub fn divide(n: int) -> int = 1 / n
pub fn paint(n: int) { grid.fill(100, 1, n) }
test "span" { assert main() == 0 }
test "division" { assert divide(0) == 0 }
test "range" { paint(6) }
test "assertion" { assert false }
""")
        errors = json.loads(run("test", more, "--json", code=1).stdout, object_pairs_hook=unique)["tests"]
        assert [(e["sourceCode"], e["line"]) for e in errors] == [
            ("V3001", 2), ("V3002", 4), ("V3001", 5), ("V3003", 9)], errors
        assert (errors[0]["buffer"], errors[0]["length"]) == ("a", 2), errors[0]
        assert errors[1]["operands"] == [1, 0], errors[1]
        assert (errors[2]["start"], errors[2]["end"], errors[2]["length"]) == (1, 6, 5), errors[2]

        paths = write("names.vey", """field tiles[2] { x:int, y:int }
field cells[3] { x:int, y:int }
tensor board[4,5]
pub fn fetch(n:int)->int = cells[n].y + tiles[n].x
pub fn read(n:int)->real = board[0,n]
test "row" { assert fetch(7) == 0 }
test "axis" { assert read(-1) == 0.0 }
""")
        assert "cells.y" in run("run", paths, "fetch", "7", code=1).stderr
        results = json.loads(run("test", paths, "--json", code=1).stdout, object_pairs_hook=unique)["tests"]
        assert [(r["buffer"], r["index"], r["length"]) for r in results] == [
            ("cells.y", 7, 3), ("board axis 1", -1, 5)], results

        def issues(*files):
            return json.loads(run("check", *files, "--json", code=1).stdout, object_pairs_hook=unique)["diagnostics"]

        bodies = [
            "fn a(x: int) -> int { if x > 0 { return missing } return x }",
            "fn b(x: int) -> bool = x",
            "fn c() { let n = 2 n += 1 }",
            "fn d() -> int { return other + unseen }",
            "fn e(x: int) -> int { if x == 0 { return 2 } }",
        ]
        files = [write("one.vey", "\n".join(bodies[:2])), write("two.vey", "\n".join(bodies[2:]))]
        found = issues(files[1], "--with", files[0])
        assert len(found) == 5, found
        for row, text in zip(found, bodies):
            clean, = issues(write("single.vey", text))
            for key in ["code", "sourceCode", "message", "column", "length"]:
                assert row[key] == clean[key], (row, clean)
        assert [d["line"] for d in found] == [1, 2, 1, 2, 3], found
        assert [d["file"] for d in found] == [files[0]]*2 + [files[1]]*3
        enum_issues = issues(write("cases.vey", """enum Route { North, West, East }
fn a(r:Route) -> int = match r { Route.North => 0, Route.West => 1 }
fn b(r:Route) -> int = match r { Route.East => 0 }
fn pick<T: number>(x:T) -> T = missingNumber
fn other() -> int = missingOther
"""))
        assert len(enum_issues) == 4, enum_issues
        assert "Route.East" in enum_issues[0]["message"] and "North" not in enum_issues[0]["message"]
        assert "Route.North" in enum_issues[1]["message"] and "East" not in enum_issues[1]["message"]
        assert "missingNumber" in enum_issues[2]["message"] and "missingOther" in enum_issues[3]["message"]
        many = write("many.vey", "\n".join(f"fn fail{i}() -> int = missing{i}" for i in range(25)))
        assert [d["line"] for d in issues(many)] == list(range(1, 21))
        assert len(run("check", many, code=1).stderr.splitlines()) == 20
        run("build", many, "--strip", "-o", "broken.wasm", code=1)
        assert not (root / "broken.wasm").exists()
    print("Checked arithmetic, CPU cache separation, fault locations and bounded diagnostics passed.")


if __name__ == "__main__":
    main()
