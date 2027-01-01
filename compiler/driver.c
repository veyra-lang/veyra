/* POSIX host for the compiler. Source handling, checking and code generation
   live in the Veyra sources under engine/. This file owns paths, byte transfer and subprocesses. */
#define _POSIX_C_SOURCE 200809L
#ifdef __APPLE__
#define _DARWIN_C_SOURCE
#endif
#include <errno.h>
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

#include "host/abi.h"

enum { INPUT_SIZE = 2097152, OUTPUT_SIZE = 8388608, MAX_UNITS = 256 };
typedef struct {
    const char *path;
    size_t start;
} Unit;

static uint8_t *input, *output;
static Unit units[MAX_UNITS];
static int count;

static int json;
static void usage(FILE *stream) {
    fputs("Veyra " VEYRA_VERSION "\n\n"
          "  veyra check FILE [--json]\n"
          "  veyra inspect FILE [--native [--prefix NAME] [--atomic --budget N]] [--tests] [-o API.json]\n"
          "  veyra build FILE -o OUT [--native | --c | --metadata]\n"
          "  veyra build FILE --module-c [--prefix NAME] [--atomic --budget N] -o NAME.c\n"
          "  veyra build FILE --lib [--prefix NAME] -o NAME.a\n"
          "  veyra run FILE [FUNCTION] [ARGS...]\n"
          "  veyra test FILE [--json | --wasm -o TESTS.wasm]\n"
          "  veyra focus FILE [FUNCTION] [--goal TEXT] [--module] [--max-chars N]\n"
          "  veyra patch FILE FUNCTION --base HASH --replacement FILE [--find TEXT] [--tests FILE] [-o NEW.vey]\n\n"
          "  --with FILE        Add a preceding source unit (repeatable)\n"
          "  --max-bytes N      Limit declared storage (default 268435456 bytes)\n"
          "  --budget N         Limit function calls and loop iterations\n"
          "  --entry NAME       Choose a public function for a native executable\n"
          "  --threads N        Run native kernels on 1 to 64 CPU threads\n"
          "  --balanced         Use the native -O2 optimization profile\n"
          "  --show NAME        Print a declared big integer after a native run\n"
          "  --scalar           Emit portable WebAssembly without SIMD\n"
          "  --no-opt           Disable loop and index optimizations\n"
          "  --update           Preview test snapshots. Add -o NEW.vey to save a new copy\n"
          "  --checked          Stop on integer overflow (default for run and test)\n"
          "  --cpu native       Target this CPU for --native or --lib builds\n"
          "  --metadata         Include a veyra custom section in WebAssembly\n"
          "  --trace            Add debugger callbacks and source metadata to WebAssembly\n"
          "  --strip            Write bare WebAssembly (default)\n"
          "  --incremental DIR  Cache one native object and link it on each run\n"
          "  --debug            Use -O0 -g and map native code to Veyra lines\n"
          "  --size             Choose a small executable or scalar Wasm\n"
          "  --release          Optimize native code for speed (-O3, default)\n\n"
          "Use - to read standard input. Example: veyra run game.vey main 3\n",
          stream);
}

#include "host/messages.h"

static void diagnostic_at(int code, size_t offset, size_t length) {
    if (offset > length)
        offset = length;
    int which = count - 1;
    while (which > 0 && units[which].start > offset)
        --which;
    size_t start = units[which].start;
    show_diagnostic(units[which].path, input + start, offset - start, code, json);
}

