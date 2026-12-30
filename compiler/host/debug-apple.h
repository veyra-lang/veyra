/* Keep dsymutil's flat output where LLDB looks for it. Never walk or
   recursively remove an existing symbol bundle. Only replace its matching
   Mach-O symbol file. Directory handles pin the selected destination. */
#include <mach-o/loader.h>

static int symbol_file(int dir, const char *path, int optional) {
    int fd = openat(dir, path, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
    if (fd < 0)
        return optional && errno == ENOENT ? 0 : -1;
    struct stat s;
    struct mach_header_64 header;
    int valid = !fstat(fd, &s) && S_ISREG(s.st_mode) && s.st_uid == geteuid() &&
                s.st_nlink == 1 && read(fd, &header, sizeof(header)) == (ssize_t)sizeof(header) &&
                header.magic == MH_MAGIC_64 && header.filetype == MH_DSYM;
    close(fd);
    if (!valid)
        errno = EINVAL;
    return valid ? 1 : -1;
}

static int install_symbols(const char *file, const char *name, const char *exe, const char *path) {
    size_t n = strlen(path) + sizeof(".dSYM");
    char *root = malloc(n);
    if (!root)
        return -1;
    snprintf(root, n, "%s.dSYM", path);
    const char *parts[] = {root, "Contents", "Resources", "DWARF"};
    int dirs[] = {AT_FDCWD, -1, -1, -1, -1};
    int made[4] = {0}, depth = 0, result = -1;
    if (symbol_file(AT_FDCWD, file, 0) < 0 || chmod(file, 0600))
        goto done;
    for (; depth < 4; ++depth) {
        int base = dirs[depth];
        if (!mkdirat(base, parts[depth], 0700))
            made[depth] = 1;
        else if (errno != EEXIST)
            goto done;
        int dir = openat(base, parts[depth], O_RDONLY | O_DIRECTORY | O_NOFOLLOW);
        if (dir < 0)
            goto done;
        dirs[depth + 1] = dir;
    }
    int dest = dirs[4], exists = symbol_file(dest, name, 1);
    if (exists < 0 || renameatx_np(AT_FDCWD, file, dest, name, exists ? RENAME_SWAP : RENAME_EXCL))
        goto done;
    result = rename(exe, path);
    if (result) {
        int error = errno;
        if (renameatx_np(dest, name, AT_FDCWD, file, exists ? RENAME_SWAP : RENAME_EXCL))
            perror("Cannot restore debug symbols");
        errno = error;
    }
done: {
    int error = errno;
    for (int i = 3; i >= 0; --i) {
        if (dirs[i + 1] >= 0)
            close(dirs[i + 1]);
        if (result && made[i])
            unlinkat(dirs[i], parts[i], AT_REMOVEDIR);
    }
    free(root);
    errno = error;
    return result;
}
}
