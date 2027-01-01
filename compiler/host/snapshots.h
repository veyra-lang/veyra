/* The test executable never sees a source or destination path. It returns
   bounded integers over a private stream. Only the compiler supplies edit
   spans. Validate the entire proposal before creating a new file. */
#ifndef VEYRA_SNAPSHOTS_H
#define VEYRA_SNAPSHOTS_H
#ifdef _WIN32
#include <io.h>
typedef wchar_t SnapshotChar;
#else
typedef char SnapshotChar;
#endif
static FILE *snapshot_stream;
typedef struct {
    size_t from, end, line;
    char *before;
    char value[20];
} SnapshotEdit;
static SnapshotEdit edits[1024];
static int edit_count;
static uint8_t *proposed;
static size_t proposal_size;

static int begin_snapshots(void) {
    snapshot_stream = tmpfile();
    if (!snapshot_stream) { perror("Snapshot stream"); return 0; }
    return 1;
}

static void end_snapshots(void) {
    fclose(snapshot_stream);
    snapshot_stream = NULL;
}

static int make_proposal(size_t length) {
    size_t base = units[count-1].start;
    size_t seen = 0, row = 1;
    rewind(snapshot_stream);
    for (int i = 0; i < 1024; ++i) {
        int start = vx_snapshotField(i, 0);
        if (start < 0) break;
        int end = vx_snapshotField(i, 1);
        int ty = vx_snapshotField(i, 2);
        char line[32], *tail;
        if (end < start || (size_t)end > length-base || (ty != 1 && ty != 2) ||
            !fgets(line, sizeof line, snapshot_stream)) return 0;
        errno = 0;
        long actual = strtol(line, &tail, 10);
        if (errno || tail == line || (*tail != '\n' && *tail != '\r') ||
            actual < INT32_MIN || actual > INT32_MAX) return 0;
        if (end != start && actual == vx_snapshotField(i, 3)) continue;
        SnapshotEdit *edit = edits + edit_count++;
        edit->from = start;
        edit->end = end;
        if ((size_t)start < seen) return 0;
        while (seen < edit->from) {
            uint8_t c = input[base+seen++];
            if (c == '\r' || (c == '\n' && (seen < 2 || input[base+seen-2] != '\r'))) ++row;
        }
        edit->line = row;
        edit->before = malloc(edit->end-edit->from+1);
        if (!edit->before) return 0;
        memcpy(edit->before, input+base+edit->from, edit->end-edit->from);
        edit->before[edit->end-edit->from] = 0;
        const char *prefix = start == end ? " == " : "";
        if (ty == 2)
            snprintf(edit->value, sizeof edit->value, "%s%s", prefix, actual ? "true" : "false");
        else
            snprintf(edit->value, sizeof edit->value, "%s%ld", prefix, actual);
    }
    if (fgetc(snapshot_stream) != EOF || ferror(snapshot_stream)) return 0;
    proposed = malloc(INPUT_SIZE);
    if (!proposed) return 0;
    size_t at = 0;
    for (int j = 0; j < edit_count; ++j) {
        SnapshotEdit *e = edits + j;
        size_t next = base + e->from;
        size_t n = strlen(e->value);
        if (next < at || next-at+n > INPUT_SIZE-proposal_size) return 0;
        memcpy(proposed+proposal_size, input+at, next-at);
        proposal_size += next-at;
        memcpy(proposed+proposal_size, e->value, n);
        proposal_size += n;
        at = base + e->end;
    }
    if (length-at > INPUT_SIZE-proposal_size) return 0;
    memcpy(proposed+proposal_size, input+at, length-at);
    proposal_size += length-at;
    memcpy(input, proposed, proposal_size);
    return 1;
}

static int report_proposal(const SnapshotChar *path) {
    size_t base = units[count-1].start;
    if (path) {
#ifdef _WIN32
        FILE *file = _wfopen(path, L"wbx");
#else
        FILE *file = fopen(path, "wbx");
#endif
        if (!file) {
            fputs("Choose a new file for the updated tests. Existing files are left intact.\n", stderr);
            return 1;
        }
        size_t bytes = proposal_size - base;
        int bad = fwrite(proposed+base, 1, bytes, file) != bytes;
        if (fclose(file) || bad) {
            fputs("Cannot save updated tests.\n", stderr);
            return 1;
        }
    }
#ifdef _WIN32
    const char *file = utf8(units[count-1].path);
#else
    const char *file = units[count-1].path;
#endif
    if (json) {
        printf("{\"ok\":true,\"written\":%s,\"file\":", path ? "true" : "false");
        json_text(stdout, file);
        fputs(",\"changes\":[", stdout);
    }
    for (int j = 0; j < edit_count; ++j) {
        SnapshotEdit *e = edits+j;
        if (json) {
            printf("%s{\"line\":%zu,\"start\":%zu,\"end\":%zu,\"before\":", j ? "," : "",
                   e->line, e->from, e->end);
            json_text(stdout, e->before);
            printf(",\"text\":\"%s\"}", e->value);
        } else {
            printf("%s:%zu  %s%s%s\n", file, e->line, e->before,
                   *e->before ? " -> " : "+", e->value);
        }
        free(e->before);
    }
    if (json) puts("]}");
    else if (path) printf("Wrote %d snapshot changes in a new file.\n", edit_count);
    else if (edit_count) puts("Preview only. Use --update -o NEW.vey to save a checked copy.");
    else puts("Snapshots are current.");
    free(proposed);
    return 0;
}
#endif
