"""Self-hosted module linking. All files come from this test or explicit inputs.

    make verify
    python3 -B tests/host/modules.py --build-dir build
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
import tempfile

import wasmtime as wasm

from debug import build as trace_build, evaluate
from optimizer import Compiler, ROOT, ensure


def cli(*args, expected=0):
    p = subprocess.run(args, capture_output=True, timeout=60)
    ensure(p.returncode == expected, (args, p.returncode, p.stdout[:120], p.stderr[:240]))
    return p.stdout


def joined(files):
    return "\n;\n".join(text for _, text in files)


def diagnostic(c, code, target, status, message):
    try:
        c.build(code, 2, target=target)
    except ValueError as exc:
        ensure(exc.args[0] == status, (code[:180], exc))
    else:
        raise AssertionError(("Invalid module accepted", code[:180]))
    api, store = c.vm, c.store
    n = api["errorText"](store, 0)
    out = api["inputCapacity"](store)
    detail = bytes(api["memory"].read(store, out, out+n)).decode()
    ensure(message in detail, (status, message, detail))
    return api["errorOffset"](store)


def workshop(c, driver, folder):
    root = ROOT / "examples/workshop"
    files = [(f"{name}.vey", (root / f"{name}.vey").read_text())
             for name in ("market", "forge", "repair")]
    program = joined(files)
    args = [root / "repair.vey", "--with", root / "market.vey", "--with", root / "forge.vey"]
    ensure(json.loads(cli(driver, "check", *args, "--json"))["ok"], args)
    ensure(cli(driver, "run", *args).strip() == b"12", args)
    totals = json.loads(cli(driver, "test", *args, "--json"))
    ensure(totals["ok"] and totals["total"] == totals["passed"] == 4, totals)
    report = json.loads(cli(driver, "inspect", *args))
    ensure([x["name"] for x in report["functions"]] == ["repair", "main"], report)
    ensure([x["name"] for x in report["globals"]] == ["coins"], report)
    ensure([x["name"] for x in report["arrays"]] ==
           ["inventory", "logbook.bolts", "logbook.total"], report)
    ensure(report["footprint"]["payload"] == 24, report["footprint"])

    for level in (0, 1, 2):
        module = c.build(program, level)
        runtime = c.instance(module)
        ensure(set(runtime) == {"main", "repair", "memory", "coins"}, list(runtime))
        ensure(runtime["repair"](c.store, -1, 7) == -1, "Invalid item changed the wallet")
        ensure(runtime["main"](c.store) == 12, "Module dispatch")
        ensure(runtime["main"](c.store) == -1, "Overspent stock")
        ensure(runtime["coins"].value(c.store) == 12, "Rejected order changed the balance")
        ensure(c.instance(module)["main"](c.store) == 12, "Instance isolation")
        ensure(not wasm.Module(c.engine, module).imports, "A source import became a host import")
    for flag, target, filename in [
        ("--strip", 0, "repair.wasm"), ("--module-c", 2, "repair.c"),
    ]:
        dest = folder / filename
        cli(driver, "build", *args, flag, "-o", dest)
        ensure(dest.read_bytes() == c.build(program, 2, target=target), flag)
    out = folder / "test.wasm"
    cli(driver, "test", *args, "--metadata", "-o", out)
    meta = json.loads(out.read_bytes().rsplit(b"\x05veyra", 1)[-1])
    ensure([x["file"] for x in meta["tests"]] ==
           ["market.vey", "forge.vey", "repair.vey", "repair.vey"], meta["tests"])
    # The test runner instantiates a fresh artifact for each case.
    for test in meta["tests"]:
        c.instance(out.read_bytes())[test["name"]](c.store)
    err = folder / "missing"
    cli(driver, "build", *args, "--native", "--entry", "cost", "-o", err, expected=1)
    ensure(not err.exists(), "A source export became a native entry point")


def equivalent(c):
    # The same two private functions, one named import and no runtime thunk.
    flat = """fn base(x:int)->int=max(x, 0)
