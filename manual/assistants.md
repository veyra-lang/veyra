# Editors and coding assistants

The language reference, diagnostics and examples can be consumed without an account or a model-specific server. The compiler does not send source to a model.

## Configure an editor

Download the [VS Code extension](https://veyra-lang.github.io/veyra/downloads/veyra.vsix). In the Extensions view, select Install from VSIX and choose the downloaded file. Open a `.vey` file. The extension includes syntax colouring, top-level definition lookup, completion snippets, formatting and diagnostics for the current document. Run Format Document on a syntactically complete file. The same formatter runs in the playground and in `veyra fmt`.

For another LSP client, install `@veyra-lang/veyra` and start `node_modules/.bin/veyra-lsp` over standard input and output. Associate the `veyra` language ID with `.vey`. The server uses UTF-16 positions and full document synchronisation. It publishes the first compiler diagnostic. Its definition lookup is file-local. For multi-file programs, run the CLI with `--with`.

The protocol follows [Language Server Protocol 3.17](https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/). The extension does not execute editor contents.

## Give a model a compact reference

```sh
npx veyra guide
npx veyra guide world --json
npx veyra guide ai --json
```

Topics include `start`, `properties`, `types`, `flow`, `arrays`, `ai`, `world`, `packet` and `bytes`. The JSON result has a format identifier, an `examples` map and plain text. Each example is an independent program checked by the test suite. A model that can read URLs can start with [llms.txt](https://veyra-lang.github.io/veyra/llms.txt). The index also links the full guide.

Here is a task description you can adapt.

```text
Write one .vey module.
Inputs are two real buffers with 256 elements each.
Export distance() returning the squared Euclidean distance as real.
Keep storage under 4096 payload bytes.
Include tests for identical vectors and one changed coordinate.
Use the local Veyra reference. Do not invent methods or host APIs.
Return the source and list the host-visible array names.
```

A short solution uses explicit buffers and one loop.

```veyra
buffer a: real[256]
buffer b: real[256]

pub fn distance() -> real {
    var sum = 0.0
    for i in 0..a.len { sum += sqr(a[i] - b[i]) }
    return sum
}

test "zero" { assert distance() == 0.0 }
test "one axis" {
    b[9] = 3.0
    assert distance() == 9.0
}
```

## Close the feedback loop

1. Pass the current example, memory ceiling and expected exports to the assistant.
2. Run `veyra check file.vey --max-bytes 16MiB --json`, replacing the ceiling with the application budget. For unsaved text, send the file on standard input to `veyra check - --json`.
3. Return just the first diagnostic and the relevant input lines. A proposed correction should preserve the public data layout.
4. Review the source. Run `veyra test file.vey --coverage --json` in an isolated environment. Do not grant a generated program access to credentials.
5. Check `manifest.footprint` and `manifest.functions`. If a valid program fails an example, use the [debugger](debugging.md) to return the failing values.

These interfaces are portable text and structured data. Ease of use has not been measured across all language models. A type-correct response can still encode a wrong algorithm. Check the [licence](https://github.com/veyra-lang/veyra/blob/main/LICENSE) before providing the project to any model or service.
