# Ask for a change and check it locally

The native `focus` and `patch` commands are available on macOS and Linux. They work with a person, a local model or a coding agent. They do not contact a model or require a service account.

## Reduce the input

```sh
./build/veyra focus examples/ten/samples.vey clampByte --max-chars 1200
```

The first line identifies the exact base revision. It is followed by the request, the function and the selected definitions. A small input can already contain everything a reader needs. Use `--module` for a standalone source slice or `--json` for a machine-readable result. Keep the revision with the request. You control what the assistant receives.

The compiler resolves declarations and assembles context in [focusplan.vey](../compiler/engine/focusplan.vey). `--goal` lets you supply a specific change request. For example, an assistant can replace the call to `clamp` with explicit minimum and maximum operations.

## Try a small edit

Write the replacement expression to `build/answer.txt` and a new test to `build/boundary.vey`. The following example is self-contained and keeps the original file intact.

```sh
BASE=$(./build/veyra focus examples/ten/samples.vey clampByte | awk '/^Base / {print $2}')
printf '%s\n' 'min(255, max(0, n))' > build/answer.txt
printf '%s\n' 'test "endpoints" { assert clampByte(-1) == 0 assert clampByte(256) == 255 }' > build/boundary.vey
./build/veyra patch examples/ten/samples.vey clampByte --base "$BASE" --find 'clamp(n, 0, 255)' --replacement build/answer.txt --tests build/boundary.vey -o build/proposed.vey
./build/veyra test build/proposed.vey
```

Review `build/proposed.vey` alongside the original. The replacement must match a unique span inside the requested function. The tool checks the original tests alongside the new proposal. An edit against a stale source revision, ambiguous match or existing output file is rejected. For a repeat run, use a fresh destination.

Run the suite once more with `veyra test build/proposed.vey --checked`. It stops at an integer overflow that the assertions may miss. `patch` itself uses ordinary integers.

An accepted edit is evidence for the tested inputs. It does not prove general correctness. Review the diff, cover boundaries and isolate untrusted programs. See the [security policy](../SECURITY.md).
