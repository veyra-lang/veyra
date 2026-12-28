/* Rebuild the packed identifier data independently of the compiler.
 * This is a maintainer check. Normal builds use the embedded table.
 *
 * Source https://www.unicode.org/Public/17.0.0/ucd/UnicodeData.txt
 * SHA-256 2e1efc1dcb59c575eedf5ccae60f95229f706ee6d031835247d843c11d96470c
 * Data notice in compiler/UNICODE-LICENSE.txt
 *
 * cc -std=c11 -O2 tests/host/unicode.c -o check-unicode
 * ./check-unicode UnicodeData.txt compiler/engine/unicode.vey
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

enum { SCALARS = 0x110000, CAPACITY = 4096, WIDTH = 80 };
static unsigned char categories[SCALARS];
static const char alphabet[] = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
static char packed[CAPACITY];
static unsigned used, runs;

static void fail(const char *reason) {
    fprintf(stderr, "Unicode check failed. %s\n", reason);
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

static void read_categories(const char *path) {
    FILE *f = open_input(path);
    char line[2048], range_type[2] = {0, 0};
    unsigned next = 0, range = SCALARS;
    while (fgets(line, sizeof line, f)) {
        char *end;
        unsigned long code = strtoul(line, &end, 16);
        if (code < next || code >= SCALARS || end == line || *end != ';' || !strchr(line, '\n'))
            fail("Invalid or unordered code point.");
        next = (unsigned)code + 1;
        char *name = end + 1;
        char *kind = strchr(name, ';');
        if (!kind || strlen(kind) < 4 || kind[3] != ';')
            fail("Missing general category.");
        *kind++ = '\0';
        if (strstr(name, ", First>")) {
            if (range != SCALARS)
                fail("Nested range.");
            range = (unsigned)code;
            memcpy(range_type, kind, 2);
            continue;
        }
        if (strstr(name, ", Last>")) {
            if (range == SCALARS || memcmp(kind, range_type, 2))
                fail("Unmatched range end.");
        } else {
            if (range != SCALARS)
                fail("Missing range end.");
            range = (unsigned)code;
        }
        unsigned value = *kind == 'L' ? 1 : (*kind == 'M' || *kind == 'N') ? 2 : 0;
        memset(categories + range, (int)value, next - range);
        range = SCALARS;
    }
    if (ferror(f) || range != SCALARS || next != SCALARS - 2)
        fail("Incomplete UnicodeData.txt.");
    fclose(f);
}

static void pack(void) {
    unsigned previous = 127;
    for (unsigned cp = 128; cp < SCALARS; ++cp) {
        if (categories[cp] == categories[cp - 1])
            continue;
        unsigned n = (cp - previous - 1) * 3 + categories[cp];
        do {
            if (used == sizeof packed)
                fail("Extend the packing workspace.");
            packed[used++] = alphabet[(n & 31) | (n >= 32 ? 32 : 0)];
            n >>= 5;
        } while (n);
        previous = cp;
        ++runs;
    }
}

static void compare(const char *path) {
    FILE *f = open_input(path);
    const char prefix[] = "writeText(unicodeData, n, \"";
    char line[4096], data_decl[128], runs_decl[128];
    snprintf(data_decl, sizeof data_decl, "buffer unicodeData: byte[%u]", used);
    snprintf(runs_decl, sizeof runs_decl, "buffer unicodeRuns: int[%u]", runs);
    int saw_data = 0, saw_runs = 0;
    unsigned pos = 0;
    while (fgets(line, sizeof line, f)) {
        saw_data |= strstr(line, data_decl) != NULL;
        saw_runs |= strstr(line, runs_decl) != NULL;
        char *start = strstr(line, prefix);
        if (!start)
            continue;
        start += sizeof prefix - 1;
        char *end = strchr(start, '"');
        if (!end || end[1] != ')' || (size_t)(end - start) > used - pos ||
            memcmp(packed + pos, start, (size_t)(end - start)))
            fail("The packed category bytes differ.");
        pos += (unsigned)(end - start);
    }
    if (ferror(f) || pos != used || !saw_data || !saw_runs)
        fail("Missing data or inconsistent declarations.");
    fclose(f);
    printf("Verified %u code points, %u transitions, %u packed bytes.\n", SCALARS, runs, used);
}

int main(int argc, char **argv) {
    if (argc != 3) {
        fputs("Use check-unicode UnicodeData.txt compiler/engine/unicode.vey\n"
              "or check-unicode UnicodeData.txt --print\n", stderr);
        return 2;
    }
    read_categories(argv[1]);
    pack();
    if (strcmp(argv[2], "--print") == 0) {
        for (unsigned i = 0; i < used; i += WIDTH) {
            int n = (int)(used - i < WIDTH ? used - i : WIDTH);
            printf("    n = writeText(unicodeData, n, \"%.*s\")\n", n, packed + i);
        }
        return ferror(stdout) != 0;
    }
    compare(argv[2]);
    return 0;
}
