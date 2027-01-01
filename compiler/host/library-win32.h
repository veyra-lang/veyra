/* Win32 publication and toolchain calls. Only explicit run/test requests
   launch a generated executable. No shell is involved in any action. */
#ifndef VEYRA_WIN32_TOOLS
#define VEYRA_WIN32_TOOLS

typedef wchar_t Path[PATH_CAP];
static int mode, cpu_native;
static Path folder, unit, object, expanded, program, archive, header, backup, header_path;
static Path compiler, ar;
static int zig, zig_ar;
static HANDLE directory_handle;

static int file_path(const wchar_t *path, wchar_t *out) {
    wchar_t *leaf = NULL;
    DWORD length = GetFullPathNameW(path, PATH_CAP, out, &leaf);
    if (!length || length >= PATH_CAP || !leaf || !*leaf || wcschr(out, L'"') ||
        wcschr(out + 2, L':') || !wcsncmp(out, L"\\\\.\\", 4) || !wcsncmp(out, L"\\\\?\\", 4) ||
        out[length - 1] == L'.' || out[length - 1] == L' ')
        return 0;
    return 1;
}

static int child_path(wchar_t *out, const wchar_t *parent, const wchar_t *file) {
    int n = swprintf(out, PATH_CAP, L"%ls\\%ls", parent, file);
    if (n <= 0 || n >= PATH_CAP) {
        fputs("Output path is too long.\n", stderr);
        return 0;
    }
    return 1;
}

static HANDLE open_directory(const wchar_t *path) {
    HANDLE h =
        CreateFileW(path, FILE_READ_ATTRIBUTES, FILE_SHARE_READ | FILE_SHARE_WRITE, NULL,
                    OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT, NULL);
    BY_HANDLE_FILE_INFORMATION info;
    if (h == INVALID_HANDLE_VALUE)
        return h;
    if (!GetFileInformationByHandle(h, &info) ||
        !(info.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) ||
        (info.dwFileAttributes & FILE_ATTRIBUTE_REPARSE_POINT)) {
        CloseHandle(h);
        SetLastError(ERROR_DIRECTORY);
        return INVALID_HANDLE_VALUE;
    }
    return h;
}

/* The directory is created exclusively, with stable toolchain basenames.
   Hold its handle without FILE_SHARE_DELETE across all compiler processes. */
static int stage(int execute) {
    static Path parent;
    DWORD n;
    if (execute) {
        n = GetTempPathW(PATH_CAP, parent);
        if (!n || n >= PATH_CAP)
            return io_failure("Cannot find temporary folder", L"", GetLastError());
    } else {
        const wchar_t *last = wcsrchr(destination, L'\\');
        if (!last)
            return 0;
        n = (DWORD)(last - destination + 1);
        memcpy(parent, destination, n * sizeof(wchar_t));
        parent[n] = 0;
    }
    for (int attempt = 0; attempt < 128; attempt++) {
        int chars = swprintf(folder, PATH_CAP, L"%ls.veyrac.%lu.%llu.%d", parent,
                             (unsigned long)GetCurrentProcessId(),
                             (unsigned long long)GetTickCount64(), attempt);
        if (chars < 0 || chars >= PATH_CAP - 32) {
            fputs("Temporary path is too long.\n", stderr);
            return 0;
        }
        if (CreateDirectoryW(folder, NULL)) {
            directory_handle = open_directory(folder);
            if (directory_handle == INVALID_HANDLE_VALUE) {
                DWORD error = GetLastError();
                RemoveDirectoryW(folder);
                return io_failure("Cannot open temporary folder", folder, error);
            }
            return 1;
        }
        if (GetLastError() != ERROR_ALREADY_EXISTS && GetLastError() != ERROR_FILE_EXISTS)
            break;
    }
    return io_failure("Cannot stage in", parent, GetLastError());
}

