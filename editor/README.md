# Veyra for VS Code

Open a `.vey` file to see syntax colours, file-level declarations and errors in the Problems panel. Hover a function call to see its signature. Go to Definition jumps to a local or top-level declaration in the same file. Type `example` in the completion menu for a complete program.

The extension runs a local copy of the compiler front end. It never runs the document. Checks stop at the first compiler error and skip documents over 512,000 UTF-16 code units. For a program split across files use `veyra check main.vey --with shared.vey` in the terminal.

[Language guide](https://veyra-lang.github.io/veyra/guide/) · [Sources](https://github.com/veyra-lang/veyra/tree/main/editor)

Use Format Document on a syntactically complete source file. The extension and `veyra fmt` use the same token-preserving formatter.
