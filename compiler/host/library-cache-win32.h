/* One local object per trusted project directory. Always preprocess,
   compare the complete unit and relink. A checksum detects accidental
   cache corruption. An untrusted cache must never be used for native code. */
#ifndef VEYRA_WIN32_CACHE
#define VEYRA_WIN32_CACHE
#define CACHE_CAP (64u * 1024u * 1024u)

typedef struct {
    uint8_t *bytes;
    DWORD length;
} Block;

static Block read_block(const wchar_t *path) {
    Block block = {0};
    BY_HANDLE_FILE_INFORMATION info;
    HANDLE h = open_file(path, &info);
    if (h == INVALID_HANDLE_VALUE)
        return block;
    if (!info.nFileSizeHigh && info.nFileSizeLow > 0 && info.nFileSizeLow <= CACHE_CAP) {
        block.bytes = malloc(info.nFileSizeLow);
        if (!block.bytes || !ReadFile(h, block.bytes, info.nFileSizeLow, &block.length, NULL) ||
            block.length != info.nFileSizeLow) {
            free(block.bytes);
            block = (Block){0};
        }
    }
    CloseHandle(h);
    return block;
}

static uint64_t checksum(const uint8_t *data, DWORD size) {
    uint64_t sum = UINT64_C(14695981039346656037);
    for (DWORD j = 0; j < size; j++) {
        sum ^= data[j];
        sum *= UINT64_C(1099511628211);
    }
    return sum;
}

static void save_cache(const wchar_t *folder_name, const wchar_t *file, uint64_t *profile,
                       Block prep, Block obj) {
    static Path staging;
    if (!prep.length || !obj.length || 64 + profile[4] + prep.length + obj.length > CACHE_CAP)
        return;
    int n = swprintf(staging, PATH_CAP, L"%ls\\.veyrac.%lu.%llu.tmp", folder_name,
                     (unsigned long)GetCurrentProcessId(), (unsigned long long)GetTickCount64());
    if (n <= 0 || n >= PATH_CAP)
        return;
    HANDLE h =
        CreateFileW(staging, GENERIC_WRITE, 0, NULL, CREATE_NEW, FILE_ATTRIBUTE_NORMAL, NULL);
    if (h == INVALID_HANDLE_VALUE)
        return;
    profile[6] = obj.length;
    profile[7] = checksum(obj.bytes, obj.length);
    int ok = write_bytes(h, profile, 64) && write_bytes(h, compiler, (DWORD)profile[4]) &&
             write_bytes(h, prep.bytes, prep.length) && write_bytes(h, obj.bytes, obj.length);
    if (!CloseHandle(h) || !ok || !safe_destination(file) ||
        !MoveFileExW(staging, file, MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)) {
        fputs("Veyra could not update the object cache.\n", stderr);
        DeleteFileW(staging);
    }
}

/* Compare directory identities, too. Two paths may reach the same
   directory through different names before either output file exists. */
static int collides(HANDLE dir, const wchar_t *cache_file) {
    if (!*destination)
        return 0;
    if (!_wcsicmp(destination, cache_file))
        return 1;
    const wchar_t *leaf = wcsrchr(destination, L'\\');
    if (!leaf || _wcsicmp(leaf + 1, L"veyrac-object.cache"))
        return 0;
    static Path dir_name;
    size_t n = (size_t)(leaf - destination);
    if (n == 2)
        n++;
    memcpy(dir_name, destination, n * sizeof(wchar_t));
    dir_name[n] = 0;
    HANDLE other = CreateFileW(dir_name, FILE_READ_ATTRIBUTES, FILE_SHARE_READ | FILE_SHARE_WRITE,
                               NULL, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, NULL);
    if (other == INVALID_HANDLE_VALUE)
        return 1;
    BY_HANDLE_FILE_INFORMATION a, b;
    int conflict = !GetFileInformationByHandle(dir, &a) || !GetFileInformationByHandle(other, &b) ||
                   same_identity(&a, &b);
    CloseHandle(other);
    return conflict;
}

