#ifndef VEYRA_MESSAGES_H
#define VEYRA_MESSAGES_H

static const char *message(int n) {
    switch (n) {
    case 2401:
        return "Give the view a quoted title.";
    case 2402:
        return "Choose plot, bars, scatter, path or heatmap.";
    case 2403:
        return "Use at most 32 views in one module.";
    case 2404:
        return "A view title needs 1 to 100 characters on one line.";
    case 2405:
        return "View titles must be unique.";
    case 2406:
        return "Choose a fixed buffer, a tensor or a named column such as particles.x.";
    case 2407:
        return "Both coordinates must have the same number of samples.";
    case 2408:
        return "Use positive constant dimensions that match the sample count.";
    case 2501:
        return "A kernel is a void block that takes only real arguments.";
    case 2502:
        return "Use one each loop or a single matmul or affine call.";
    case 2503:
        return "Only real arithmetic and supported math operations can run on a GPU.";
    case 2504:
        return "A GPU kernel must access the current row in a column long enough for every row.";
    case 2505:
        return "Write to a real column in this row. State changes need a sequential function.";
    case 2506:
        return "A GPU kernel constant must be finite.";
    case 2507:
        return "A kernel supports at most 4096 uniform inputs.";
    case 2508:
        return "Matrix dispatch exceeds the WebGPU limit.";
    case 2510:
        return "A flow is a void block that takes only real arguments.";
    case 2511:
        return "A flow can only call kernel functions.";
    case 2512:
        return "Pass a finite constant or a flow parameter to this kernel.";
    case 2513:
        return "Add at least one kernel call to this flow.";
    case 2601:
        return "Use elements of the same type or convert them explicitly.";
    case 2602:
        return "The number of initial values must match the declared buffer length.";
    case 2603:
        return "Provide at least one initial value or declare a positive buffer length.";
    case 2604:
        return "A buffer initializer needs constant values. Compute other values inside a function.";
    case 2605:
        return "A repeated value needs a positive constant count.";
    case 2606:
        return "Use 0 <= start <= end <= buffer.len. The end position is excluded.";
    case 2607:
        return "Use buffer.fill(value), buffer.fill(value, start) or buffer.fill(value, start, end).";
    case 8017:
        return "Use an ASCII letter followed by letters, digits or single underscores.";
    case 8018:
        return "Use the name of a declared big integer with --show.";
    case 8019:
        return "Incompatible native options.";
    case 8020:
        return "Use --trace with WebAssembly metadata and valid source units.";
    case 8001:
        return "This declaration is not supported by this compiler version.";
    case 8002:
        return "A compiler workspace limit was reached.";
    case 8003:
        return "Invalid token or unterminated comment or string.";
    case 8004:
        return "Expected a different token.";
    case 8005:
        return "A name is already in use.";
    case 8006:
        return "Unknown name or field.";
    case 8007:
        return "The value has the wrong type or a result is missing.";
    case 8008:
        return "Expected a writable destination.";
    case 8009:
        return "Invalid arguments or parameter defaults.";
    case 8010:
        return "Check all return paths, guards and loop exits.";
    case 8011:
        return "A compile-time constant is required.";
    case 8012:
        return "Invalid storage size or constant index.";
    case 8013:
        return "Declared storage exceeds the memory limit.";
    case 8014:
        return "Export pub fn main or select an existing public function with --entry.";
    case 8015:
        return "Invalid number or number outside its type.";
    case 2617:
        return "Check the snapshot expression.";
    case 8021:
        return "Use a relative .vey file in the source directory.";
    case 8022:
        return "Cannot open the imported .vey file. Check the path and avoid symbolic links.";
    case 8023:
        return "Cyclic source import. Remove the edge that imports a file already being loaded.";
    case 8016:
        return "Unknown compilation target.";
    default:
        return "Unexpected compiler failure.";
    }
}

static void json_text(FILE *stream, const char *value) {
    fputc('"', stream);
    for (const unsigned char *p = (const unsigned char *)value; *p; ++p) {
        if (*p < 32 || *p == 127)
            fprintf(stream, "\\u%04x", (unsigned)*p);
        else {
            if (*p == '"' || *p == '\\')
                fputc('\\', stream);
            fputc(*p, stream);
        }
    }
    fputc('"', stream);
}

/* Display the compiler's diagnostic without guessing source token boundaries.
   A host-side argument error can also arrive before a compilation. */
static const char *diagnostic_text(int part, const char *fallback) {
    int32_t n = vx_errorText(part);
    if (n <= 0 || n >= 8388608)
        return fallback;
    uint8_t *bytes = vx_output();
    bytes[n] = 0;
    return (const char *)bytes;
}

static void show_diagnostic(const char *file, const uint8_t *text, size_t offset, int code,
                           int as_json) {
    size_t line = 1, col = 1;
    for (size_t j = 0; j < offset; ++j) {
        uint8_t c = text[j];
        if (c == '\n' || c == '\r') {
            if (c == '\r' && j + 1 < offset && text[j + 1] == '\n')
                ++j;
            ++line;
            col = 1;
        } else if ((c & 0xc0) != 0x80) {
            col += c >= 0xf0 ? 2 : 1;
        }
    }
    const char *reason = diagnostic_text(0, message(code));
    if (as_json) {
        fputs("{\"file\":", stdout);
        json_text(stdout, file);
        printf(",\"line\":%zu,\"column\":%zu,\"byte\":%zu,\"code\":\"V%d\",\"message\":", line, col,
               offset, code);
        json_text(stdout, reason);
        int source_code = vx_errorCode();
        printf(",\"length\":%d,\"sourceCode\":\"V%d\"", (int)vx_errorWidth(),
               source_code > 0 ? source_code : code);
        const char *hint = diagnostic_text(1, NULL);
        if (hint) {
            fputs(",\"hint\":", stdout);
            json_text(stdout, hint);
        }
        putchar('}');
    } else {
        fprintf(stderr, "%s:%zu:%zu  V%d  %s", file, line, col, code, reason);
        const char *hint = diagnostic_text(1, NULL);
        if (hint)
            fprintf(stderr, " %s", hint);
        fputc('\n', stderr);
    }
}

/* The first error remains selected outside this reporting loop. A driver
   error such as a file size limit can precede any call to compile(). */
static void diagnostic_at(int code, size_t offset, size_t length);
static int diagnostic(int code, size_t offset, size_t length) {
    int n = vx_diagnosticCount();
    if (json) fputs("{\"ok\":false,\"diagnostics\":[", stdout);
    diagnostic_at(code, offset, length);
    for (int i = 1; i < n; ++i) {
        int next = vx_selectDiagnostic(i);
        if (!next) break;
        if (json) putchar(',');
        diagnostic_at(next, (size_t)vx_errorOffset(), length);
    }
    if (n > 1) vx_selectDiagnostic(0);
    if (json) puts("]}");
    return 1;
}

#endif