fn price(n:int, coupon:int=2)->int=base(n-coupon)
pub fn main(n:int)->int=price(n, coupon:3)
"""
    named = """module Store {
 fn base(x:int)->int=max(x, 0)
 pub fn price(n:int, coupon:int=2)->int=base(n-coupon)
}
import Store { price as fee }
pub fn main(n:int)->int=fee(n, coupon:3)
"""
    for level in (0, 1, 2):
        for target in (0, 2):
            ensure(c.build(named, level, target=target) == c.build(flat, level, target=target),
                   ("Changed lowered code", level, target))
    sample = """module X {
    pub fn first(xs:int[])->int = xs[0]
    pub fn write(xs:mut int[], index:int, value:int) { xs[index]=value }
}
module Y {
    import X { first as start, write, }
    pub fn adjust(one:mut int[], two:int[]) {
        buffer local=[7,8]
        write(one, 1, start(two)+start(local))
    }
}
import Y { adjust as add }
buffer values=[1,2,3,4]
pub fn main()->int {
    add(values[0..2], values[2..4])
    return values[1]
}
"""
    ensure(c.instance(c.build(sample, 2))["main"](c.store) == 10, "Mutable span forwarding")
    diagnostic(c, sample.replace("values[2..4]", "values[1..3]"), 0, 8007, "separate")
    named_rows = """module Blue { pub struct Coin { value:int } }
module Red { pub struct Coin { value:int } }
import Blue { Coin as B }
import Red { Coin as R }
field box:B[2]
pub fn main()->int { box[0]=B(value:12) return box[0].value }
"""
    ensure(c.instance(c.build(named_rows, 2))["main"](c.store) == 12, "Imported layout")
    diagnostic(c, named_rows.replace("=B(value:", "=R(value:"), 0, 8007, "Coin from module Blue")



def relative_sources(c, driver, folder):
    sub = folder / "stock"
    sub.mkdir()
    leaf = sub / "values.vey"
    leaf.write_text("module Values {pub fn price(n:int)->int=n * 3}")
    helper = sub / "márket.vey"
    helper.write_text("""module Market {
    import Values from "./values.vey" { price }
    state sold = 0
    pub fn sell(n: int) -> int { sold += price(n) return sold }
}""")
    app = folder / "application.vey"
    app.write_text("""// import Fake from "ignored.vey" { value }
import Market from "stock/márket.vey" { sell }
import Values from "stock/values.vey" { price }
state sold = 1
pub fn main() -> int = sell(2) + sell(3) + price(1) + sold
test "isolated" { assert main() == 25 }
test "reset" { assert main() == 25 }
""")
    ensure(cli(driver, "run", app).strip() == b"25", "Wrong state")
    cli(driver, "test", app)
    cli(driver, "check", "--with", leaf, app)
    meta = json.loads(cli(driver, "inspect", app))
    ensure([g["name"] for g in meta["globals"]] == ["Market.sold", "sold"], meta)
    target = folder / "app.wasm"
    cli(driver, "build", app, "--checked", "-o", target)
    a, b = [c.instance(target.read_bytes()) for _ in range(2)]
    ensure([vm["main"](c.store) for vm in (a, a, b)] == [25, 55, 25], "Leaked state")
    before = leaf.read_bytes()
    # Focus and patch use the same file graph as run. Any dependency
    # change invalidates the receipt, including a comment-only edit.
    query = [driver, "focus", app, "main", "--json"]
    receipt = json.loads(cli(*query))
    ensure(receipt["revision"] == json.loads(cli(*query, "--with", leaf, "--with", helper))["revision"],
           "A repeated import affected the receipt")
    body = folder / "edit.vey"
    body.write_text("= sell(2) + sell(3) + price(1) + sold + 0")
    request = [driver, "patch", app, "main", "--base", receipt["revision"], "--json",
               "--replacement", body]
    ensure(json.loads(cli(*request))["ok"], "Cannot verify the resolved project")
    leaf.write_bytes(before + b"\n// a later edit")
    ensure(json.loads(cli(*request, expected=1))["diagnostic"]["code"] == "A1006", "Stale receipt")
    leaf.write_bytes(before)
    cli(driver, "build", app, "-o", leaf, expected=2)
    ensure(leaf.read_bytes() == before, "Overwrote a dependency")

    def rejects(source, code):
        app.write_text(source)
        detail = json.loads(cli(driver, "check", app, "--json", expected=1))["diagnostics"][0]
        ensure(detail["code"] == code, (source, detail))

    rejects('import Market from "stock/márket.vey" { sold }', "V8006")
    for bad in ["../values.vey", "/root.vey", "https://example.org/stock.vey", "foo.txt"]:
        rejects(f'import Market from "{bad}" {{ sell }}', "V8021")
    rejects('import Market from "missing.vey" { sell }', "V8022")
    rejects('import App from "application.vey" { main }', "V8023")
    linked = folder / "link.vey"
    linked.symlink_to(leaf)
    rejects('import Values from "link.vey" { price }', "V8022")
    helper.write_text('module Market { import Values from "values.vey" { price } }')
    leaf.write_text('module Values { import Market from "márket.vey" { sell } }')
    rejects('import Market from "stock/márket.vey" { sell }', "V8023")


def diagnostics(c, driver, folder):
    good = "module Shop { fn clampCost(x:int)->int=x pub fn price()->int=clampCost(5) }\n"
    probes = [
        ('import "shop.vey"', 8004, "by name"),
        ("import Ghost { price }", 8006, "Unknown module"),
        ("module Bad { import Bad { price } }", 8010, "cannot import itself"),
        ("module Bad { module Nested {} }", 8004, "top level"),
        ("module Bad { fn ok()->int=2", 8004, "matching braces"),
        (good + "module Shop {}", 8005, "already present"),
        ("module Left { import Right { left } } module Right { import Left { right } }",
         8006, "Unknown module Right"),
        (good + "import Shop { price as buy } fn buy()->int=0", 8005, ""),
        (good + "import Shop {price as buy} fn hidden()->int=clampCost(5)", 8006, "different scope"),
        (good + "pub fn main()->int=Shop.price()", 8006, "with an import"),
        (good + "pub fn main()->int { import Shop {price} return price() }", 8004, "top level"),
        ("module Kind {pub struct Box {x:int}} import Kind {Box as byte}", 8005, "storage type"),
        ("module Kind {pub struct Box {x:int}} import Kind {Box as f32}", 8005, "storage type"),
        (good + "import Shop {}", 8004, "at least one"),
        (good + "import Shop { total }", 8006, "does not declare"),
        (good + "import Shop { clampCost }", 8006, "private"),
        (good + "import Shop { price, price }", 8005, "alias"),
        (good + "module Cart { import Shop { price } }\nimport Cart { price }", 8006, "private"),
        (good + "pub fn main()->int=price()", 8006, "different scope"),
        (good + "pub fn main()->int=clampCost(8)", 8006, "different scope"),
        (good + "import Shop { price as total }\npub fn main()->int=price()", 8006, "different scope"),
        (good + "module Second {pub fn gift()->int=price()}", 8006, "different scope"),
        (good + "import Shop { price }\nmodule Second { pub fn gift()->int=price() }",
         8006, "different scope"),
        ("state money=6\nmodule Wallet {pub fn read()->int=money}", 8006, "different scope"),
        ("module Wallet {pub state money=1}", 8001, "persistent"),
        ("module Wallet {buffer money=[6]}", 8001, "persistent"),
        ("module Wallet {kernel fn read() {}}", 8001, "persistent"),
    ]
    ordinary = "fn amount(n:int)->int=n-1\npub fn main()->int=amount(8)"
    baseline = c.build(ordinary, 2)
    for code, status, message in probes:
        for target in (0, 2, 4):
            diagnostic(c, code, target, status, message)
            ensure(c.build(ordinary, 2) == baseline, "Stale module after a rejection")
    legacy = """const module=4
