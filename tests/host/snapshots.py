"""Only test expectation literals may move. Source and destination remain separate."""
from pathlib import Path
import argparse
import json
import subprocess
import tempfile


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    driver = parser.parse_args().build_dir.resolve() / "veyra"
    with tempfile.TemporaryDirectory() as work:
        folder = Path(work)
        root = folder / "prices.vey"
        dep = folder / "dep.vey"
        dep.write_text('fn cost(n:int) -> int = 3*n\ntest "dependency" { expect cost(2) == 6 }')
        original = ('// value == 2\r\nstate calls = 0\r\n'
                    'fn once() -> int { calls += 1 return cost(3) }\r\n'
                    'test "🌿 prices" {\r\n'
                    '    expect once() // keep this comment\r\n'
                    '    assert calls == 1\r\n'
                    '    expect cost(4) == 11\r\n'
                    '    expect false == true\r\n'
                    '    expect -2147483648\r\n'
                    '    expect 9 == 0x09\r\n}\r\n').encode()
        root.write_bytes(original)

        def run(*args, code=0, file=root):
            r = subprocess.run([driver, "test", file, "--with", dep, *args],
                               text=True, cwd=work, capture_output=True, timeout=30)
            assert r.returncode == code, (args, r)
            return r

        assert "Missing expected value" in run(code=1).stderr
        preview = json.loads(run("--update", "--json").stdout)
        assert not preview["written"] and root.read_bytes() == original
        assert preview["file"] == str(root)
        assert [(e["line"], e["before"], e["text"]) for e in preview["changes"]] == [
            (5, "", " == 9"), (7, "11", "12"), (8, "true", "false"), (9, "", " == -2147483648")]
        assert "prices.vey:7  11 -> 12" in run("--update").stdout
        empty = folder / "empty.vey"
        empty.write_text("pub fn main() -> int = 0")
        check = subprocess.run([driver, "test", empty, "--update"], text=True, capture_output=True)
        assert check.returncode == 1 and "No tests" in check.stderr, check
        output = folder / "verified.vey"
        receipt = json.loads(run("--update", "--json", "-o", output).stdout)
        assert receipt["written"] and preview["changes"] == receipt["changes"]
        desired = original.replace(b"once() //", b"once() == 9 //").replace(b"== 11", b"== 12")
        desired = desired.replace(b"false == true", b"false == false")
        desired = desired.replace(b"expect -2147483648", b"expect -2147483648 == -2147483648")
        assert output.read_bytes() == desired and root.read_bytes() == original
        run(file=output)
        assert json.loads(run("--update", "--json", file=output).stdout)["changes"] == []
        run("--update", "-o", output, code=1)
        assert output.read_bytes() == desired
        for body in ["expect cost(3) == cost(2)", "expect 1.2", "repeat 3 { expect 1 }",
                     "expect cost(3) assert false", "if false { expect 1 }"]:
            content = ('test "reject" {' + body + '}').encode()
            root.write_bytes(content)
            target = folder / "bad.vey"
            run("--update", "-o", target, code=1)
            assert not target.exists() and root.read_bytes() == content
    print("Verified snapshot previews, rechecks, Unicode, CRLF, conflicts and failures.")


if __name__ == "__main__":
    main()
