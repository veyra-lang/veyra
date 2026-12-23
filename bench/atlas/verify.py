"""Recompute the evidence in atlas.json. Use Python 3, no dependencies."""
from collections import Counter
import json
import math
from pathlib import Path
from statistics import median
from cases import cases

here = Path(__file__).resolve().parent
load = lambda name: json.loads((here / name).read_text(encoding="utf-8"))
report = load("../../results/atlas.json")
rows = report["rows"]
fixtures = load("generated/fixtures.json")
tasks = load("generated/tasks.json")
rounds = report["rounds"]
assert len(rows) == len(tasks) == len(cases) == 120
assert len(set(row["id"] for row in rows)) == 120
assert list(Counter(t["group"] for t in rows).values()) == [10] * 12
assert rounds == 21
assert report["seeds"] == [f["seed"] for f in fixtures]
assert report["timedSeed"] == fixtures[-1]["seed"]
assert len(fixtures) == 4
for f in fixtures:
    a, b = f["a"], f["b"]
    assert len(a) == len(b) == 4096
    assert len(f["results"]) == 120
    x, y = [v / 256 for v in a], [v / 256 for v in b]
    for i, (_, _, reference) in enumerate(cases):
        assert tasks[i]["id"] == rows[i]["id"] == reference.__name__
        args = (x, y, [0.] * 4096, [0.] * 4096) if reference.__code__.co_varnames[0] == "x" else (a, b, [0] * 4096, [0] * 4096)
        answer = reference(*args)
        assert answer == f["results"][i], (reference.__name__, answer, f["results"][i])
    # Independent 3x3 neighbourhood reconstruction using row boundaries.
    expected = 0
    for top in range(62):
        for left in range(62):
            nine = [a[row * 64 + col] for row in range(top, top + 3) for col in range(left, left + 3)]
            expected += max(nine) - min(nine)
    assert f["results"][[t["id"] for t in tasks].index("morph")] == expected
assert [f["results"][53] for f in fixtures if f["seed"] == 341098] == [788732]

samples = 0
for platform, group in zip(["web", "native"], report["order"]["groups"]):
    positions = [Counter() for row in rows]
    for r in range(rounds):
        order = [(47 * j + 17 * r) % len(rows) for j in range(len(rows))]
        assert len(set(order)) == len(rows)
        for i in order:
            positions[i][(i + r) % len(group)] += 1
    assert all(len(p) == len(group) and max(p.values()) - min(p.values()) <= 1 for p in positions)
    outcomes = Counter()
    ratios = []
    for row in rows:
        rec = row[platform]
        impl = rec["results"]
        assert set(impl) == set(group + (["Python"] if platform == "web" else ["Go"]))
        for name, result in impl.items():
            raw = result["raw"]
            assert len(raw) == rounds and result["batch"] > 0
            assert all(math.isfinite(x) and x > 0 for x in raw)
            assert result["median"] == median(raw)
            assert result["lo"] == sorted(raw)[int(rounds * .05)]
            assert result["hi"] == sorted(raw)[int(rounds * .95)]
            samples += len(raw)
        rust, veyra = impl["Rust"], impl["Veyra"]
        ratio = rust["median"] / veyra["median"]
        assert rec["ratio"] == ratio
        ratios.append(ratio)
        state, bootstrap = 421, []
        for iteration in range(800):
            indices = []
            for _ in range(rounds):
                state = (state * 1664525 + 1013904223) % 2**32
                indices.append(state * rounds // 2**32)
            lhs = median(rust["raw"][i] for i in indices)
            rhs = median(veyra["raw"][i] for i in indices)
            bootstrap.append(lhs / rhs)
        bootstrap.sort()
        low, high = bootstrap[20], bootstrap[-21]
        assert [low, high] == rec["ci"]
        outcomes["Veyra" if low > 1 else "Rust" if high < 1 else "unclear"] += 1
    print(platform, f"{median(ratios):.3f}x", dict(outcomes))
assert samples == 25200
print("Verified", samples, "measurements and 480 reference outputs")
