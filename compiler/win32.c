/* Win32 host for the Veyra compiler. File names and subprocess arguments
   stay in UTF-16. Source, generated code and diagnostics use UTF-8. */
#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0600
#endif
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <errno.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <wchar.h>
#include <windows.h>

#include "host/abi.h"

enum { INPUT_SIZE = 2097152, OUTPUT_SIZE = 8388608, MAX_UNITS = 256, PATH_CAP = 32768 };
typedef struct {
    const wchar_t *path;
    size_t start;
    BY_HANDLE_FILE_INFORMATION id;
    int has_id;
} Unit;

static Unit units[MAX_UNITS];
static int count, current, json;
static wchar_t destination[PATH_CAP];
static uint8_t *input, *output;

static int usage(FILE *stream) {
    fputs("Veyra " VEYRA_VERSION " for Windows\n\n"
          "  veyra check FILE [--json]\n"
          "  veyra inspect FILE [--native [--prefix NAME] [--atomic --budget N]] [--tests] [-o API.json]\n"
          "  veyra build FILE -o OUT [--metadata | --strip | --c]\n"
          "  veyra build FILE --module-c [--prefix NAME] [--atomic --budget N] -o NAME.c\n"
          "  veyra build FILE --native --cc COMPILER.exe -o OUT.exe\n"
          "  veyra build FILE --lib --cc COMPILER.exe [--prefix NAME] -o NAME.a\n"
          "  veyra run FILE [FUNCTION] [ARGS...] --cc COMPILER.exe\n"
          "  veyra test FILE [--json] --cc COMPILER.exe\n"
          "  veyra test FILE --wasm -o TESTS.wasm\n\n"
          "  --with FILE        Add a preceding source unit (repeatable)\n"
          "  --max-bytes N      Limit declared storage (default 268435456 bytes)\n"
          "  --budget N         Limit function calls and loop iterations\n"
          "  --entry NAME       Choose a public function for a native executable\n"
          "  --show NAME        Print a declared big integer after a native run\n"
          "  --threads N        Run independent row kernels on up to 64 lanes\n"
          "  --scalar           Emit portable WebAssembly without SIMD\n"
          "  --no-opt           Disable loop and index optimizations\n"
          "  --update           Preview test snapshots. Add -o NEW.vey to save a new copy\n"
          "  --checked          Stop on integer overflow (default for run and test)\n"
          "  --cpu native       Target this CPU for --native or --lib builds\n"
          "  --metadata         Include a veyra custom section in WebAssembly\n"
          "  --trace            Add debugger callbacks and source metadata to WebAssembly\n"
          "  --strip            Write bare WebAssembly (default)\n"
          "  --incremental DIR  Reuse one verified native object in a private directory\n"
          "  --debug            Use -O0 -g and map native code to Veyra lines\n"
          "  --size             Choose a small executable or scalar Wasm\n"
          "  --balanced         Compile native code with -O2\n"
          "  --release          Optimize native code for speed (-O3, default)\n"
          "  --cc PATH          Path to MinGW-w64 GCC, Clang or Zig\n"
          "  --ar PATH          Optional archiver path for --lib\n\n"
          "Use - to read UTF-8 source from standard input.\n",
          stream);
    return stream == stdout ? 0 : 2;
}

static const char *utf8(const wchar_t *path) {
    static char buffer[4 * PATH_CAP];
    return WideCharToMultiByte(CP_UTF8, 0, path, -1, buffer, sizeof(buffer), NULL, NULL) ? buffer
                                                                                         : "<file>";
}

static int io_failure(const char *action, const wchar_t *path, DWORD code) {
    fprintf(stderr, "%s %s (Windows error %lu).\n", action, utf8(path), (unsigned long)code);
    return 0;
}

#include "host/messages.h"

static void diagnostic_at(int code, size_t offset, size_t length) {
    if (offset > length)
        offset = length;
    int which = current;
    while (which > 0 && units[which].start > offset)
        --which;
    size_t start = units[which].start;
    show_diagnostic(utf8(units[which].path), input + start, offset - start, code, json);
}