/* Return +1 on success, 0 on I/O errors and -1 if the arena is full. */
static int read_units(size_t *length) {
    /* Unread files cannot own a diagnostic when an earlier unit is too large. */
    for (int j = 0; j < count; ++j)
        units[j].start = INPUT_SIZE + 1;
    for (int j = 0; j < count; ++j) {
        const char *path = units[j].path;
        if (j) {
            units[j].start = *length;
            if (*length > INPUT_SIZE - 3)
                return -1;
            memcpy(input + *length, "\n;\n", 3);
            *length += 3;
        }
        units[j].start = *length;
        FILE *file = strcmp(path, "-") ? fopen(path, "rb") : stdin;
        if (!file) {
            perror(path);
            return 0;
        }
        size_t n = fread(input + *length, 1, INPUT_SIZE - *length, file);
        *length += n;
        int extra = fgetc(file), bad = ferror(file);
        if (file != stdin && fclose(file))
            bad = 1;
        if (bad) {
            fprintf(stderr, "Cannot read %s.\n", path);
            return 0;
        }
        if (extra != EOF)
            return -1;
    }
    return 1;
}

static int safe_destination(const char *path) {
    struct stat dest;
    if (lstat(path, &dest)) {
        if (errno == ENOENT)
            return 1;
        perror(path);
        return 0;
    }
    if (!S_ISREG(dest.st_mode)) {
        fputs("Output must be a regular file.\n", stderr);
        return 0;
    }
    for (int j = 0; j < count; ++j) {
        struct stat src;
        if (!strcmp(units[j].path, "-"))
            continue;
        if (stat(units[j].path, &src)) {
            perror(units[j].path);
            return 0;
        }
        if (src.st_dev == dest.st_dev && src.st_ino == dest.st_ino) {
            fputs("Output would replace an input.\n", stderr);
            return 0;
        }
    }
    return 1;
}

static int write_all(int fd, const uint8_t *data, size_t n) {
    while (n > 0) {
        ssize_t sent = write(fd, data, n);
        if (sent < 0 && errno == EINTR)
            continue;
        if (sent <= 0)
            return 0;
        data += sent;
        n -= (size_t)sent;
    }
    return 1;
}

/* Create unpredictable siblings so rename is atomic. Prefix relative names
   with ./ before handing paths to cc, including names that start with '-'. */
static int temporary(const char *path, char **name) {
    size_t n = strlen(path) + 32;
    *name = malloc(n);
    if (!*name) {
        perror("malloc");
        return -1;
    }
    snprintf(*name, n, "%s%s.veyrac.XXXXXX", path[0] == '/' ? "" : "./", path);
    int fd = mkstemp(*name);
    if (fd < 0) {
        perror(path);
        free(*name);
        *name = NULL;
    }
    return fd;
}

static int native_output(const char *program) {
    struct stat produced;
    if (lstat(program, &produced) || !S_ISREG(produced.st_mode) || produced.st_nlink != 1 ||
        produced.st_size == 0) {
        fputs("The C compiler did not produce a regular executable.\n", stderr);
        return 0;
    }
    return 1;
}

#include "object-cache.h"
#ifdef __APPLE__
#include "host/debug-apple.h"
#endif

/* Cache paths and the destination must describe different entries even
   on the first build, before either one exists. Compare parent directory
   identities as well as file names, so ./name and subdir/../name agree. */
static const char *entry_parent(char *path, char **leaf) {
    size_t n = strlen(path);
    while (n > 1 && path[n - 1] == '/')
        path[--n] = '\0';
    char *slash = strrchr(path, '/');
    if (!slash) {
        *leaf = path;
        return ".";
    }
    *leaf = slash + 1;
    if (slash == path)
        return "/";
    *slash = '\0';
    return path;
}

static int distinct_entry(const char *left, const char *right) {
    char *a = strdup(left), *b = strdup(right);
    int ok = 0;
    if (!a || !b)
        perror("strdup");
    else {
        struct stat x, y;
        char *one, *two;
        const char *first = entry_parent(a, &one), *second = entry_parent(b, &two);
#ifdef __APPLE__
        int different = strcasecmp(one, two);
#else
        int different = strcmp(one, two);
#endif
        ok = different || stat(first, &x) || stat(second, &y) || x.st_dev != y.st_dev ||
             x.st_ino != y.st_ino;
    }
    free(a);
    free(b);
    return ok;
}

