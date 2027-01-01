/* POSIX static library publisher. The Veyra module owns both generated
   byte sequences. The host owns tool invocation and the two final names. */
#ifndef VEYRA_LIBRARY_HOST_H
#define VEYRA_LIBRARY_HOST_H

static int library_file(const char *path, const uint8_t *bytes, size_t count_bytes) {
    int fd = open(path, O_WRONLY | O_CREAT | O_EXCL, 0600);
    if (fd < 0) {
        perror(path);
        return 0;
    }
    int ok = write_all(fd, bytes, count_bytes);
    if (close(fd) || !ok) {
        perror(path);
        return 0;
    }
    return 1;
}

static int library_ar(const char *archive, const char *object) {
    pid_t pid = fork();
    if (pid < 0) {
        perror("fork");
        return 0;
    }
    if (!pid) {
        execlp("ar", "ar", "rcs", archive, object, (char *)NULL);
        perror("ar");
        _exit(127);
    }
    if (!cc_wait(pid))
        return 0;
    int fd = open(archive, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
    struct stat s;
    char magic[8];
    int ok = fd >= 0 && !fstat(fd, &s) && S_ISREG(s.st_mode) && s.st_nlink == 1 && s.st_size > 8 &&
             read(fd, magic, 8) == 8 && !memcmp(magic, "!<arch>\n", 8);
    if (fd >= 0)
        close(fd);
    if (!ok)
        fputs("The archiver did not produce a static library.\n", stderr);
    return ok;
}

static int same_library_file(const struct stat *a, const struct stat *b) {
    return a->st_dev == b->st_dev && a->st_ino == b->st_ino;
}

/* Each rename is atomic. Keep a link to the original header until the
   archive has replaced its predecessor. A failed second rename must not
   leave the new declarations describing an old archive. */
static int library_install(const char *archive, const char *path, const char *header,
                           const char *dest, const char *backup) {
    struct stat staged, old, other;
    if (!safe_destination(path) || !safe_destination(dest))
        return 0;
    if (lstat(header, &staged) || !S_ISREG(staged.st_mode) || staged.st_nlink != 1) {
        fputs("Invalid staged header.\n", stderr);
        return 0;
    }
    int had_header = !lstat(dest, &old);
    if (!had_header && errno != ENOENT) {
        perror(dest);
        return 0;
    }
    if (had_header) {
        if (!lstat(path, &other) && same_library_file(&old, &other)) {
            fputs("Choose separate files for the archive and header.\n", stderr);
            return 0;
        }
        if (link(dest, backup)) {
            perror(dest);
            return 0;
        }
    }
    if (rename(header, dest)) {
        perror(dest);
        if (had_header)
            unlink(backup);
        return 0;
    }
    if (rename(archive, path)) {
        perror(path);
        if (lstat(dest, &other) || !same_library_file(&staged, &other) ||
            (had_header ? rename(backup, dest) : unlink(dest))) {
            fprintf(stderr, "Cannot roll back %s.\n", dest);
            if (had_header)
                fprintf(stderr, "Previous header retained in %s.\n", backup);
        }
        return 0;
    }
    if (had_header && unlink(backup))
        perror(backup);
    return 1;
}

static int publish_library(const char *path, size_t n) {
    int32_t cut = vx_headerOffset();
    if (cut <= 0 || (size_t)cut >= n) {
        fputs("Invalid C library output.\n", stderr);
        return 1;
    }
    size_t length = strlen(path);
    const char *slash = strrchr(path, '/');
    size_t parent = slash ? (size_t)(slash - path) + 1 : 0;
    if (!path[parent]) {
        fputs("Choose an archive file name.\n", stderr);
        return 1;
    }
    size_t base = length >= 2 && !strcmp(path + length - 2, ".a") ? length - 2 : length;
    size_t size = parent + sizeof("./.veyrac.XXXXXX/previous.h");
    char *dest = malloc(base + 3);
    char *dir = malloc(size), *src = malloc(size), *object = malloc(size), *archive = malloc(size),
         *header = malloc(size), *backup = malloc(size);
    int ok = 0;
    if (!dest || !dir || !src || !object || !archive || !header || !backup) {
        perror("malloc");
        goto done;
    }
    memcpy(dest, path, base);
    memcpy(dest + base, ".h", 3);
    if (!safe_destination(path) || !safe_destination(dest))
        goto done;
    size_t lead = path[0] == '/' ? 0 : 2;
    memcpy(dir, "./", lead);
    memcpy(dir + lead, path, parent);
    strcpy(dir + lead + parent, ".veyrac.XXXXXX");
    if (!mkdtemp(dir)) {
        perror(path);
        goto done;
    }
    snprintf(src, size, "%s/module.c", dir);
    snprintf(object, size, "%s/module.o", dir);
    snprintf(archive, size, "%s/module.a", dir);
    snprintf(header, size, "%s/module.h", dir);
    snprintf(backup, size, "%s/previous.h", dir);
    const char *compile[] = {"cc", VEYRA_CC_FLAGS, "-c", src, "-o", object, VEYRA_CC_END};
    if (!library_file(src, output, (size_t)cut) ||
        !library_file(header, output + cut, n - (size_t)cut) || !cc_job(compile) ||
        !library_ar(archive, object))
        goto cleanup;
    ok = library_install(archive, path, header, dest, backup);
cleanup:
    unlink(src);
    unlink(object);
    unlink(archive);
    unlink(header);
    if (rmdir(dir))
        perror("Cannot remove the library staging directory");
done:
    free(dest);
    free(dir);
    free(src);
    free(object);
    free(archive);
    free(header);
    free(backup);
    return ok ? 0 : 1;
}
#endif