/* Return +1 on success, 0 on I/O errors, -1 on arena overflow. */
static int read_unit(Unit *unit, size_t *length) {
    int from_stdin = wcscmp(unit->path, L"-") == 0;
    HANDLE h = from_stdin ? GetStdHandle(STD_INPUT_HANDLE)
                          : CreateFileW(unit->path, GENERIC_READ, FILE_SHARE_READ, NULL,
                                        OPEN_EXISTING, FILE_FLAG_SEQUENTIAL_SCAN, NULL);
    if (!h || h == INVALID_HANDLE_VALUE)
        return io_failure("Cannot open", unit->path, GetLastError());
    unit->start = *length;
    int result = 1;
    DWORD error = 0;
    if (!from_stdin) {
        if (GetFileType(h) != FILE_TYPE_DISK || !GetFileInformationByHandle(h, &unit->id)) {
            error = GetLastError();
            result = 0;
        } else
            unit->has_id = 1;
    }
    while (result > 0) {
        uint8_t extra;
        DWORD room = (DWORD)(INPUT_SIZE - *length), n = 0;
        if (!ReadFile(h, room ? input + *length : &extra, room ? room : 1, &n, NULL)) {
            error = GetLastError();
            if (!(from_stdin && error == ERROR_BROKEN_PIPE))
                result = 0;
            break;
        }
        if (!n)
            break;
        if (!room) {
            result = -1;
            break;
        }
        *length += n;
    }
    if (!from_stdin)
        CloseHandle(h);
    if (!result)
        return io_failure("Cannot read", unit->path, error);
    return result;
}

static int same_identity(const BY_HANDLE_FILE_INFORMATION *a, const BY_HANDLE_FILE_INFORMATION *b) {
    return a->dwVolumeSerialNumber == b->dwVolumeSerialNumber &&
           a->nFileIndexHigh == b->nFileIndexHigh && a->nFileIndexLow == b->nFileIndexLow;
}

static int safe_destination(const wchar_t *destination) {
    HANDLE h = CreateFileW(
        destination, FILE_READ_ATTRIBUTES, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE,
        NULL, OPEN_EXISTING, FILE_FLAG_OPEN_REPARSE_POINT | FILE_FLAG_BACKUP_SEMANTICS, NULL);
    if (h == INVALID_HANDLE_VALUE) {
        DWORD code = GetLastError();
        if (code == ERROR_FILE_NOT_FOUND)
            return 1;
        return io_failure("Cannot inspect", destination, code);
    }
    BY_HANDLE_FILE_INFORMATION dest;
    int regular =
        GetFileType(h) == FILE_TYPE_DISK && GetFileInformationByHandle(h, &dest) &&
        !(dest.dwFileAttributes & (FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_REPARSE_POINT));
    CloseHandle(h);
    if (!regular) {
        fputs("Output must be a regular file.\n", stderr);
        return 0;
    }
    for (int i = 0; i < count; ++i) {
        BY_HANDLE_FILE_INFORMATION *s = &units[i].id;
        if (units[i].has_id && same_identity(&dest, s)) {
            fputs("Output would replace an input.\n", stderr);
            return 0;
        }
    }
    return 1;
}

#include "host/snapshots.h"
#include "host/library-win32.h"
#include "host/imports.h"

static int numeric(const wchar_t *raw, int maximum, int *result) {
    if (!*raw || wcsspn(raw, L"0123456789") != wcslen(raw))
        return 0;
    errno = 0;
    long n = wcstol(raw, NULL, 10);
    if (errno || n < 0 || n > maximum)
        return 0;
    *result = (int)n;
    return 1;
}

static int looks_like_name(const wchar_t *name) {
    wchar_t ch = name[0];
    return wcscmp(name, L"true") && wcscmp(name, L"false") &&
           (ch == '_' || (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch >= 128);
}

static int choose(const wchar_t *name, int limit, int32_t (*apply)(int32_t)) {
    int length = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, name, -1, (char *)input,
                                     limit + 1, NULL, NULL);
    return length > 1 && apply(length - 1) == 0;
}

