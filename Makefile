# Bootstrap with make, a C11 toolchain and the system math library.
BUILD ?= build
CFLAGS ?= -O2
VEYCFLAGS = $(CFLAGS) -std=c11 -ffp-contract=off -fno-math-errno
ENGINE = compiler/engine/order $(wildcard compiler/engine/*.vey library/*.vey compiler/runtime/*.h)
BOOT = compiler/boot
HOST = compiler/driver.c compiler/object-cache.h $(wildcard compiler/host/*.h)
.DELETE_ON_ERROR:
.PHONY: all verify

all: $(BUILD)/veyra $(BUILD)/veyra.wasm

$(BUILD):
	mkdir -p "$@"

$(BUILD)/prepare: $(BOOT)/prepare.c | $(BUILD)
	$(CC) $(VEYCFLAGS) $< -o "$@"

$(BUILD)/compiler.vey: $(BUILD)/prepare $(ENGINE)
	$(BUILD)/prepare > "$@"

$(BUILD)/seed: $(BOOT)/stage.c $(BOOT)/seed.c | $(BUILD)
	$(CC) $(VEYCFLAGS) $^ -lm -o "$@"

$(BUILD)/stage1.c: $(BUILD)/seed $(BUILD)/compiler.vey
	$(BUILD)/seed c < $(BUILD)/compiler.vey > "$@"

$(BUILD)/stage1: $(BOOT)/stage.c $(BUILD)/stage1.c
	$(CC) $(VEYCFLAGS) $^ -lm -o "$@"

$(BUILD)/veyra.c: $(BUILD)/stage1 $(BUILD)/compiler.vey
	$(BUILD)/stage1 c < $(BUILD)/compiler.vey > "$@"

$(BUILD)/veyra.wasm: $(BUILD)/stage1 $(BUILD)/compiler.vey
	$(BUILD)/stage1 wasm < $(BUILD)/compiler.vey > "$@"

$(BUILD)/veyra: $(BUILD)/veyra.c $(HOST)
	$(CC) $(VEYCFLAGS) compiler/driver.c $(BUILD)/veyra.c -lm -o "$@"

verify: all
	$(BUILD)/veyra build $(BUILD)/compiler.vey --module-c -o $(BUILD)/rebuilt.c
	$(BUILD)/veyra build $(BUILD)/compiler.vey --strip -o $(BUILD)/rebuilt.wasm
	cmp $(BUILD)/veyra.c $(BUILD)/rebuilt.c
	cmp $(BUILD)/veyra.wasm $(BUILD)/rebuilt.wasm

.PHONY: test check audit sanitize-grids install sources
PYTHON ?= python3
PREFIX ?= /usr/local

sources:
	@printf 'Compiler implementation by source bytes (excluding generated compiler/boot/seed.c)\n'
	@find compiler -type f \( -name '*.vey' -o -name '*.c' -o -name '*.h' \) \
	  ! -path 'compiler/boot/seed.c' -exec wc -c {} + | LC_ALL=C awk '\
	    $$NF ~ /\.vey$$/ {v += $$1; nv++} \
	    $$NF ~ /\.[ch]$$/ {c += $$1; nc++} \
	    END {if (!v || !c) exit 1; \
	      printf "Veyra  %3d files  %8d bytes  %5.1f%%\n", nv, v, v*100/(v+c); \
	      printf "C      %3d files  %8d bytes  %5.1f%%\n", nc, c, c*100/(v+c)}'
	@printf '\nOther source groups (excluded from the percentages)\n'
	@wc -c library/*.vey | awk 'END {print "Veyra standard library", $$1}'
	@wc -c compiler/boot/seed.c | awk 'END {print "Generated C bootstrap", $$1}'
	@find examples tests -type f -name '*.vey' ! -path 'tests/atlas/suite.vey' \
	  -exec wc -c {} + | awk '$$NF ~ /\.vey$$/ {bytes += $$1} END {print "Veyra examples and tests", bytes}'
	@find tests/host -type f -name '*.py' -exec wc -c {} + | \
	  awk '$$NF ~ /\.py$$/ {n++; bytes += $$1} END {print "Python host tests", n, "files", bytes, "bytes"}'

check: test
test: verify
	sh -eu tests/run.sh "$(BUILD)"

# Normal builds only need a C11 toolchain. The extended suite also needs
# Python, Wasmtime and a C++17 compiler. All inputs are local fixtures.
audit: test
	$(PYTHON) -B tests/host/words.py --build-dir "$(BUILD)" --cc "$(CC)"
	$(PYTHON) -B tests/host/stride_native.py --build-dir "$(BUILD)" --cc "$(CC)"
	$(PYTHON) -B tests/host/list_ranges.py --build-dir "$(BUILD)" --cc "$(CC)"
	$(PYTHON) -B tests/host/locations.py --build-dir "$(BUILD)"
	$(PYTHON) -B tests/host/measures.py --build-dir "$(BUILD)"
	$(PYTHON) -B tests/host/replay.py --build-dir "$(BUILD)" --cc "$(CC)"
	$(PYTHON) -B tests/host/atomic.py --build-dir "$(BUILD)" --cc "$(CC)"
	@for group in diagnostics quality cache actions metered snapshots compact invariants ranking byte_scan product_values library ten workspace buffer_parameters records enums checked transforms writable modules debug scan_limits scan_tokens embedding linkage kernel flow grid population; do \
		$(PYTHON) -B tests/host/$$group.py --build-dir "$(BUILD)" || exit 1; \
	done
	$(PYTHON) -B tests/host/optimizer.py --build-dir "$(BUILD)" --native --atlas
	$(PYTHON) -B tests/host/window.py --build-dir "$(BUILD)"
	$(PYTHON) -B tests/host/forwarding.py --build-dir "$(BUILD)" --cc "$(CC)"
	$(PYTHON) -B tests/host/boundary.py --build-dir "$(BUILD)" --cc "$(CC)"
	$(PYTHON) -B tests/host/checked_bounds.py --build-dir "$(BUILD)" --cc "$(CC)"
	$(PYTHON) -B tests/host/reverse.py --build-dir "$(BUILD)" --cc "$(CC)" --widths
	$(PYTHON) -B tests/host/table_digits.py --build-dir "$(BUILD)" --cc "$(CC)"

sanitize-grids: verify
	$(PYTHON) -B tests/host/grid.py --build-dir "$(BUILD)" --cc "$(CC)" --sanitize

install: $(BUILD)/veyra
	mkdir -p "$(DESTDIR)$(PREFIX)/bin"
	install -m 755 "$(BUILD)/veyra" "$(DESTDIR)$(PREFIX)/bin/veyra"
