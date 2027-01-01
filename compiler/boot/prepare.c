/* Build the single source unit consumed by the Veyra bootstrap.
   No compiler from an earlier release has to be installed. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif

static void error(const char *file, const char *what) {
    fprintf(stderr, "%s: %s\n", file, what);
    exit(1);
}

static FILE *open_input(const char *path) {
    FILE *f = fopen(path, "rb");
    if (!f) {
        perror(path);
        exit(1);
    }
    return f;
}

static void finish(FILE *file, const char *path) {
    if (ferror(file) || fclose(file))
        error(path, "read failed");
}

static void emit_source(const char *path) {
    FILE *f = open_input(path);
    char block[8192];
    size_t n;
    while ((n = fread(block, 1, sizeof block, f)) > 0) {
        if (fwrite(block, 1, n, stdout) != n)
            error(path, "write failed");
    }
    finish(f, path);
    putchar('\n');
}

static void quote(int c) {
    switch (c) {
    case '\n':
        fputs("\\n", stdout);
        break;
    case '\r':
        fputs("\\r", stdout);
        break;
    case '\t':
        fputs("\\t", stdout);
        break;
    case '\b':
        fputs("\\b", stdout);
        break;
    case '\f':
        fputs("\\f", stdout);
        break;
    case '\\':
        fputs("\\\\", stdout);
        break;
    case '"':
        fputs("\\\"", stdout);
        break;
    default:
        if (c < 32)
            error("standard library", "unexpected control character");
        putchar(c);
    }
}

static void emit_library(const char *name) {
    char path[128];
    if (!strcmp(name, "pool") || !strcmp(name, "traps"))
        snprintf(path, sizeof path, "compiler/runtime/%s.h", name);
    else
        snprintf(path, sizeof path, "library/%s.vey", name);
    FILE *f = open_input(path);
    printf("fn read_%s() -> int {\n    var n = 0\n", name);
    int c, chars = 0;
    size_t bytes = 0;
    while ((c = getc(f)) != EOF) {
        if (c == '\r') {
            int next = getc(f);
            if (next == '\n')
                c = '\n';
            else if (next != EOF && ungetc(next, f) == EOF)
                error(path, "read failed");
        }
        if (++bytes > 32768)
            error(path, "embedded source exceeds 32768 bytes");
        if ((c & 0xc0) != 0x80) {
            if (chars == 950) {
                fputs("\")\n", stdout);
                chars = 0;
            }
            if (chars++ == 0)
                fputs("    n = writeText(libraryBytes, n, \"", stdout);
        }
        quote(c);
    }
    if (chars)
        fputs("\")\n", stdout);
    fputs("    return n\n}\n", stdout);
    finish(f, path);
}

int main(void) {
#ifdef _WIN32
    if (_setmode(_fileno(stdout), _O_BINARY) < 0)
        return 2;
#endif
    const char *order = "compiler/engine/order";
    FILE *units = open_input(order);
    char unit[96], path[128];
    while (fgets(unit, sizeof unit, units)) {
        unit[strcspn(unit, "\r\n")] = 0;
        if (!*unit || strspn(unit, "abcdefghijklmnopqrstuvwxyz_0123456789") != strlen(unit))
            error(order, "expected one module name per line");
        snprintf(path, sizeof path, "compiler/engine/%s.vey", unit);
        emit_source(path);
    }
    finish(units, order);
    emit_library("world");
    putchar('\n');
    emit_library("volume");
    putchar('\n');
    emit_library("decimal");
    putchar('\n');
    emit_library("pool");
    putchar('\n');
    emit_library("traps");
    return ferror(stdout) || fflush(stdout) ? 1 : 0;
}