static int distinct_cache(const char *path, const char *dir) {
    size_t size = strlen(dir) + sizeof("/veyrac-object.cache");
    char *file = malloc(size);
    if (!file) {
        perror("malloc");
        return 0;
    }
    snprintf(file, size, "%s/veyrac-object.cache", dir);
    int ok = distinct_entry(path, dir) && distinct_entry(path, file);
    free(file);
    if (!ok)
        fputs("Choose an output separate from the incremental cache.\n", stderr);
    return ok;
}

/* Some linkers embed the final component of the output path. Keep file
   names fixed inside a private, unpredictable directory on the destination
   volume. Compilation never opens the current executable for writing. */
static int publish_native(const char *path, size_t n, const char *cache, int keep) {
    const char *slash = strrchr(path, '/');
    size_t parent = slash ? (size_t)(slash - path) + 1 : 0;
    if (!path[parent]) {
        fputs("Choose an output file name.\n", stderr);
        return 1;
    }
    if (cache && !distinct_cache(path, cache))
        return 1;
    size_t size = parent + sizeof("./.veyrac.XXXXXX/program");
    char *dir = malloc(size), *src = malloc(size), *program = malloc(size);
    char *symbols = NULL;
    int ok = 0;
    if (!dir || !src || !program) {
        perror("malloc");
        goto done;
    }
    size_t prefix = path[0] == '/' ? 0 : 2;
    memcpy(dir, "./", prefix);
    memcpy(dir + prefix, path, parent);
    strcpy(dir + prefix + parent, ".veyrac.XXXXXX");
    if (!mkdtemp(dir)) {
        perror(path);
        goto done;
    }
    snprintf(src, size, "%s/unit.c", dir);
    snprintf(program, size, "%s/program", dir);
#ifdef __APPLE__
    if (keep && !strcmp(vy_cc_debug, "-g")) {
        symbols = malloc(size);
        if (!symbols) {
            perror("malloc");
            goto cleanup;
        }
        snprintf(symbols, size, "%s/symbols", dir);
    }
#else
    (void)keep;
#endif
    int fd = open(src, O_WRONLY | O_CREAT | O_EXCL, 0600);
    if (fd < 0) {
        perror(path);
        goto cleanup;
    }
    int written = write_all(fd, output, n);
    if (close(fd) || !written) {
        perror(path);
        goto cleanup;
    }
    if (!compile_native(src, program, cache, n, symbols))
        goto cleanup;
    if (!native_output(program)) goto cleanup;
    if (!safe_destination(path))
        goto cleanup;
    int status = chmod(program, 0700);
#ifdef __APPLE__
    if (!status && symbols)
        status = install_symbols(symbols, path + parent, program, path);
    else
#endif
    if (!status)
        status = rename(program, path);
    if (status) {
        perror(path);
        goto cleanup;
    }
    ok = 1;
cleanup:
    unlink(src);
    if (symbols) {
        unlink(symbols);
        free(symbols);
    }
    if (!ok)
        unlink(program);
    if (rmdir(dir))
        perror("Cannot remove the native staging directory");
done:
    free(dir);
    free(src);
    free(program);
    return ok ? 0 : 1;
}

static int publish(const char *path, size_t n, int native, const char *cache) {
    if (native)
        return publish_native(path, n, cache, 1);
    char *file = NULL;
    int fd = temporary(path, &file);
    if (fd < 0)
        return 1;
    int ok = write_all(fd, output, n);
    if (close(fd))
        ok = 0;
    if (!ok)
        perror(path);
    if (ok && !safe_destination(path))
        ok = 0;
    if (ok && rename(file, path)) {
        perror(path);
        ok = 0;
    }
    if (!ok)
        unlink(file);
    free(file);
    return ok ? 0 : 1;
}

#include "host/snapshots.h"
#include "host/library.h"

/* The program is only executed for explicitly requested run and test commands.
   The compiler and its child use argv directly, with no shell or file association. */
