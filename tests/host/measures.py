"""Check marked arithmetic, source positions and reuse of the compiler instance."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

from optimizer import Compiler, ensure

HERE = Path(__file__).resolve().parents[2]
PREFIX = "\ufeff// Units 🌱\r\npub fn main() -> real = /* 🌍 */ "
CURVE = "curve Arm { 0s: 0deg, 1s: 90deg }\n"


def valid():
    for value in [
        "250ms + .75s", "1.25s - 2e2ms", "90deg - 45deg", "1s * 2 + 25ms",
        "min(20ms, 1s)", "max(1s, 0)", "mix(1s, 500ms, 30deg / 60deg)",
        "clamp(0, -180deg, 1_8_0deg)", "1s + (1s / 60deg) * 90deg",
        "sin(90deg) + cos(1.0)", "atan2(1s, 1ms) + 9deg",
        "asin(atan(0.5))", "asin(atan2(0.5, 1.0))", "smooth(200ms / 1s)",
        "sqr(10deg) / 5deg + 2deg", "sqrt(sqr(30ms)) + 1s",
        "real(500ms) + 90deg", "500ms + real(90deg)", "500ms |> real",
        "1ms / .001s + 2.0", "true ? 1s : 0.0", "match 1 {0 => 20ms, _ => 1s}",
        "1s + 0.0f32", "1.0e-3s + .5e2ms", "0e99ms + 1s", "floatBits(1s) |> real",
        "1s / 1s * (90deg + 0.0)", "10deg * (1s / 1ms) + 30deg",
    ]:
        yield "const Delay = 500ms\npub fn main() -> real = " + value
    yield "pub fn main() -> double = double(90deg) + 2s"
    yield "pub fn main() -> double = 5ms + 2s"
    yield "pub fn main() -> bool = 1s >= 500ms"
    yield "pub fn main(rate:real) -> real = rate * 1s + 90deg"
    yield "state x = 1s\npub fn main() -> real = x + 7deg"
    yield "pub fn main() -> real {var x = 1s x = 1deg return x + 2deg}"
    yield "fn f() -> real = 1s\npub fn main() -> real = f() + 90deg"
    yield "fn f(x:real=10ms) -> real = x + 90deg\npub fn main() -> real = f()"
    yield "buffer x:real[2]\npub fn main()->real {x[0]=1s return x[0]+90deg}"
    yield "fn scale()->real {let x=1s return x}\npub fn main(x:real)->real=x+90deg"
    yield "pub fn main() -> real {if true {let x=1s} let x=2deg return x+1deg}"
    yield "const A = 55ms\npub fn main()->real {let A = 2deg return A+4deg}"
    yield "const A=1s\npub fn main()->real {let b=A/2 return 1s-b}"
    yield "pub fn main()->real {let x=-0.0s return real(x)+1deg}"
    yield CURVE + "pub fn main()->real = Arm.at(250ms) + 5deg"
    yield CURVE + "pub fn main()->real = Arm.velocity(250ms) * 1s + 4deg"
    yield CURVE + "pub fn main()->real = Arm.period - 25ms"
    yield "curve Arm {0:0,1:1}\nconst Delay=1s\npub fn main()->real = sin(Arm.duration)"
    yield "curve Arm {0s:0,1s:1}\npub fn main()->real = Arm.at(100ms) * 90deg"
    yield "pub fn main()->real = 1.0 /* 5ms + 7deg */ + 2.0"
    yield "pub fn main()->real = 500ms + 1f32"
    yield "pub fn main()->real {let scalar=real(90deg) return scalar + 1s}"


def invalid():
    for term in [
        "500ms + 90deg", "90deg - 1s", "0deg + 0s", ".5s + 2e-2deg",
        "-(2s) + (+60deg)", "1s + 45deg * 2.0", "180deg + real(5) * 1ms",
        "clamp(90deg, 0, 100ms)", "min(45deg, 2s)", "max(30ms, 2deg)",
        "clamp(0, 1s, 90deg)", "mix(0s, 10deg, 0.5)", "mix(0s, 1s, 5deg)",
        "1s + (90deg / 2s) * 50ms", "1s * 1s + 1s",
        "abs(1ms) + round(2deg)", "floor(500ms) - ceil(90deg)",
        "sqrt(sqr(360deg)) + 2ms", "1s / 1deg + 1deg / 1s",
        "sin(1s)", "2ms |> cos", "tan(1ms)", "asin(30deg)", "smooth(50ms)",
        "atan2(0s, 0deg)", "atan2(1s, 2s) + 2ms", "true ? 100ms : 45deg",
        "match 1 {0 => 500ms, _ => 90deg}", "match 1s {90deg => 1.0, _ => 0.0}",
        "match 1 {0=>0.0, 1=>2s, _=>90deg}", "real(500ms + 90deg)",
    ]:
        yield PREFIX + term
    for op in ("<", ">", "==", "!=", "<=", ">="):
        yield "pub fn main()->bool = 1s " + op + " 1deg"
    yield "pub fn main() -> double = 100ms + 180deg"
    yield "const A=2ms\nconst B=A+1deg\npub fn main()->real=B"
    yield "state A = 2s + 5deg\npub fn main()->real=A"
    yield "pub fn main(t:real=2s+1deg)->real=t"
    yield "pub fn main()->real {let a=1s let b=a/2 return b+2deg}"
    yield "pub fn main()->real {let a:double=1s let b=a+90deg return 0.0}"
    yield "pub fn main()->real {let a=1s if false {let b=a+90deg} return a}"
    yield "pub fn main()->real {let a=90deg return 200ms+a}"
    yield "pub fn main()->real {let a=90deg return max(0,a) + 1s}"
    yield "fn f(x:real)->real=x\npub fn main()->real=f(90deg+250ms)"
    yield "pub fn main()->real=0.0\ntest \"bad\" {assert 1s != 1deg}"
    yield "curve Arm {0s:0deg,1s:2ms}\npub fn main()->real=0.0"
    yield "curve Arm {0s:0,90deg:1}\npub fn main()->real=0.0"
    for expr in ["Arm.at(10deg)", "Arm.velocity(45deg)", "Arm.at(1s) + 2s",
                 "Arm.duration + 1deg", "Arm.period + 45deg",
                 "Arm.velocity(0s) + 1deg", "Arm.velocity(0s) * 1s + 20ms"]:
        yield CURVE + "pub fn main()->real = " + expr


def product(time, angle):
    result = "(1.0"
    for n, unit in [(time, "s"), (angle, "deg")]:
        result += ((" * " if n > 0 else " / ") + "1" + unit) * abs(n)
    return result + ")"


def dimensions():
    for t in range(-7, 8):
        for a in range(-7, 8):
            left = product(t, a)
            right = product(-a, t)
            if t or a:
                yield False, PREFIX + left + " + " + right
            # Reconstruct each pair without ever crossing the exponent bound.
            step = 1 if t > 0 else -1
            adjusted = product(t - step, a) + (" * 1s" if step > 0 else " / 1s")
            yield True, PREFIX + left + " + " + adjusted
    for t, a in [(8, 0), (-8, 0), (0, 8), (0, -8), (7, 8), (-7, -8)]:
        yield True, PREFIX + product(t, a) + " + 1deg + 2deg"


def check(vm, text, accept, *, target=0, level=2, budget=0, tests=False):
    data, store = vm.vm, vm.store
    raw = text.encode("utf-8")
    ensure(data["configure"](store, level, budget, int(tests)) == 0, level)
    mem = data["memory"]
    mem.write(store, raw)
    size = data["compile"](store, len(raw), target, 1 << 28)
    start = data["inputCapacity"](store)
    def message(part):
        count = data["errorText"](store, part)
        return bytes(mem.read(store, start, start + count)).decode()
    if accept:
        ensure(size > 0, (text, size, data["errorOffset"](store), message(0)))
        ensure(not message(0) and not message(1), "stale diagnostic")
        return bytes(mem.read(store, start, start + size))
    ensure(size == -8007, (text, size, message(0)))
    ensure(data["errorCode"](store) == 8007, text)
    reason, hint = message(0), message(1)
    ensure("Incompatible units" in reason and "real(x)" in hint and "double(x)" in hint,
           (text, reason, hint))
    return (data["errorOffset"](store), data["errorWidth"](store), reason, hint)


def exercise(vm, reference=None):
    counts = {"valid": 0, "invalid": 0, "dimensions": 0, "reference": 0}
    samples = list(valid())
    for round in range(2):
        for case in invalid():
            check(vm, case, False)
            counts["invalid"] += 1
        for case in (samples if not round else reversed(samples)):
            actual = check(vm, case, True)
            if reference is not None:
                ensure(actual == reference.build(case, 2), case)
                counts["reference"] += 1
            counts["valid"] += 1
    for accept, case in dimensions():
        check(vm, case, accept)
        counts["dimensions"] += 1
    return counts


def records(vm, previous=None):
    intro = ("struct Path { time: real, angle: real }\n"
             "field dots: Path[2]\n"
             "fn helper()->real {let r=1s let a=2s let b=3s return r+a+b}\n"
             "pub fn main()->real {")
    form = "Path(angle:90deg,time:500ms)"
    count = 0
    for term in [
        "let p=" + form + " return p.time + p.angle",
        "let p=" + form + " let copy=p return copy.angle - 2s",
        "let p=" + form + " let copy=p return copy.time - 2deg",
        "let p=Path(angle:90deg,time:1s+2deg) return p.time",
        "let p=" + form + " return clamp(0,p.time,p.angle)",
        "let p=" + form + " return p.angle / p.time + 1s",
        "let p=" + form + " let q=Path(time:p.time,angle:p.angle) return q.angle + 1ms",
    ]:
        check(vm, intro + term + "}", False)
        count += 1
    for term in [
        "let p=" + form + " return p.angle / p.time * 2s + 1deg",
        "let p=" + form + " let copy=p return copy.time - 1s",
        "let p=" + form + " let copy=p return copy.angle - 1deg",
        "var p=" + form + " p.angle=1s return p.angle+2s",
        "var p=" + form + " let copy=p return copy.angle+1s",
        "let p=dots[0] return p.time+1deg",
        "let p=dots[0] return p.angle+1s",
    ]:
        source = intro + term + "}"
        actual = check(vm, source, True)
        if previous is not None:
            ensure(actual == previous.build(source, 2), source)
        count += 1
    span = ("buffer x:real[2]\n"
            "fn pass(dst:mut real[]){for i,v in dst {dst[i] = v + 1s}}\n"
            "pub fn main()->real {pass(x) return x[0]+1deg}")
    check(vm, span, True)
    check(vm, span.replace("v + 1s", "v + (1s + 2deg)"), False)
    return count + 2


def profiles(vm, previous=None):
    text = (CURVE + "const Tick = 50ms\n"
            "pub fn main() -> real {let t=10*Tick return Arm.at(t) + 10deg}\n")
    bad = text.replace("10deg", "10ms")
    count = 0
    for target in range(8):
        for level, budget in [(0, 0), (1, 0), (2, 0), (2, 9)]:
            config = dict(target=target, level=level, budget=budget)
            check(vm, bad, False, **config)
            actual = check(vm, text, True, **config)
            if previous is not None:
                ensure(actual == previous.build(text, level, budget, target), config)
            count += 2
    for mode in [1, 2]:
        for target in [3, 4]:
            ensure(vm.vm["tracing"](vm.store, mode) == 0, mode)
            check(vm, bad, False, target=target)
            actual = check(vm, text, True, target=target)
            if previous is not None:
                ensure(previous.vm["tracing"](previous.store, mode) == 0, mode)
                ensure(actual == previous.build(text, 2, 0, target), (mode, target))
            count += 2
    for engine in [vm, previous]:
        if engine is not None:
            ensure(engine.vm["tracing"](engine.store, 0) == 0, "clear tracing")
    check(vm, 'test "time" {assert 1s == 1deg}', False, target=3, tests=True)
    check(vm, 'test "time" {assert 1s == 1000ms}', True, target=3, tests=True)
    return count + 2


def native(vm, executable):
    count = 0
    with tempfile.TemporaryDirectory(prefix="measure-") as work:
        source = Path(work) / "clock_λ.vey"
        first = Path(work) / "earlier.vey"
        first.write_text("const Delay = 1s\n", encoding="utf-8")
        for text, token in [
            (PREFIX + "500ms + 90deg", "+"),
            (PREFIX + "1e2ms - 180deg", "-"),
            (PREFIX + "min(90deg,Delay)", "min"),
            (PREFIX + "sin(250ms)", "250ms"),
            (PREFIX + "mix(0s,1s,90deg)", "90deg"),
            (PREFIX.replace("real", "bool") + "15deg <= 2ms", "<="),
        ]:
            source.write_bytes(text.encode())
            offset = text.rindex(token)
            result = subprocess.run([executable, "check", source, "--with", first, "--json"],
                                    capture_output=True, timeout=30)
            ensure(result.returncode == 1, (text, result.stdout, result.stderr))
            issue = json.loads(result.stdout)["diagnostics"][0]
            line = text[:offset].splitlines()[-1]
            ensure(issue["file"] == str(source) and issue["line"] == 2, issue)
            ensure(issue["code"] == issue["sourceCode"] == "V8007", issue)
            ensure(issue["byte"] == len(text[:offset].encode()), issue)
            ensure(issue["column"] == len(line.encode("utf-16-le")) // 2 + 1, issue)
            ensure(issue["length"] == len(token) and "real(x)" in issue["hint"], issue)
            merged = first.read_text() + "\n;\n" + text
            at, width, reason, hint = check(vm, merged, False)
            ensure(at == len(merged[:merged.rindex(token)].encode()) and width == len(token), issue)
            ensure(reason == issue["message"] and hint == issue["hint"], issue)
            count += 1
        for text in ["pub fn main()->real=1.0%2s", "pub fn main()->bool=2s",
                     "pub fn main()->real=4msx", "pub fn main()->real=missing+90deg"]:
            source.write_bytes(text.encode())
            result = subprocess.run([executable, "check", source, "--json"],
                                    capture_output=True, timeout=30)
            ensure(result.returncode == 1, text)
            item = json.loads(result.stdout)["diagnostics"][0]
            ensure("Incompatible units" not in item["message"], item)
            count += 1
    return count


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=HERE / "build")
    parser.add_argument("--reference", type=Path, help="Optional earlier compiler Wasm")
    args = parser.parse_args()
    previous = Compiler(args.reference) if args.reference else None
    compiler = Compiler(args.build_dir / "veyra.wasm")
    results = exercise(compiler, previous)
    results["records"] = records(compiler, previous)
    results["profiles"] = profiles(compiler, previous)
    results["native"] = native(compiler, (args.build_dir / "veyra").resolve())
    print(json.dumps(results, sort_keys=True))