fn import(value:int)->int=value+2
fn old()->int=module
struct Token { n:int }
pub fn main()->int = import(old())
"""
    ensure(c.instance(c.build(legacy, 2))["main"](c.store) == 6, "Changed old spellings")
    fragments = [f"module Panel{i} {{pub fn cost()->int={i}}}\n" for i in range(256)]
    at_limit = "".join(fragments)
    select = "import Panel255 {cost} pub fn main()->int=cost()"
    ensure(c.instance(c.build(at_limit + select, 2))["main"](c.store) == 255, "Last module")
    try:
        c.build(at_limit + "module Overflow {}", 2)
    except ValueError as exc:
        ensure(exc.args[:2] == (8002, len(at_limit) + len("module ")), exc)
    else:
        raise AssertionError("Module count overflow")
    ensure(c.build(ordinary, 2) == baseline, "Module count survived a previous build")
    names = "".join(f"import Panel{i} {{cost as fee{i}}}\n" for i in reversed(range(256)))
    calls = "".join(f"total += fee{i}()\n" for i in range(256))
    assembled = at_limit + names + "pub fn main()->int { var total=0\n" + calls + "return total }"
    ensure(c.instance(c.build(assembled, 2))["main"](c.store) == sum(range(256)),
           "Same spelling linked to another module")

    lib, dep, root = [folder / n for n in ("original.vey", "caf\u00e9.vey", "main.vey")]
    lib.write_text(good)
    # A file exists under the import's apparent name. It must not be read.
    (folder / "Shop.vey").write_text(good)
    root.write_text("import Shop { price } pub fn main()->int=price()")
    absent = json.loads(cli(driver, "check", root, "--json", expected=1))["diagnostics"][0]
    ensure("Unknown module" in absent["message"], absent)
    prefix = "module Cart {\r\n  // 🍐\r\n  import Shop { /*🧵*/ "
    text = prefix + "clampCost }\r\n}\r\n"
    dep.write_bytes(text.encode())
    for op in ("check", "build", "test"):
        args = [driver, op, root, "--with", lib, "--with", dep]
        if op == "build":
            args += ["-o", folder/"bad.wasm"]
        issue = json.loads(cli(*args, "--json", expected=1))["diagnostics"][0]
        ensure(issue["file"] == str(dep) and issue["line"] == 3, issue)
        ensure(issue["byte"] == len(prefix.encode()), issue)
        ensure(issue["column"] == len(prefix.splitlines()[-1].encode("utf-16-le"))//2 + 1, issue)
        ensure(issue["length"] == len("clampCost") and "private" in issue["message"], issue)
    ensure(not (folder/"bad.wasm").exists(), "Partial artifact on error")
    where = diagnostic(c, joined([("a",good),("b",text),("c",root.read_text())]), 0,
                       8006, "private")
    ensure(where == len(good.encode()) + 3 + len(prefix.encode()), "Lost source offset")
    root.write_text("pub fn main()->int=clampCos(8)")
    issue = json.loads(cli(driver, "check", root, "--with", lib, "--json",
                           expected=1))["diagnostics"][0]
    ensure("clampCost" not in issue.get("hint",""), "Private name suggested to caller")


def debug(c):
    files = [
        ("other.vey", "module Other {fn read(xs:int[])->int=xs[0]}"),
        ("input.vey", "module Cart {\n fn read(xs:int[],i:int)->int {return xs[i]}\n"
                      " pub fn get(xs:int[],i:int)->int=read(xs,i)\n}"),
        ("main.vey", "import Cart { get as item }\nbuffer goods=[3,8]\n"
                     "pub fn main(i:int)->int=item(goods,i)"),
    ]
    for mode in (1, 2):
        binary = trace_build(c, files, mode, 100000)
        data = json.loads(binary.rsplit(b"\x05veyra", 1)[-1])
        ensure(data["debug"]["files"] == [name for name, _ in files], data)
        answer, _, _, faults = evaluate(c, binary, "main", [1], 1000)
        ensure(answer == 8 and not faults, "Alias changed calculation")
        _, _, _, faults = evaluate(c, binary, "main", [2], 1000)
        site, _, index, length = faults[0]
        ensure((site["source"], site["line"], site["code"], index, length) ==
               (1, 2, "V3001", 2, 2), faults)
    ensure(c.vm["tracing"](c.store, 0) == 0, "Clear debug mode")



def agent(driver, folder):
    root = ROOT / "examples/workshop"
    args = [root / "repair.vey", "repair", "--with", root / "market.vey", "--with", root / "forge.vey"]
    data = json.loads(cli(driver, "focus", *args, "--json", "--max-chars", "5600"))
    ensure(data["kind"] == "tested" and data["target"] == "repair", data)
    small = cli(driver, "focus", *args, "--module", "--max-chars", "5600").decode()
    for part in ("module Market {", "module Forge {", "import Market", "import Forge"):
        ensure(part in small, (part, small))
    ensure(small.count("test \"") == 1, "The focused run must have a single witness")
    # Change only a local expression. The two module tests must be included
    # in the full patch checks even though neither was the focus witness.
    replacement = folder / "value.txt"
    replacement.write_text("coins < price")
    proposed = folder / "proposed.vey"
    patch = [driver, "patch", *args, "--base", data["revision"], "--json",
             "--find", "price > coins", "--replacement", replacement]
    checked = json.loads(cli(*patch, "-o", proposed))
    ensure(checked["checks"]["original"] == 4 and checked["changed"], checked)
    before = (root / "repair.vey").read_text()
    ensure(proposed.read_text() == before.replace("price > coins", "coins < price"), checked)
    extra = folder / "extra.vey"
    extra.write_text('module New {} test "no extra declarations" { assert true }')
    err = json.loads(cli(*patch, "--tests", extra, expected=1))
    ensure(not err["ok"], err)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    args = parser.parse_args()
    build = args.build_dir.resolve()
    c = Compiler(build / "veyra.wasm")
    driver = build / "veyra"
    with tempfile.TemporaryDirectory() as work:
        folder = Path(work)
        workshop(c, driver, folder)
        equivalent(c)
        diagnostics(c, driver, folder)
        relative_sources(c, driver, folder)
        debug(c)
        agent(driver, folder)
    print("Explicit imports, aliases, original locations, compilation reuse and host ABI passed")


if __name__ == "__main__":
    main()