static int execute(size_t bytes, const char *cache, char **args, int argc) {
    const char *root = getenv("TMPDIR");
    if (!root || root[0] != '/')
        root = "/tmp";
    size_t size = strlen(root) + sizeof("/veyra-run.XXXXXX/app");
    char *dir = malloc(size), *program = malloc(size);
    char **command = calloc((size_t)argc + 2, sizeof *command);
    int status = 1;
    if (!command || !dir || !program) {
        perror("malloc");
        goto done;
    }
    snprintf(dir, size, "%s/veyra-run.XXXXXX", root);
    if (!mkdtemp(dir)) {
        perror("Temporary directory");
        goto done;
    }
    snprintf(program, size, "%s/app", dir);
    if (!publish_native(program, bytes, cache, 0)) {
        command[0] = program;
        for (int j = 0; j < argc; ++j)
            command[j + 1] = args[j];
        pid_t child = fork();
        if (child == 0) {
            if (snapshot_stream && dup2(fileno(snapshot_stream), STDOUT_FILENO) < 0)
                _exit(127);
            execv(program, command);
            perror("veyra run");
            _exit(127);
        }
        if (child < 0)
            perror("fork");
        else {
            int result;
            pid_t finished;
            do {
                finished = waitpid(child, &result, 0);
            } while (finished < 0 && errno == EINTR);
            if (finished < 0)
                perror("waitpid");
            else if (WIFEXITED(result))
                status = WEXITSTATUS(result);
            else if (WIFSIGNALED(result))
                status = 128 + WTERMSIG(result);
        }
        if (unlink(program))
            perror("Temporary program");
    }
    if (rmdir(dir))
        perror("Temporary directory");
done:
    free(command);
    free(program);
    free(dir);
    return status;
}

static int argument_int(const char *text, int max, int *out) {
    if (!*text || strspn(text, "0123456789") != strlen(text))
        return 0;
    errno = 0;
    long value = strtol(text, NULL, 10);
    if (errno || value > max)
        return 0;
    *out = (int)value;
    return 1;
}

static int looks_like_name(const char *s) {
    const unsigned char first = (unsigned char)*s;
    return strcmp(s, "true") && strcmp(s, "false") &&
           (first == '_' || (first >= 'A' && first <= 'Z') || (first >= 'a' && first <= 'z') ||
            first >= 128);
}

#include "host/imports.h"
#include "host/agent.h"