static int tool_paths(const wchar_t *tool, const wchar_t *archiver, int library) {
    if (!file_path(tool, compiler)) {
        fputs("Expected a compiler path after --cc.\n", stderr);
        return 0;
    }
    wchar_t *base = wcsrchr(compiler, L'\\');
    if (!base)
        return 0;
    zig = !_wcsicmp(base + 1, L"zig.exe");
    if (!library)
        return 1;
    if (archiver) {
        if (!file_path(archiver, ar))
            return 0;
    } else if (zig) {
        wcscpy(ar, compiler);
    } else {
        size_t parent = (size_t)(base - compiler + 1);
        if (parent + 12 >= PATH_CAP)
            return 0;
        memcpy(ar, compiler, parent * sizeof(wchar_t));
        wcscpy(ar + parent, L"llvm-ar.exe");
        if (GetFileAttributesW(ar) == INVALID_FILE_ATTRIBUTES)
            wcscpy(ar + parent, L"ar.exe");
        if (GetFileAttributesW(ar) == INVALID_FILE_ATTRIBUTES) {
            fputs("Supply --ar PATH_TO_ARCHIVER.exe or use --cc PATH_TO_ZIG.exe.\n", stderr);
            return 0;
        }
    }
    base = wcsrchr(ar, L'\\');
    zig_ar = base && !_wcsicmp(base + 1, L"zig.exe");
    return 1;
}

/* Apply Windows argument quoting, including trailing slashes and literal
   quotes in program arguments. Always pass the application name separately. */
static int quoted(wchar_t *command, size_t *n, const wchar_t *arg) {
    if (*n + 4 >= PATH_CAP)
        return 0;
    if (*n)
        command[(*n)++] = L' ';
    command[(*n)++] = L'"';
    for (;;) {
        size_t slashes = 0;
        while (*arg == L'\\') {
            slashes++;
            arg++;
        }
        if (!*arg || *arg == L'"')
            slashes *= 2;
        if (*arg == L'"')
            slashes++;
        if (*n + slashes + 3 >= PATH_CAP)
            return 0;
        while (slashes) {
            command[(*n)++] = L'\\';
            --slashes;
        }
        if (!*arg)
            break;
        command[(*n)++] = *arg++;
    }
    command[(*n)++] = L'"';
    command[*n] = 0;
    return 1;
}

static int launch(const wchar_t *tool, const wchar_t *const *args, int report) {
    static Path command;
    size_t n = 0;
    if (!quoted(command, &n, tool))
        goto too_long;
    for (size_t j = 0; args[j]; j++)
        if (!quoted(command, &n, args[j]))
            goto too_long;
    STARTUPINFOW startup = {0};
    PROCESS_INFORMATION process = {0};
    startup.cb = sizeof(startup);
    if (!report && snapshot_stream) {
        startup.dwFlags = STARTF_USESTDHANDLES;
        startup.hStdInput = GetStdHandle(STD_INPUT_HANDLE);
        startup.hStdError = GetStdHandle(STD_ERROR_HANDLE);
        startup.hStdOutput = (HANDLE)_get_osfhandle(_fileno(snapshot_stream));
        if (!SetHandleInformation(startup.hStdOutput, HANDLE_FLAG_INHERIT, HANDLE_FLAG_INHERIT))
            return 1;
    }
    if (!CreateProcessW(tool, command, NULL, NULL, TRUE, 0, NULL, NULL, &startup, &process)) {
        io_failure("Cannot run", tool, GetLastError());
        return 1;
    }
    CloseHandle(process.hThread);
    DWORD code = 1;
    int ok = WaitForSingleObject(process.hProcess, INFINITE) == WAIT_OBJECT_0 &&
             GetExitCodeProcess(process.hProcess, &code);
    CloseHandle(process.hProcess);
    if (!ok || (code && report))
        fprintf(stderr, "%s exited with status %lu.\n", utf8(tool), (unsigned long)code);
    return ok && code <= INT32_MAX ? (int)code : 1;
too_long:
    fputs("The command line is too long.\n", stderr);
    return 1;
}

static int write_bytes(HANDLE h, const void *bytes, DWORD size) {
    const uint8_t *p = bytes;
    while (size) {
        DWORD n = 0;
        if (!WriteFile(h, p, size, &n, NULL) || !n)
            return 0;
        size -= n;
        p += n;
    }
    return 1;
}

