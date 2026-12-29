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
	@printf 'Source files (bytes, excluding generated bootstrap and fixtures)\n'
	@wc -c compiler/engine/*.vey library/*.vey | awk 'END {print "Veyra compiler and library", $$1}'
	@wc -c compiler/driver.c compiler/win32.c compiler/object-cache.h compiler/host/*.h compiler/boot/prepare.c compiler/boot/stage.c compiler/boot/compare.c compiler/runtime/*.h | awk 'END {print "C hosts, runtime and bootstrap tools", $$1}'
	@wc -c examples/*.vey examples/*/*.vey tests/*.vey tests/host/*.vey tests/host/optimizer/*.vey tests/reject/*.vey | awk 'END {print "Veyra examples and tests", $$1}'

check: test
test: verify
	sh -eu tests/run.sh "$(BUILD)"

# Normal builds only need a C11 toolchain. The extended suite also needs
# Python, Wasmtime and a C++17 compiler. All inputs are local fixtures.
audit: test
	@for group in diagnostics library ten workspace debug scan_limits scan_tokens embedding linkage kernel flow grid population; do \
		$(PYTHON) -B tests/host/$$group.py --build-dir "$(BUILD)" || exit 1; \
	done
	$(PYTHON) -B tests/host/optimizer.py --build-dir "$(BUILD)" --native --atlas

sanitize-grids: verify
	$(PYTHON) -B tests/host/grid.py --build-dir "$(BUILD)" --cc "$(CC)" --sanitize

install: $(BUILD)/veyra
	mkdir -p "$(DESTDIR)$(PREFIX)/bin"
	install -m 755 "$(BUILD)/veyra" "$(DESTDIR)$(PREFIX)/bin/veyra"
