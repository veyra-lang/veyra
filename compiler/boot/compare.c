/* Binary comparison for the Windows bootstrap, including embedded NULs.
   Return 0 for identical files, 1 for a mismatch, 2 for an I/O error. */
#include <stdio.h>
#include <string.h>

static int compare(FILE *left, FILE *right) {
    unsigned char a[8192], b[8192];
    for (;;) {
        size_t n = fread(a, 1, sizeof a, left);
        size_t m = fread(b, 1, sizeof b, right);
        if (ferror(left) || ferror(right))
            return 2;
        if (n != m || memcmp(a, b, n) != 0)
            return 1;
        if (n == 0)
            return feof(left) && feof(right) ? 0 : 2;
    }
}

int main(int argc, char **argv) {
    if (argc != 3) {
        fputs("Usage: compare FILE FILE\n", stderr);
        return 2;
    }
    FILE *left = fopen(argv[1], "rb");
    if (!left) {
        perror(argv[1]);
        return 2;
    }
    FILE *right = fopen(argv[2], "rb");
    if (!right) {
        perror(argv[2]);
        fclose(left);
        return 2;
    }
    int result = compare(left, right);
    if (fclose(left))
        result = 2;
    if (fclose(right))
        result = 2;
    if (result)
        fprintf(stderr, "%s and %s: %s\n", argv[1], argv[2],
                result == 1 ? "bootstrap outputs differ" : "comparison failed");
    return result;
}