static int create_file(const wchar_t *path, const void *bytes, DWORD size) {
    HANDLE h = CreateFileW(path, GENERIC_WRITE, 0, NULL, CREATE_NEW, FILE_ATTRIBUTE_NORMAL, NULL);
    if (h == INVALID_HANDLE_VALUE)
        return io_failure("Cannot create", path, GetLastError());
    int ok = write_bytes(h, bytes, size);
    if (!CloseHandle(h) || !ok)
        return io_failure("Cannot write", path, GetLastError());
    return 1;
}

static HANDLE open_file(const wchar_t *path, BY_HANDLE_FILE_INFORMATION *s) {
    HANDLE h = CreateFileW(path, GENERIC_READ, FILE_SHARE_READ, NULL, OPEN_EXISTING,
                           FILE_FLAG_OPEN_REPARSE_POINT | FILE_FLAG_SEQUENTIAL_SCAN, NULL);
    if (h == INVALID_HANDLE_VALUE)
        return h;
    if (GetFileType(h) != FILE_TYPE_DISK || !GetFileInformationByHandle(h, s) ||
        (s->dwFileAttributes & (FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_REPARSE_POINT))) {
        CloseHandle(h);
        SetLastError(ERROR_INVALID_DATA);
        return INVALID_HANDLE_VALUE;
    }
    return h;
}

static int generated(const wchar_t *path, const char *prefix) {
    BY_HANDLE_FILE_INFORMATION info;
    HANDLE h = open_file(path, &info);
    char bytes[8];
    DWORD n = 0, bytes_needed = (DWORD)strlen(prefix);
    int ok = h != INVALID_HANDLE_VALUE && info.nNumberOfLinks == 1 &&
             bytes_needed <= sizeof(bytes) && ReadFile(h, bytes, bytes_needed, &n, NULL) &&
             n == bytes_needed && !memcmp(bytes, prefix, n);
    if (h != INVALID_HANDLE_VALUE)
        CloseHandle(h);
    if (!ok)
        fprintf(stderr, "The toolchain did not create %s.\n", utf8(path));
    return ok;
}

enum Phase { PREPROCESS, COMPILE, LINK };

static int cc_job(enum Phase phase) {
    const wchar_t *args[20];
    int i = 0;
    if (zig)
        args[i++] = L"cc";
    args[i++] = mode == 1 ? L"-O0" : mode == 2 ? L"-Os" : mode == 4 ? L"-O2" : L"-O3";
    args[i++] = mode == 1 ? L"-g" : L"-g0";
    if (phase == LINK) {
        args[i++] = L"-static";
        if (mode != 1)
            args[i++] = L"-s";
        args[i++] = object;
        args[i++] = L"-lm";
    } else {
        if (cpu_native)
#if defined(__aarch64__) || defined(_M_ARM64)
            args[i++] = L"-mcpu=native";
#else
            args[i++] = L"-march=native";
#endif
        args[i++] = L"-std=c11";
        args[i++] = L"-ffp-contract=off";
        args[i++] = L"-fno-math-errno";
        if (phase == PREPROCESS) {
            args[i++] = L"-E";
            args[i++] = L"-P";
            args[i++] = L"-dD";
        } else
            args[i++] = L"-c";
        args[i++] = unit;
    }
    args[i++] = L"-o";
    args[i++] = phase == PREPROCESS ? expanded : phase == COMPILE ? object : program;
    args[i] = NULL;
    return !launch(compiler, args, 1);
}

static int ar_job(void) {
    const wchar_t *args[6];
    int i = 0;
    if (zig_ar)
        args[i++] = L"ar";
    args[i++] = L"rcs";
    args[i++] = archive;
    args[i++] = object;
    args[i] = NULL;
    return !launch(ar, args, 1) && generated(archive, "!<arch>\n");
}

#include "library-cache-win32.h"

static int replace(const wchar_t *staged, const wchar_t *dest) {
    if (!safe_destination(dest))
        return 0;
    if (!MoveFileExW(staged, dest, MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH))
        return io_failure("Cannot replace", dest, GetLastError());
    return 1;
}

static int library_dest(void) {
    size_t n = wcslen(destination);
    if (n >= 2 && !wcscmp(destination + n - 2, L".a"))
        n -= 2;
    if (n + 3 > PATH_CAP)
        return 0;
    memcpy(header_path, destination, n * sizeof(wchar_t));
    wcscpy(header_path + n, L".h");
    return safe_destination(header_path);
}

