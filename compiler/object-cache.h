/* One entry per opt-in cache directory. The key is the entire preprocessed
   translation unit including compiler, target and header macros (-dD).
   Re-link on every invocation, even after an object hit. */
#ifndef VEYRAC_OBJECT_CACHE_H
#define VEYRAC_OBJECT_CACHE_H

static int vy_threaded, cpu_native;
#if defined(__aarch64__) || defined(__arm__)
#define VEYRA_NATIVE_FLAG "-mcpu=native"
#else
#define VEYRA_NATIVE_FLAG "-march=native"
#endif
static const char *vy_cc_opt = "-O3";
static const char *vy_cc_debug = "-g0";
#define VEYRA_CC_FLAGS vy_cc_opt, vy_cc_debug, "-std=c11", "-ffp-contract=off", "-fno-math-errno"
/* Keep NULL at the end for all four CPU / threads combinations. */
#define VEYRA_CC_END cpu_native ? VEYRA_NATIVE_FLAG : (vy_threaded ? "-pthread" : NULL), \
                     cpu_native && vy_threaded ? "-pthread" : NULL, NULL
#define CACHE_CAP (64u * 1024u * 1024u)

typedef struct {
    uint8_t *bytes;
    size_t count;
} Block;

static pid_t cc_start(const char *const argv[]) {
    pid_t pid = fork();
    if (pid < 0) { perror("fork"); return -1; }
    if (pid == 0) {
        execvp(argv[0], (char *const *)argv);
        perror(argv[0]);
        _exit(127);
    }
    return pid;
}

static int cc_wait(pid_t pid) {
    if (pid < 0) return 0;
    int status;
    while (waitpid(pid, &status, 0) < 0) {
        if (errno == EINTR) continue;
        perror("waitpid");
        return 0;
    }
    return WIFEXITED(status) && WEXITSTATUS(status) == 0;
}

static int cc_job(const char *const argv[]) {
    return cc_wait(cc_start(argv));
}

