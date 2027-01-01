/* Resolve only explicit "from" paths reported by the language scanner.
   Traverse each file once, then reorder the bounded source arena. */
#ifndef VEYRA_LOCAL_IMPORTS_H
#define VEYRA_LOCAL_IMPORTS_H

typedef struct {
    int count, mark;
    unsigned char edge[MAX_UNITS];
    size_t where[MAX_UNITS];
} ImportList;
static ImportList links_to[MAX_UNITS];
static int order[MAX_UNITS], placed;
static size_t import_error;

static int visit_unit(int id) {
    ImportList *list = links_to + id;
    if (list->mark == 2) return 1;
    list->mark = 1;
    for (int j = 0; j < list->count; ++j) {
        int next = list->edge[j];
        if (links_to[next].mark == 1) {
            import_error = list->where[j];
            return 0;
        }
        if (!visit_unit(next)) return 0;
    }
    list->mark = 2;
    order[placed++] = id;
    return 1;
}

static int add_source(int parent, const char *relative, size_t *length) {
    /* Paths remain owned until process exit just like the argv entries.
       Never follow a link or open a FIFO, device, or directory as input. */
#ifdef _WIN32
    const wchar_t *origin = units[parent].path;
    if (!wcscmp(origin, L"-")) return -1;
    size_t prefix = wcslen(origin);
    while (prefix && origin[prefix - 1] != L'/' && origin[prefix - 1] != L'\\') --prefix;
    int n = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, relative, -1, NULL, 0);
    if (!n || prefix + n >= PATH_CAP) return -1;
    wchar_t *path = malloc((prefix + n) * sizeof(*path));
    if (!path) return -1;
    memcpy(path, origin, prefix * sizeof(*path));
    if (!MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, relative, -1, path + prefix, n)) {
        free(path);
        return -1;
    }
    for (wchar_t *p = path + prefix; ; ++p) {
        if (*p && *p != L'/') continue;
        wchar_t ch = *p;
        *p = 0;
        DWORD a = GetFileAttributesW(path);
        *p = ch;
        if (a == INVALID_FILE_ATTRIBUTES || (a & FILE_ATTRIBUTE_REPARSE_POINT) ||
            !!(a & FILE_ATTRIBUTE_DIRECTORY) != !!ch) {
            free(path);
            return -1;
        }
        if (!ch) break;
    }
    BY_HANDLE_FILE_INFORMATION identity;
    HANDLE f = CreateFileW(path, FILE_READ_ATTRIBUTES, FILE_SHARE_READ, NULL, OPEN_EXISTING,
                           FILE_FLAG_OPEN_REPARSE_POINT, NULL);
    if (f == INVALID_HANDLE_VALUE) { free(path); return -1; }
    int valid = GetFileType(f) == FILE_TYPE_DISK && GetFileInformationByHandle(f, &identity) &&
                !(identity.dwFileAttributes & FILE_ATTRIBUTE_REPARSE_POINT);
    CloseHandle(f);
    if (!valid) { free(path); return -1; }
    for (int i = 0; i < count; ++i) {
        if (units[i].has_id && same_identity(&units[i].id, &identity)) {
            free(path);
            return i;
        }
    }
#else
    const char *origin = units[parent].path;
    if (!strcmp(origin, "-")) return -1;
    const char *sep = strrchr(origin, '/');
    size_t prefix = sep ? (size_t)(sep + 1 - origin) : 0;
    char *path = malloc(prefix + strlen(relative) + 1);
    if (!path) return -1;
    memcpy(path, origin, prefix);
    path[prefix] = 0;
    int fd = open(prefix ? path : ".", O_RDONLY | O_DIRECTORY | O_CLOEXEC);
    strcpy(path + prefix, relative);
    char *part = path + prefix;
    while (fd >= 0) {
        char *end = strchr(part, '/');
        if (end) *end = 0;
        int next = openat(fd, part, O_RDONLY | O_NOFOLLOW | O_CLOEXEC |
                          (end ? O_DIRECTORY : O_NONBLOCK));
        close(fd);
        fd = next;
        if (!end) break;
        *end = '/';
        part = end + 1;
    }
    if (fd < 0) { free(path); return -1; }
    struct stat id;
    if (fstat(fd, &id) || !S_ISREG(id.st_mode)) { free(path); close(fd); return -1; }
    for (int i = 0; i < count; ++i) {
        struct stat prior;
        if (strcmp(units[i].path, "-") && !stat(units[i].path, &prior) &&
            prior.st_ino == id.st_ino && prior.st_dev == id.st_dev) {
            free(path);
            close(fd);
            return i;
        }
    }
#endif
    if (count == MAX_UNITS || *length > INPUT_SIZE - 3) {
        free(path);
#ifndef _WIN32
        close(fd);
#endif
        return -2;
    }
    size_t start = *length + 3;
    memcpy(input + *length, "\n;\n", 3);
    Unit source = {0};
    source.path = path;
    source.start = start;
#ifdef _WIN32
    int ok = read_unit(&source, &start);
    if (ok < 1 || !same_identity(&identity, &source.id)) { free(path); return ok < 0 ? -2 : -1; }
#else
    FILE *file = fdopen(fd, "rb");
    if (!file) { free(path); close(fd); return -1; }
    start += fread(input + start, 1, INPUT_SIZE - start, file);
    int extra = fgetc(file), bad = ferror(file);
    if (fclose(file) || bad || extra != EOF) { free(path); return extra != EOF ? -2 : -1; }
#endif
    *length = start;
    units[count] = source;
    return count++;
}

static int resolve_imports(size_t *length) {
    int roots = count;
    for (int i = 0; i < count; ++i) {
#ifdef _WIN32
        current = i;
#endif
        size_t start = units[i].start;
        size_t end = i + 1 < count ? units[i+1].start - 3 : *length;
        if (end <= start || !memchr(input + start, '"', end - start)) continue;
        int32_t n = vx_importPaths((int32_t)start, (int32_t)end);
        if (n < 0) return diagnostic(-n, (size_t)vx_errorOffset(), *length);
        for (int32_t at = 0; at < n;) {
            uint32_t where = 0;
            for (int b = 0; b < 4; ++b) where |= (uint32_t)output[at++] << (8*b);
            const char *path = (const char *)(output + at);
            int child = add_source(i, path, length);
            if (child < 0) return diagnostic(child == -2 ? 8002 : 8022, where, *length);
            ImportList *list = links_to + i;
            int j = 0;
            while (j < list->count && list->edge[j] != child) ++j;
            if (j == list->count) {
                list->edge[j] = (unsigned char)child;
                list->where[j] = where;
                list->count++;
            }
            at += (int32_t)strlen(path) + 1;
        }
    }
    for (int i = 0; i < roots; ++i)
        if (!visit_unit(i)) return diagnostic(8023, import_error, *length);
    if (placed != count) return 1;
    int sorted = 1;
    for (int i = 0; i < count; ++i) sorted &= order[i] == i;
    if (!sorted) {
        Unit ordered[MAX_UNITS];
        size_t dest = 0;
        for (int i = 0; i < count; ++i) {
            int j = order[i];
            size_t start = units[j].start;
            size_t end = j + 1 < count ? units[j+1].start - 3 : *length;
            if (i) { memcpy(output + dest, "\n;\n", 3); dest += 3; }
            ordered[i] = units[j];
            ordered[i].start = dest;
            memcpy(output + dest, input + start, end - start);
            dest += end - start;
        }
        memcpy(input, output, dest);
        memcpy(units, ordered, count * sizeof(Unit));
    }
#ifdef _WIN32
    current = count - 1;
#endif
    return 0;
}
#endif