static int cached_job(const wchar_t *requested, DWORD debug_bytes) {
    static Path dir, file;
    DWORD n = GetFullPathNameW(requested, PATH_CAP, dir, NULL);
    if (!n || n >= PATH_CAP)
        return io_failure("Invalid cache directory", requested, GetLastError());
    while (n > 3 && dir[n - 1] == L'\\')
        dir[--n] = 0;
    if (!_wcsicmp(dir, destination) || n < 3 || wcschr(dir + 2, L':') ||
        !wcsncmp(dir, L"\\\\.\\", 4) || !wcsncmp(dir, L"\\\\?\\", 4) || dir[n - 1] == L'.' ||
        dir[n - 1] == L' ' || !child_path(file, dir, L"veyrac-object.cache")) {
        fputs("Use a private cache directory separate from the output.\n", stderr);
        return 0;
    }
    if (!CreateDirectoryW(dir, NULL) && GetLastError() != ERROR_ALREADY_EXISTS)
        return io_failure("Cannot create cache directory", dir, GetLastError());
    HANDLE h = open_directory(dir);
    if (h == INVALID_HANDLE_VALUE)
        return io_failure("Cannot open cache directory", dir, GetLastError());
    int ok = 0;
    Block prep = {0}, cache = {0}, obj = {0};
    if (collides(h, file) || !safe_destination(file)) {
        fputs("Use an object cache separate from every input and output.\n", stderr);
        goto done;
    }
    if (!cc_job(PREPROCESS))
        goto done;
    prep = read_block(expanded);
    /* Preprocessing with -P removes the debug locations. Compare the
       complete emitted C, including #line, before reusing its object. */
    if (debug_bytes && prep.length) {
        static Path cwd;
        DWORD chars = GetCurrentDirectoryW(PATH_CAP, cwd);
        if (!chars || chars >= PATH_CAP) {
            ok = cc_job(COMPILE);
            goto done;
        }
        DWORD lengths[] = {debug_bytes, (DWORD)(chars * sizeof(wchar_t))};
        DWORD length = prep.length + debug_bytes + lengths[1] + sizeof(lengths);
        uint8_t *bytes = length <= CACHE_CAP ? realloc(prep.bytes, length) : NULL;
        if (!bytes) {
            ok = cc_job(COMPILE);
            goto done;
        }
        memcpy(bytes + prep.length, output, debug_bytes);
        memcpy(bytes + prep.length + debug_bytes, cwd, lengths[1]);
        memcpy(bytes + length - sizeof(lengths), lengths, sizeof(lengths));
        prep.bytes = bytes;
        prep.length = length;
    }
    WIN32_FILE_ATTRIBUTE_DATA attr;
    if (!prep.length || !GetFileAttributesExW(compiler, GetFileExInfoStandard, &attr)) {
        ok = cc_job(COMPILE);
        goto done;
    }
    uint64_t profile[8] = {UINT64_C(0x5659574341434801),
                           (uint64_t)mode + (cpu_native ? 16u : 0u),
                           ((uint64_t)attr.nFileSizeHigh << 32) | attr.nFileSizeLow,
                           ((uint64_t)attr.ftLastWriteTime.dwHighDateTime << 32) |
                               attr.ftLastWriteTime.dwLowDateTime,
                           wcslen(compiler) * sizeof(wchar_t),
                           prep.length,
                           0,
                           0};
    cache = read_block(file);
    size_t offset = sizeof(profile) + (size_t)profile[4] + prep.length;
    if (cache.length > offset && !memcmp(cache.bytes, profile, sizeof(uint64_t) * 6) &&
        !memcmp(cache.bytes + sizeof(profile), compiler, (size_t)profile[4]) &&
        !memcmp(cache.bytes + sizeof(profile) + profile[4], prep.bytes, prep.length)) {
        uint64_t saved[8];
        memcpy(saved, cache.bytes, sizeof(saved));
        DWORD length = cache.length - (DWORD)offset;
        if (saved[6] == length && saved[7] == checksum(cache.bytes + offset, length)) {
            ok = create_file(object, cache.bytes + offset, length);
            if (ok)
                fputs("veyrac: reused object.\n", stderr);
            goto done;
        }
    }
    if (!cc_job(COMPILE))
        goto done;
    obj = read_block(object);
    save_cache(dir, file, profile, prep, obj);
    fputs("veyrac: rebuilt object.\n", stderr);
    ok = 1;
done:
    free(cache.bytes);
    free(prep.bytes);
    free(obj.bytes);
    CloseHandle(h);
    return ok;
}
#endif
