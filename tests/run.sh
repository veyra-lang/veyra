# Called with sh -eu. Run only local fixtures from this checkout.
compiler="$1/veyra"
checked=0
suites=0
for file in examples/*.vey examples/tour/*.vey examples/ten/*.vey tests/*.vey tests/host/initializers.vey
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

for invalid in tests/reject/*.vey; do
    if "$compiler" check "$invalid" --json > "$1/rejected.json" 2>&1; then
        printf 'Expected rejection of %s\n' "$invalid" >&2
        exit 1
    fi
    grep -q '"code":"V[0-9]' "$1/rejected.json" || { cat "$1/rejected.json"; exit 1; }
done
printf 'Checked %d programs and the multi-file decoder. %d native test suites passed.\n' "$checked" "$suites"
