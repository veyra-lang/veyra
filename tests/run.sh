# Called with sh -eu. Run only local fixtures from this checkout.
compiler="$1/veyra"
checked=0
suites=0
for file in examples/*.vey examples/dispatch/run.vey examples/tour/*.vey examples/ten/*.vey tests/*.vey tests/host/initializers.vey
do
    "$compiler" check "$file"
    checked=$((checked+1))
    if grep -q '^test ' "$file"; then
        printf '%s\n' "$file"
        "$compiler" test "$file"
        suites=$((suites+1))
    fi
done
"$compiler" check examples/ledger/transformer.vey --with examples/ledger/shape.vey
# Both libraries declare cost, clampCost and Quote independently.
shop=examples/workshop
"$compiler" check "$shop/repair.vey" --with "$shop/market.vey" --with "$shop/forge.vey"
"$compiler" test "$shop/repair.vey" --with "$shop/market.vey" --with "$shop/forge.vey"
checked=$((checked+1))
suites=$((suites+1))
# ReplayMath is optional. Its named block must be supplied explicitly.
for file in examples/replay/courier.vey tests/host/replay/edges.vey
do
    "$compiler" check "$file" --with library/replay.vey
    "$compiler" test "$file" --with library/replay.vey
    checked=$((checked+1))
    suites=$((suites+1))
done
test "$("$compiler" run examples/replay/courier.vey --with library/replay.vey)" = 731
# Wrapping operators give the same answers when other overflow stops.
test "$("$compiler" run examples/replay/courier.vey --with library/replay.vey --checked)" = 731
"$compiler" test tests/wrapping.vey --checked
"$compiler" test tests/enums.vey --checked
"$compiler" test tests/host/numeric.vey --with library/numeric.vey
checked=$((checked+1))
suites=$((suites+1))
# The atomic C module is opt-in. The ordinary interface still exits on a trap.
"$compiler" build examples/host/atomic/shop.vey --module-c --prefix shop --atomic --budget 2000 -o "$1/shop.c"
"${CC:-cc}" -std=c11 -O2 -ffp-contract=off -fno-math-errno "$1/shop.c" examples/host/atomic/main.c -lm -o "$1/purchase"
"$1/purchase"
"$compiler" build examples/flow.vey --native --threads 4 -o "$1/threaded"
"$compiler" build examples/flow.vey --metadata -o "$1/flow.wasm"
"$compiler" build examples/flow.vey --scalar --strip -o "$1/flow-scalar.wasm"
"$compiler" build examples/hello.vey --lib --prefix totals -o "$1/totals.a"
"$compiler" inspect examples/flow.vey -o "$1/interface.json"
grep -q '"flows"' "$1/interface.json"
test -s "$1/totals.h"
test -s "$1/totals.a"
test -s "$1/flow.wasm"
test -s "$1/flow-scalar.wasm"
test "$("$1/threaded")" = "$("$compiler" run examples/flow.vey)"
test "$("$compiler" run examples/hello.vey)" = 385
test "$("$compiler" run examples/tour/basin.vey)" = 27
test "$("$compiler" run examples/factorial.vey 25 --show product)" = 15511210043330985984000000
test "$("$compiler" run examples/ten/quarry.vey)" = 153
# The test runner keeps checks that may inhibit optimizations. Exercise
# the optimized player and the native module emitter independently.
test "$("$compiler" run tests/population.vey)" = 24777
"$compiler" build tests/population.vey --module-c -o "$1/population.c"
"${CC:-cc}" -std=c11 -O2 -c "$1/population.c" -o "$1/population.o"
if "$compiler" run examples/checked.vey spend 55 --checked > "$1/checked.txt" 2>&1; then
    printf 'Expected an overflow in examples/checked.vey\n' >&2
    exit 1
fi
grep -q 'V3009 at checked.vey:11:21' "$1/checked.txt"

for invalid in tests/reject/*.vey; do
    if "$compiler" check "$invalid" --json > "$1/rejected.json" 2>&1; then
        printf 'Expected rejection of %s\n' "$invalid" >&2
        exit 1
    fi
    grep -q '"code":"V[0-9]' "$1/rejected.json" || { cat "$1/rejected.json"; exit 1; }
done
printf 'Checked %d programs and the multi-file decoder. %d native test suites passed.\n' "$checked" "$suites"