/* No archive is replaced until the header has been staged and installed.
   If a second rename fails, restore the previous interface. */
static int install_library(void) {
    if (!safe_destination(destination) || !safe_destination(header_path))
        return 0;
    BY_HANDLE_FILE_INFORMATION newly_written, old, dest;
    HANDLE h = open_file(header, &newly_written);
    if (h == INVALID_HANDLE_VALUE)
        return io_failure("Cannot inspect", header, GetLastError());
    CloseHandle(h);
    h = open_file(header_path, &old);
    int existed = h != INVALID_HANDLE_VALUE;
    if (!existed && GetLastError() != ERROR_FILE_NOT_FOUND)
        return io_failure("Cannot inspect", header_path, GetLastError());
    if (existed) {
        CloseHandle(h);
        HANDLE previous = open_file(destination, &dest);
        if (previous != INVALID_HANDLE_VALUE) {
            CloseHandle(previous);
            if (same_identity(&old, &dest)) {
                fputs("Choose separate files for the archive and header.\n", stderr);
                return 0;
            }
        }
        if (!CopyFileW(header_path, backup, TRUE))
            return io_failure("Cannot back up", header_path, GetLastError());
    }
    if (!replace(header, header_path)) {
        if (existed)
            DeleteFileW(backup);
        return 0;
    }
    int ok = replace(archive, destination);
    if (!ok) {
        BY_HANDLE_FILE_INFORMATION now;
        h = open_file(header_path, &now);
        int same = h != INVALID_HANDLE_VALUE && same_identity(&newly_written, &now);
        if (h != INVALID_HANDLE_VALUE)
            CloseHandle(h);
        if (!same || !(existed ? replace(backup, header_path) : DeleteFileW(header_path))) {
            fprintf(stderr, "Cannot roll back %s.\n", utf8(header_path));
            if (existed)
                fprintf(stderr, "Previous header retained in %s.\n", utf8(backup));
            return 0;
        }
    }
    if (existed && ok)
        DeleteFileW(backup);
    return ok;
}

static int publish(DWORD bytes, int target, const wchar_t *tool, const wchar_t *archiver,
                   const wchar_t *cache, int execute, const wchar_t **values, int argc) {
    int library = target == LIBRARY;
    int32_t cut = library ? vx_headerOffset() : (int32_t)bytes;
    if (cut <= 0 || (library && (DWORD)cut >= bytes)) {
        fputs("Invalid C library output.\n", stderr);
        return 1;
    }
    if (library && !library_dest())
        return 1;
    if (tool && !tool_paths(tool, archiver, library))
        return 1;
    if (!stage(execute))
        return 1;
    int result = 1;
    if (!child_path(unit, folder, L"unit.c") || !child_path(object, folder, L"unit.o") ||
        !child_path(program, folder, L"app.exe") || !child_path(expanded, folder, L"unit.i") ||
        !child_path(archive, folder, L"unit.a") || !child_path(header, folder, L"unit.h") ||
        !child_path(backup, folder, L"previous.h"))
        goto finish;
    if (!create_file(unit, output, (DWORD)cut))
        goto cleanup;
    if (!tool) {
        result = replace(unit, destination) ? 0 : 1;
        goto cleanup;
    }
    if (library && !create_file(header, output + cut, bytes - (DWORD)cut))
        goto cleanup;
    if (!(cache ? cached_job(cache, mode == 1 && !library ? bytes : 0) : cc_job(COMPILE)))
        goto cleanup;
    if (library) {
        if (ar_job() && install_library())
            result = 0;
    } else if (cc_job(LINK) && generated(program, "MZ")) {
        if (execute) {
            values[argc] = NULL;
            result = launch(program, values, 0);
        } else if (replace(program, destination))
            result = 0;
    }
cleanup:
    DeleteFileW(unit);
    DeleteFileW(object);
    DeleteFileW(program);
    DeleteFileW(expanded);
    DeleteFileW(archive);
    DeleteFileW(header);
finish:
    CloseHandle(directory_handle);
    if (!RemoveDirectoryW(folder))
        io_failure("Cannot remove staging folder", folder, GetLastError());
    return result;
}
#endif