static int cli(int argc, char **argv) {
    if (vx_inputCapacity() != INPUT_SIZE || vx_outputCapacity() != OUTPUT_SIZE) {
        fputs("The driver and compiler use different buffer sizes. Rebuild both.\n", stderr);
        return 2;
    }
    if (argc > 1 && (!strcmp(argv[1], "focus") || !strcmp(argv[1], "patch")))
        return agent_cli(argc, argv);
    if (argc == 2 &&
        (!strcmp(argv[1], "-h") || !strcmp(argv[1], "--help") || !strcmp(argv[1], "help"))) {
        usage(stdout);
        return 0;
    }
    if (argc == 2 && (!strcmp(argv[1], "--version") || !strcmp(argv[1], "version"))) {
        puts(VEYRA_VERSION);
        return 0;
    }
    if (argc < 3)
        goto invalid;
    int check = !strcmp(argv[1], "check");
    int inspect = !strcmp(argv[1], "inspect");
    int run = !strcmp(argv[1], "run");
    int test = !strcmp(argv[1], "test");
    int build = !strcmp(argv[1], "build");
    if (!check && !inspect && !run && !test && !build)
        goto invalid;

    const char *cache = NULL, *src = NULL, *dest = NULL, *entry = NULL;
    int native = 0, target = -1, maximum = 268435456, level = 2, budget = test ? 10000000 : 0;
    int lanes = 0, trace = 0, checked = 0;
    const char *prefix = NULL, *show = NULL;
    int tests = test, args = 0, max_set = 0, budget_set = 0, mode = 0;
    char *values[129];
    int atomic_call = 0, update = 0;
    const SnapshotChar *snapshot_path = NULL;
    for (int i = 2; i < argc; ++i) {
        const char *a = argv[i];
        if (!strcmp(a, "-o") && !dest && i + 1 < argc)
            dest = argv[++i];
        else if (!strcmp(a, "--with") && i + 1 < argc && count + 1 < MAX_UNITS)
            units[count++].path = argv[++i];
        else if (!strcmp(a, "--incremental") && !cache && i + 1 < argc)
            cache = argv[++i];
        else if (!strcmp(a, "--max-bytes") && !max_set && i + 1 < argc) {
            if (!argument_int(argv[++i], 2147418112, &maximum))
                goto invalid;
            max_set = 1;
        } else if (!strcmp(a, "--budget") && !budget_set && i + 1 < argc) {
            if (!argument_int(argv[++i], INT32_MAX, &budget))
                goto invalid;
            budget_set = 1;
        } else if (!strcmp(a, "--threads") && !lanes && i + 1 < argc) {
            if (!argument_int(argv[++i], 64, &lanes) || !lanes)
                goto invalid;
        } else if (!strcmp(a, "--entry") && !entry && i + 1 < argc)
            entry = argv[++i];
        else if (!strcmp(a, "--prefix") && !prefix && i + 1 < argc)
            prefix = argv[++i];
        else if (!strcmp(a, "--show") && !show && i + 1 < argc)
            show = argv[++i];
        else if (!strcmp(a, "--lib") && (target < 0 || (target == PROGRAM && native))) {
            target = LIBRARY;
            native = 0;
        } else if (!strcmp(a, "--native") && target < 0) {
            native = 1;
            target = PROGRAM;
        } else if (!strcmp(a, "--c") && target < 0)
            target = PROGRAM;
        else if (!strcmp(a, "--module-c") && target < 0)
            target = MODULE;
        else if (!strcmp(a, "--atomic") && !atomic_call)
            atomic_call = 1;
        else if (!strcmp(a, "--metadata") && target < 0)
            target = METADATA;
        else if (!strcmp(a, "--strip") && target < 0)
            target = WASM;
        else if (!strcmp(a, "--wasm") && target < 0)
            target = test ? METADATA : WASM;
        else if (!strcmp(a, "--tests") && !tests)
            tests = 1;
        else if (!strcmp(a, "--trace") && !trace)
            trace = 1;
        else if (!strcmp(a, "--cpu") && !cpu_native && i + 1 < argc &&
                 !strcmp(argv[i + 1], "native")) {
            cpu_native = 1;
            ++i;
        } else if (!strcmp(a, "--update") && test && !update)
            update = 1;
        else if (!strcmp(a, "--checked") && !checked)
            checked = 1;
        else if (!strcmp(a, "--json") && !json)
            json = 1;
        else if (!strcmp(a, "--scalar") && level == 2)
            level = 1;
        else if (!strcmp(a, "--no-opt") && level > 0)
            level = 0;
        else if (!strcmp(a, "--debug") && !mode) {
            mode = 1;
            level = 0;
            vy_cc_opt = "-O0";
            vy_cc_debug = "-g";
        } else if (!strcmp(a, "--size") && !mode) {
            mode = 2;
            if (level != 0)
                level = 1;
            vy_cc_opt = "-Os";
        } else if (!strcmp(a, "--release") && !mode)
            mode = 3;
        else if (!strcmp(a, "--balanced") && !mode) {
            mode = 4;
            vy_cc_opt = "-O2";
        } else if (!src && (a[0] != '-' || !a[1]))
            src = a;
        else if (src && run && !entry && !args && looks_like_name(a))
            entry = a;
        else if (src && run && args < 128 && (a[0] != '-' || (a[1] && a[1] != '-')))
            values[args++] = argv[i];
        else
            goto invalid;
    }
    if (!src || !*src || (dest && !*dest) || (entry && (!*entry || strlen(entry) > 1024)))
        goto invalid;
    if (check || inspect) {
        if ((target >= 0 && !(inspect && native)) || (dest && check))
            goto invalid;
        target = inspect ? (native ? INSPECT_C : INSPECT) : WASM;
        native = 0;
    }
    if (update) {
        snapshot_path = dest;
        dest = NULL;
    }
    if (run || (test && !dest)) {
        if (dest || target >= 0 || (run && (json || tests)))
            goto invalid;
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
        (prefix && ((target != LIBRARY && target != MODULE && target != INSPECT_C) || !*prefix ||
                    strlen(prefix) > 128)) ||
        (show && (target != PROGRAM || tests || !*show || strlen(show) > 1024)))
        goto invalid;
    if (target < 0)
        target = tests || checked ? METADATA : WASM;
    if (tests && target == WASM && !check)
        goto invalid;
    if (test && !dest && json && !update)
        values[args++] = "--json";
    units[count++].path = src;
    for (int j = 0; j < count; ++j)
        if (!*units[j].path || (!strcmp(units[j].path, "-") && count > 1))
            goto invalid;
    input = vx_source();
    output = vx_output();
    if (entry) {
        memcpy(input, entry, strlen(entry));
        if (vx_chooseEntry((int32_t)strlen(entry)) < 0)
            goto invalid;
    }
    if (lanes &&
        (target != PROGRAM || tests || (lanes > 1 && budget) || vx_parallelism(lanes) != 0))
        goto invalid;
    if (prefix) {
        memcpy(input, prefix, strlen(prefix));
        if (vx_choosePrefix((int32_t)strlen(prefix)) < 0)
            return diagnostic(8017, 0, 0);
    }
    if (show) {
        memcpy(input, show, strlen(show));
        if (vx_chooseShow((int32_t)strlen(show)) < 0)
            return diagnostic(8018, 0, 0);
    }
    vy_threaded = lanes > 1;
    if (vx_configure(level, budget, tests) != 0 || vx_integerChecks(checked) != 0)
        goto invalid;
    size_t length = 0;
    int status = read_units(&length);
    if (!status)
        return 1;
    if (status < 0)
        return diagnostic(8002, length, length);
    if (resolve_imports(&length)) return 1;
    if (dest && !safe_destination(dest)) return 2;
    int lines = mode == 1 && (target == PROGRAM || target == MODULE);
    if (vx_tracing(trace ? 2 : lines ? 3 : 0) ||
        (trace && target != METADATA && target != INSPECT))
        return diagnostic(8020, 0, length);
    int locations = lines || (checked && target == PROGRAM) || target == METADATA || target == INSPECT;
    for (int j = 0; locations && j < count; ++j) {
        const char *name = units[j].path;
        if (!trace && !lines) {
            const char *last = strrchr(name, '/');
            if (last)
                name = last + 1;
        }
        size_t bytes = strlen(name);
        if (bytes > 65536)
            return diagnostic(8020, units[j].start, length);
        memcpy(output, name, bytes);
        if (vx_traceUnit((int32_t)bytes, (int32_t)units[j].start))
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
        int result = execute((size_t)n, cache, values, 0);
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
            result = execute((size_t)n, cache, values, 0);
            end_snapshots();
            if (result) {
                fputs("Updated expectations failed verification. No file written.\n", stderr);
                return result;
            }
        }
        return report_proposal(snapshot_path);
    }
    if (run || (test && !dest))
        return execute((size_t)n, cache, values, args);
    if (inspect && !dest) {
        if (fwrite(output, 1, n, stdout) != (size_t)n || putchar('\n') == EOF || fflush(stdout))
            return 1;
        return 0;
    }
    if (target == LIBRARY && publish_library(dest, (size_t)n))
        return 1;
    if (!check && target != LIBRARY && publish(dest, (size_t)n, native, cache))
        return 1;
    if (json) {
        printf("{\"ok\":true,\"diagnostics\":[],\"sourceBytes\":%zu", length);
        if (dest) {
            fputs(",\"file\":", stdout);
            json_text(stdout, dest);
        }
        puts("}");
    }
    return 0;
invalid:
    usage(stderr);
    return 2;
}

int main(int argc, char **argv) { return cli(argc, argv); }