static Block cache_read(const char *path) {
    Block data = {0};
    int fd = open(path, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
    if (fd < 0) return data;
    struct stat s;
    if (!fstat(fd, &s) && S_ISREG(s.st_mode) && s.st_size > 0 && s.st_size <= CACHE_CAP) {
        data.bytes = malloc((size_t)s.st_size);
        while (data.bytes && data.count < (size_t)s.st_size) {
            ssize_t n = read(fd, data.bytes + data.count, (size_t)s.st_size - data.count);
            if (n < 0 && errno == EINTR) continue;
            if (n <= 0) {
                free(data.bytes);
                data = (Block){0};
                break;
            }
            data.count += (size_t)n;
        }
    }
    close(fd);
    return data;
}

/* Detect accidental object-file corruption. A cache is trusted local build
   input, just like a compiler and linker. Do not share it between accounts. */
static uint64_t object_checksum(Block obj) {
    uint64_t sum = UINT64_C(14695981039346656037);
    for (size_t i = 0; i < obj.count; ++i) {
        sum ^= obj.bytes[i];
        sum *= UINT64_C(1099511628211);
    }
    return sum;
}

/* Change the tag when code generation flags or input basenames change. */
static uint64_t cache_profile(void) {
    /* Preprocessor flags alone do not distinguish -O2 from -O3. */
    unsigned mode = vy_cc_opt[2] == 's' ? 4u : (unsigned)(vy_cc_opt[2] - '0');
    return UINT64_C(0x5659434f424a0100) + mode + (cpu_native ? 16u : 0u) +
           (strcmp(vy_cc_debug, "-g") == 0 ? 8u : 0u);
}

/* Only a scheduling hint. A matching source fingerprint still requires
   byte-for-byte preprocessing, flag and object checks below. */
static int likely_hit(const char *file, uint64_t source) {
    int fd = open(file, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
    if (fd < 0) return 0;
    struct stat s;
    uint64_t head[5];
    int likely = !fstat(fd, &s) && S_ISREG(s.st_mode) &&
                 read(fd, head, sizeof(head)) == (ssize_t)sizeof(head) &&
                 head[0] == cache_profile() && head[4] == source;
    close(fd);
    return likely;
}

static int restore_object(const char *file, Block unit, int fd) {
    Block cache = cache_read(file);
    uint64_t head[5];
    const size_t start = sizeof(head) + unit.count;
    int match = 0;
    if (cache.count > start && unit.count) {
        memcpy(head, cache.bytes, sizeof(head));
        Block obj = {cache.bytes + start, cache.count - start};
        match = head[0] == cache_profile() && head[1] == unit.count && head[2] == obj.count &&
                !memcmp(cache.bytes + sizeof(head), unit.bytes, unit.count) &&
                head[3] == object_checksum(obj) && write_all(fd, obj.bytes, obj.count);
    }
    free(cache.bytes);
    return match;
}

static void save_object(const char *file, Block unit, const char *path, uint64_t source) {
    Block obj = cache_read(path);
    uint64_t head[5] = {cache_profile(), unit.count, obj.count, object_checksum(obj), source};
    if (unit.count && obj.count &&
        sizeof(head) + unit.count + obj.count <= CACHE_CAP) {
        char *stage = NULL;
        int fd = temporary(file, &stage);
        if (fd >= 0) {
            int ok = write_all(fd, (const uint8_t *)head, sizeof(head)) &&
                     write_all(fd, unit.bytes, unit.count) &&
                     write_all(fd, obj.bytes, obj.count);
            if (close(fd) || !ok || rename(stage, file)) {
                fputs("veyrac: object cache write failed.\n", stderr);
                unlink(stage);
            }
            free(stage);
        }
    }
    free(obj.bytes);
}

/* The native driver owns this newly created directory. Stable basenames
   keep compiler and linker inputs identical across fresh builds. */
static int intermediate(const char *out, const char *suffix, char **name) {
    const size_t size = strlen(out) + strlen(suffix) + 1;
    *name = malloc(size);
    if (!*name) { perror("malloc"); return -1; }
    snprintf(*name, size, "%s%s", out, suffix);
    int fd = open(*name, O_CREAT | O_WRONLY | O_EXCL, 0600);
    if (fd < 0) { perror(*name); free(*name); *name = NULL; }
    return fd;
}

/* -E -P strips line directives. In a debug object their exact bytes are
   observable, even if the machine instructions would be identical. */
static Block object_input(const char *path, size_t n) {
    Block unit = cache_read(path);
    if (!unit.count || strcmp(vy_cc_debug, "-g")) return unit;
    char cwd[4096];
    if (!getcwd(cwd, sizeof(cwd))) {
        free(unit.bytes);
        return (Block){0};
    }
    /* A relative #line file is resolved in the compilation directory. */
    uint64_t lengths[] = {n, strlen(cwd)};
    size_t count = unit.count + n + lengths[1] + sizeof(lengths);
    uint8_t *data = count <= CACHE_CAP ? realloc(unit.bytes, count) : NULL;
    if (!data) {
        free(unit.bytes);
        return (Block){0};
    }
    memcpy(data + unit.count, output, n);
    memcpy(data + unit.count + n, cwd, lengths[1]);
    memcpy(data + count - sizeof(lengths), lengths, sizeof(lengths));
    return (Block){data, count};
}

static int finish_native(const char *object, const char *out, const char *symbols) {
    const char *link[] = {"cc", object, "-o", out, "-lm", vy_threaded ? "-pthread" : NULL, NULL};
    if (!cc_job(link)) return 0;
#ifdef __APPLE__
    /* Resolve the debug map while its only object still exists. */
    if (symbols) {
        const char *make[] = {"dsymutil", "--flat", "-o", symbols, out, NULL};
        return cc_job(make);
    }
#else
    (void)symbols;
#endif
    return 1;
}

static int cached_native(const char *src, const char *out, const char *dir, size_t n,
                         const char *symbols) {
    uint64_t source = object_checksum((Block){output, n});
    if (mkdir(dir, 0700) && errno != EEXIST) { perror(dir); return 0; }
    struct stat s;
    if (lstat(dir, &s) || !S_ISDIR(s.st_mode) || s.st_uid != geteuid() || (s.st_mode & 0022)) {
        fputs("Use a private directory you own for --incremental.\n", stderr);
        return 0;
    }
    int result = 0;
    Block unit = {0};
    char *expanded = NULL, *object = NULL;
    const size_t length = strlen(dir) + 32;
    char *cache = malloc(length);
    if (!cache) { perror("malloc"); return 0; }
    snprintf(cache, length, "%s/veyrac-object.cache", dir);
    if (!safe_destination(cache)) goto done;

    int fd = intermediate(out, ".i", &expanded);
    if (fd < 0 || close(fd)) goto done;
    const char *preprocess[] = {"cc", VEYRA_CC_FLAGS, "-E", "-P", "-dD", "-x", "c",
                                src, "-o", expanded, VEYRA_CC_END};
    fd = intermediate(out, ".o", &object);
    if (fd < 0) goto done;
    const char *compile[] = {"cc", VEYRA_CC_FLAGS, "-x", "c", "-c",
                             src, "-o", object, VEYRA_CC_END};
    int hit = 0;
    if (likely_hit(cache, source)) {
        if (!cc_job(preprocess)) { close(fd); goto done; }
        unit = object_input(expanded, n);
        hit = restore_object(cache, unit, fd);
        if (close(fd)) goto done;
        if (!hit && !cc_job(compile)) goto done;
    } else {
        /* A new source needs both files. Build them in parallel, then
           join both children even on failure. Only the linker uses out. */
        if (close(fd)) goto done;
        pid_t compiler = cc_start(compile);
        int ready = cc_job(preprocess);
        int compiled = cc_wait(compiler);
        if (!ready || !compiled) goto done;
        unit = object_input(expanded, n);
    }
    result = finish_native(object, out, symbols);
    if (result && !hit) save_object(cache, unit, object, source);
    if (result) fputs(hit ? "veyrac: reused object.\n" : "veyrac: rebuilt object.\n", stderr);
done:
    if (object) unlink(object);
    if (expanded) unlink(expanded);
    free(object);
    free(expanded);
    free(cache);
    free(unit.bytes);
    return result;
}

static int compile_native(const char *src, const char *out, const char *cache, size_t n,
                          const char *symbols) {
    if (cache) return cached_native(src, out, cache, n, symbols);
#ifdef __APPLE__
    /* Passing a source directly to Apple's linker driver would create a
       second, implicit program.dSYM tree inside the staging directory. */
    if (!strcmp(vy_cc_debug, "-g")) {
        char *object = NULL;
        int fd = intermediate(out, ".o", &object);
        if (fd < 0) { free(object); return 0; }
        const char *compile[] = {"cc", VEYRA_CC_FLAGS, "-x", "c", "-c",
                                 src, "-o", object, VEYRA_CC_END};
        int ok = !close(fd) && cc_job(compile) && finish_native(object, out, symbols);
        unlink(object);
        free(object);
        return ok;
    }
#endif
    const char *program[] = {"cc", VEYRA_CC_FLAGS, "-x", "c", src, "-o", out, "-lm", VEYRA_CC_END};
    return cc_job(program);
}
#endif