int wmain(int argc, wchar_t **argv) {
    if (vx_inputCapacity() != INPUT_SIZE || vx_outputCapacity() != OUTPUT_SIZE) {
        fputs("The driver and compiler use different buffer sizes. Rebuild both.\n", stderr);
        return 2;
    }
    if (argc == 2 &&
        (!wcscmp(argv[1], L"-h") || !wcscmp(argv[1], L"--help") || !wcscmp(argv[1], L"help")))
        return usage(stdout);
    if (argc == 2 && (!wcscmp(argv[1], L"--version") || !wcscmp(argv[1], L"version"))) {
        puts(VEYRA_VERSION);
        return 0;
    }
    if (argc < 3)
        return usage(stderr);
    int check = !wcscmp(argv[1], L"check"), inspect = !wcscmp(argv[1], L"inspect");
    int run = !wcscmp(argv[1], L"run"), test = !wcscmp(argv[1], L"test"),
        build = !wcscmp(argv[1], L"build");
    if (!check && !inspect && !run && !test && !build)
        return usage(stderr);
    const wchar_t *src = NULL, *dest = NULL, *tool = NULL, *archiver = NULL, *cache = NULL;
    const wchar_t *entry = NULL, *prefix = NULL, *show = NULL, *values[129] = {0};
    int target = -1, native = 0, maximum = 268435456, level = 2, budget = test ? 10000000 : 0;
    int args = 0, tests = test, max_set = 0, budget_set = 0, lanes = 0, trace = 0, checked = 0;
    int atomic_call = 0, update = 0;
    const SnapshotChar *snapshot_path = NULL;
    for (int i = 2; i < argc; ++i) {
        const wchar_t *a = argv[i];
        if (!wcscmp(a, L"-o") && !dest && i + 1 < argc)
            dest = argv[++i];
        else if (!wcscmp(a, L"--with") && count + 1 < MAX_UNITS && i + 1 < argc)
            units[count++].path = argv[++i];
        else if (!wcscmp(a, L"--cc") && !tool && i + 1 < argc)
            tool = argv[++i];
        else if (!wcscmp(a, L"--ar") && !archiver && i + 1 < argc)
            archiver = argv[++i];
        else if (!wcscmp(a, L"--incremental") && !cache && i + 1 < argc)
            cache = argv[++i];
        else if (!wcscmp(a, L"--max-bytes") && !max_set && i + 1 < argc) {
            if (!numeric(argv[++i], 2147418112, &maximum)) {
                fputs("Use a decimal number of bytes for --max-bytes up to 2147418112.\n", stderr);
                return 2;
            }
            max_set = 1;
        } else if (!wcscmp(a, L"--budget") && !budget_set && i + 1 < argc) {
            if (!numeric(argv[++i], INT32_MAX, &budget))
                return usage(stderr);
            budget_set = 1;
        } else if (!wcscmp(a, L"--threads") && !lanes && i + 1 < argc) {
            if (!numeric(argv[++i], 64, &lanes) || !lanes)
                return usage(stderr);
        } else if (!wcscmp(a, L"--entry") && !entry && i + 1 < argc)
            entry = argv[++i];
        else if (!wcscmp(a, L"--prefix") && !prefix && i + 1 < argc)
            prefix = argv[++i];
        else if (!wcscmp(a, L"--show") && !show && i + 1 < argc)
            show = argv[++i];
        else if (!wcscmp(a, L"--lib") && (target < 0 || (target == PROGRAM && native))) {
            target = LIBRARY;
            native = 0;
        } else if (!wcscmp(a, L"--native") && target < 0) {
            target = PROGRAM;
            native = 1;
        } else if (!wcscmp(a, L"--c") && target < 0)
            target = PROGRAM;
        else if (!wcscmp(a, L"--module-c") && target < 0)
            target = MODULE;
        else if (!wcscmp(a, L"--atomic") && !atomic_call)
            atomic_call = 1;
        else if (!wcscmp(a, L"--metadata") && target < 0)
            target = METADATA;
        else if (!wcscmp(a, L"--strip") && target < 0)
            target = WASM;
        else if (!wcscmp(a, L"--wasm") && target < 0)
            target = test ? METADATA : WASM;
        else if (!wcscmp(a, L"--tests") && !tests)
            tests = 1;
        else if (!wcscmp(a, L"--trace") && !trace)
            trace = 1;
        else if (!wcscmp(a, L"--json") && !json)
            json = 1;
        else if (!wcscmp(a, L"--scalar") && level == 2)
            level = 1;
        else if (!wcscmp(a, L"--cpu") && !cpu_native && i + 1 < argc &&
                 !wcscmp(argv[i + 1], L"native")) {
            cpu_native = 1;
            ++i;
        } else if (!wcscmp(a, L"--update") && test && !update)
            update = 1;
        else if (!wcscmp(a, L"--checked") && !checked)
            checked = 1;
        else if (!wcscmp(a, L"--no-opt") && level > 0)
            level = 0;
        else if (!wcscmp(a, L"--debug") && !mode) {
            mode = 1;
            level = 0;
        } else if (!wcscmp(a, L"--size") && !mode) {
            mode = 2;
            if (level != 0)
                level = 1;
        } else if (!wcscmp(a, L"--release") && !mode)
            mode = 3;
        else if (!wcscmp(a, L"--balanced") && !mode)
            mode = 4;
        else if (!src && (a[0] != '-' || !a[1]))
            src = a;
        else if (src && run && !entry && !args && looks_like_name(a))
            entry = a;
        else if (src && run && args < 128 && (a[0] != '-' || (a[1] && a[1] != '-')))
            values[args++] = a;
        else
            return usage(stderr);
    }
    if (!src || !*src || (dest && !*dest) || (entry && !*entry))
        return usage(stderr);
    if (check || inspect) {
        if ((target >= 0 && !(inspect && native)) || (dest && check))
            return usage(stderr);
        target = inspect ? (native ? INSPECT_C : INSPECT) : WASM;
        native = 0;
    }
    if (update) {
        snapshot_path = dest;
        dest = NULL;
    }
    if (run || (test && !dest)) {
        if (dest || target >= 0 || (run && (json || tests)))
            return usage(stderr);
        target = PROGRAM;
        native = 1;
    }
    if (trace && target < 0)
        target = METADATA;
    checked = checked || run || test || (tests && mode != 3);
    if ((cpu_native && (!build || (!native && target != LIBRARY))) ||
        (build && !dest) || (test && dest && target != METADATA && target != PROGRAM) ||
        (entry && (target != PROGRAM || tests)) || (cache && (!native || !*cache)) ||
        (atomic_call && (!budget || tests || (target != MODULE && target != INSPECT_C))) ||
        (tests && (target == MODULE || target == LIBRARY || prefix)) ||
        (prefix && ((target != LIBRARY && target != MODULE && target != INSPECT_C) || !*prefix)) ||
        (show && (target != PROGRAM || tests || !*show)) ||
        (archiver && (target != LIBRARY || !*archiver)) || (tool && !native && target != LIBRARY))
        return usage(stderr);
    if (target < 0)
        target = tests || checked ? METADATA : WASM;
    if (tests && target == WASM && !check)
        return usage(stderr);
    if (lanes && (target != PROGRAM || tests || (lanes > 1 && budget) || vx_parallelism(lanes)))
        return usage(stderr);
    if (test && !dest && json && !update)
        values[args++] = L"--json";
    if (dest && !file_path(dest, destination))
        return usage(stderr);
    if ((native || target == LIBRARY) && (!tool || !*tool)) {
        fputs("Use --cc PATH_TO_COMPILER.exe with MinGW-w64 GCC, Clang or Zig.\n", stderr);
        return 2;
    }
    units[count++].path = src;
    input = vx_source();
    output = vx_output();
    if (entry && !choose(entry, 1024, vx_chooseEntry))
        return usage(stderr);
    if (prefix && !choose(prefix, 128, vx_choosePrefix))
        return diagnostic(8017, 0, 0);
    if (show && !choose(show, 1024, vx_chooseShow))
        return diagnostic(8018, 0, 0);
    if (vx_configure(level, budget, tests) || vx_integerChecks(checked))
        return usage(stderr);
    size_t length = 0;
    for (int i = 0; i < count; ++i) {
        current = i;
        units[i].start = length;
        if (!*units[i].path || (count > 1 && !wcscmp(units[i].path, L"-")))
            return usage(stderr);
        if (i) {
            if (length > INPUT_SIZE - 3)
                return diagnostic(8002, length, length);
            memcpy(input + length, "\n;\n", 3);
            length += 3;
        }
        int status = read_unit(&units[i], &length);
        if (!status)
            return 1;
        if (status < 0)
            return diagnostic(8002, length, length);
    }
    if (resolve_imports(&length)) return 1;
    if (dest && !safe_destination(destination))
        return 1;
    int lines = mode == 1 && (target == PROGRAM || target == MODULE);
    if (vx_tracing(trace ? 2 : lines ? 3 : 0) ||
        (trace && target != METADATA && target != INSPECT))
        return diagnostic(8020, 0, length);
    int locations = lines || (checked && target == PROGRAM) || target == METADATA || target == INSPECT;
    for (int j = 0; locations && j < count; ++j) {
        const wchar_t *name = units[j].path;
        if (!trace && !lines) {
            for (const wchar_t *c = name; *c; ++c)
                if (*c == L'/' || *c == L'\\')
                    name = c + 1;
        }
        int bytes = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, name, -1,
                                        (char *)output, 65537, NULL, NULL);
        if (bytes <= 1 || vx_traceUnit(bytes - 1, (int32_t)units[j].start))
            return diagnostic(8020, units[j].start, length);
    }
    if (update && (units[count-1].path != src ||
                   vx_captureSnapshots((int32_t)units[count-1].start))) return 2;
    int32_t n = atomic_call ? vx_compileAtomic((int32_t)length, target, maximum)
                            : vx_compile((int32_t)length, target, maximum);
    if (n < 0)
        return diagnostic(-n, (size_t)vx_errorOffset(), length);
    if (n == 0 || n > OUTPUT_SIZE) {
        fputs("Internal compiler failure.\n", stderr);
        return 1;
    }
    if (update) {
        if (!begin_snapshots()) return 1;
        int result = publish((DWORD)n, PROGRAM, tool, archiver, cache, 1, values, 0);
        if (!result && !make_proposal(length)) {
            fputs("Invalid or oversized snapshot update.\n", stderr);
            result = 1;
        }
        end_snapshots();
        if (result) return result;
        if (edit_count) {
            n = vx_compile((int32_t)proposal_size, PROGRAM, maximum);
            if (n < 0) return diagnostic(-n, (size_t)vx_errorOffset(), proposal_size);
            if (n == 0 || n > OUTPUT_SIZE || !begin_snapshots()) return 1;
            result = publish((DWORD)n, PROGRAM, tool, archiver, cache, 1, values, 0);
            end_snapshots();
            if (result) {
                fputs("Updated expectations failed verification. No file written.\n", stderr);
                return result;
            }
        }
        return report_proposal(snapshot_path);
    }
    if (inspect && !dest) {
        if (fwrite(output, 1, (size_t)n, stdout) != (size_t)n || putchar('\n') == EOF ||
            fflush(stdout))
            return 1;
        return 0;
    }
    if (!check) {
        int execute = run || (test && !dest);
        int status = publish((DWORD)n, target, tool, archiver, cache, execute, values, args);
        if (status || execute)
            return status;
    }
    if (json) {
        printf("{\"ok\":true,\"diagnostics\":[],\"sourceBytes\":%zu", length);
        if (dest) {
            fputs(",\"file\":", stdout);
            json_text(stdout, utf8(dest));
        }
        puts("}");
    }
    return 0;
}
