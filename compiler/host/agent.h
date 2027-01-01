/* POSIX adapter for focus and patch. The Veyra compiler owns the graph,
   revision, identity of declarations, source edits and generated tests.
   No project files are overwritten. Only -o opts in to a new source file. */
#ifndef VEYRA_AGENT_H
#define VEYRA_AGENT_H

#include <signal.h>
#include <sys/resource.h>
#include <time.h>

extern int32_t vx_agentSet(int32_t key, int32_t n);
extern int32_t vx_agentFile(int32_t bytes, int32_t length);
extern int32_t vx_agentHash(int32_t length);
extern int32_t vx_agentPlan(int32_t length, int32_t primary, int32_t room, int32_t mode, int32_t max);
extern int32_t vx_agentInfo(int32_t slot);

enum { AGENT_UNITS = 64, AGENT_TESTS = 512 };
typedef struct {
    const char *path[AGENT_UNITS], *target, *goal, *base, *body, *find, *tests, *destination;
    int patch, module, budget, maximum, room;
    size_t size, primary, prepared;
    char revision[65];
    uint8_t original[INPUT_SIZE], result[INPUT_SIZE + 1];
} Edit;

static const char *agent_basename(const char *path) {
    const char *p = strrchr(path, '/');
    return p ? p + 1 : path;
}

static int agent_error(int code, const char *phase, const char *reason) {
    const char *prefix = code < 2000 ? "A" : "V";
    if (json) {
        printf("{\"ok\":false,\"phase\":\"%s\",\"diagnostic\":{\"code\":\"%s%d\",\"message\":",
               phase, prefix, code);
        json_text(stdout, reason);
        puts("}}");
    } else {
        fprintf(stderr, "%s%d  %s\n", prefix, code, reason);
    }
    return 1;
}

static int agent_reject(int code, size_t length) {
    switch (code) {
    case 9001:
        return agent_error(1001, "input", "Review the function name and edit limits.");
    case 9002:
        return agent_error(1002, "target", "Choose a function in the editable file.");
    case 9003: {
        char note[160] = "Choose a smaller function or reduce the input size.";
        int minimum = vx_agentInfo(12);
        if (minimum > 0 && minimum <= 65536)
            snprintf(note, sizeof note, "Allow at least %d prompt bytes with --max-chars.", minimum);
        return agent_error(1003, "scope", note);
    }
    case 9004:
        return agent_error(1004, "replacement", "Replace exactly one body. Pass new tests separately.");
    case 9005:
        return agent_error(1005, "replacement", "Keep the signature. Begin your body with { or =.");
    case 9006:
        return agent_error(1006, "revision", "The source or target changed. Request fresh context.");
    case 9007:
        return agent_error(1007, "new tests", "Pass only extra test blocks in --tests.");
    case 9009:
        return agent_error(1009, "replacement", "Match a unique span of whole tokens inside the body.");
    default:
        return diagnostic(code, (size_t)vx_errorOffset(), length);
    }
}

/* Reject overlong encodings, isolated surrogates, embedded NULs and
   truncated strings before moving text to the compiler or emitting JSON. */
static int agent_text(const uint8_t *p, size_t n) {
    for (size_t i = 0; i < n;) {
        unsigned b = p[i++];
        if (b == 0) return 0;
        if (b < 128) continue;
        if (b < 194 || b > 244 || i == n) return 0;
        unsigned rest = b < 224 ? 1 : b < 240 ? 2 : 3;
        if (rest > n - i || (b == 224 && p[i] < 160) || (b == 237 && p[i] >= 160) ||
            (b == 240 && p[i] < 144) || (b == 244 && p[i] >= 144)) return 0;
        while (rest--)
            if ((p[i++] & 192) != 128) return 0;
    }
    return 1;
}

static int agent_read(const char *path, uint8_t *bytes, size_t limit, size_t *n) {
    int fd = open(path, O_RDONLY | O_NONBLOCK | O_NOFOLLOW);
    if (fd < 0) return 0;
    struct stat s;
    int ok = 0;
    if (fstat(fd, &s) || !S_ISREG(s.st_mode) || s.st_size < 0 || (uint64_t)s.st_size > limit)
        goto done;
    *n = 0;
    while (*n < (size_t)s.st_size) {
        ssize_t got = read(fd, bytes + *n, (size_t)s.st_size - *n);
        if (got < 0 && errno == EINTR) continue;
        if (got <= 0) goto done;
        *n += (size_t)got;
    }
    uint8_t extra;
    ok = read(fd, &extra, 1) == 0 && agent_text(bytes, *n);
done:
    close(fd);
    return ok;
}

static int agent_arg(int key, const char *value) {
    if (!value) return 1;
    size_t n = strlen(value);
    if (n > INPUT_SIZE || !agent_text((const uint8_t *)value, n)) return 0;
    memcpy(input, value, n);
    return vx_agentSet(key, (int32_t)n) == 0;
}

static int agent_options(int argc, char **argv, Edit *e) {
    e->patch = !strcmp(argv[1], "patch");
    e->budget = 5000000;
    e->maximum = 16 << 20;
    e->room = 6000;
    const char *source = NULL;
    int seen = 0;
    for (int i = 2; i < argc; ++i) {
        const char *opt = argv[i];
        if (opt[0] != '-') {
            if (!source) source = opt;
            else if (!e->target) e->target = opt;
            else return 0;
            continue;
        }
        if (!strcmp(opt, "--json") && !json) {
            json = 1;
            continue;
        }
        if (!strcmp(opt, "--module") && !e->patch && !e->module) {
            e->module = 1;
            continue;
        }
        if (++i >= argc || !*argv[i] || !strncmp(argv[i], "--", 2)) return 0;
        const char *v = argv[i];
        if (!strcmp(opt, "--with")) {
            if (count >= AGENT_UNITS - 1) return 0;
            e->path[count++] = v;
        } else if (!strcmp(opt, "--budget") && !(seen & 1)) {
            if (!argument_int(v, 10000000, &e->budget) || e->budget == 0) return 0;
            seen |= 1;
        } else if (!strcmp(opt, "--max-bytes") && !(seen & 2)) {
            if (!argument_int(v, 64 << 20, &e->maximum)) return 0;
            seen |= 2;
        } else if (!strcmp(opt, "--max-chars") && !e->patch && !(seen & 4)) {
            if (!argument_int(v, 65536, &e->room) || e->room < 256) return 0;
            seen |= 4;
        } else if (!strcmp(opt, "--goal") && !e->patch && !e->goal)
            e->goal = v;
        else if (!strcmp(opt, "--base") && e->patch && !e->base)
            e->base = v;
        else if (!strcmp(opt, "--replacement") && e->patch && !e->body)
            e->body = v;
        else if (!strcmp(opt, "--find") && e->patch && !e->find)
            e->find = v;
        else if (!strcmp(opt, "--tests") && e->patch && !e->tests)
            e->tests = v;
        else if (!strcmp(opt, "-o") && e->patch && !e->destination)
            e->destination = v;
        else return 0;
    }
    if (!source || (e->patch && (!e->target || !e->body || !e->base)) ||
        (e->module && !e->target) || (e->target && !*e->target)) return 0;
    e->path[count++] = source;
    if (!e->patch && e->target && !e->goal)
        e->goal = "Explain a risk in this function and propose a correction.";
    return 1;
}

static int agent_input(Edit *e) {
    size_t n;
    vx_agentSet(0, 0);
    if (!agent_arg(1, e->target) || !agent_arg(2, e->goal) || !agent_arg(4, e->find)) return 0;
    if (e->body) {
        if (!agent_read(e->body, input, 196608, &n)) return 0;
        if (e->find && n && input[n - 1] == '\n') {
            --n;
            if (n && input[n - 1] == '\r') --n;
        }
        if (vx_agentSet(3, (int32_t)n)) return 0;
    }
    if (e->tests && (!agent_read(e->tests, input, 196608, &n) ||
                     n == 0 || vx_agentSet(5, (int32_t)n))) return 0;
    const char *target = e->path[count - 1];
    for (int i = 0; i < count; ++i) {
        if (i) {
            if (e->size > INPUT_SIZE - 3) return 0;
            memcpy(input + e->size, "\n;\n", 3);
            e->size += 3;
        }
        units[i] = (Unit){e->path[i], e->size};
        if (!agent_read(e->path[i], input + e->size, INPUT_SIZE - e->size, &n)) return 0;
        e->size += n;
    }
    /* Resolve before taking the receipt. A dependency-only edit must
       invalidate an old patch, even when the target is byte-identical. */
    if (resolve_imports(&e->size)) return -1;
    if (count > AGENT_UNITS || units[count-1].path != target) return 0;
    memcpy(e->original, input, e->size);
    for (int i = 0; i < count; ++i) {
        e->path[i] = units[i].path;
        const char *name = agent_basename(e->path[i]);
        size_t bytes = strlen(name);
        if (!bytes || bytes > 255 || !agent_text((const uint8_t *)name, bytes)) return 0;
        for (size_t j = 0; j < bytes; ++j)
            if ((unsigned char)name[j] < 32 || name[j] == 127 || name[j] == '\\') return 0;
        for (int k = 0; k < i; ++k)
            if (!strcmp(name, units[k].path)) return 0;
        units[i].path = name;
        size_t start = units[i].start;
        n = (i + 1 == count ? e->size : units[i+1].start - 3) - start;
        if (!agent_text(e->original + start, n)) return 0;
        memcpy(input, name, bytes);
        if (vx_agentFile((int32_t)bytes, (int32_t)n)) return 0;
    }
    e->primary = units[count - 1].start;
    memcpy(input, e->original, e->size);
    if (vx_agentHash((int32_t)e->size) != 64) return 0;
    memcpy(e->revision, output, 64);
    return 1;
}

static int agent_same_input(const Edit *e) {
    for (int i = 0; i < count; ++i) {
        size_t start = units[i].start;
        size_t end = i + 1 == count ? e->size : units[i + 1].start - 3;
        size_t n;
        if (!agent_read(e->path[i], input, INPUT_SIZE, &n) || n != end - start ||
            memcmp(input, e->original + start, n)) return 0;
    }
    return 1;
}

/* Compile one generated C test program and run only the requested range.
   The short adapter reuses the ordinary test driver's reset and trap logic.
   It sends two bounded integers per test, never arbitrary test text. */
typedef struct {
    int code, line;
} AgentEvent;
static const char agent_runner[] =
    "\n#undef main\n"
    "int main(int argc,char **argv){\n"
    " if(argc!=2)return 2;\n"
    " int start=atoi(argv[1]);\n"
    " for(int i=start;i<vt_count;++i){\n"
    "  vt_run(vt_cases[i].run);\n"
    "  int result[2]={vt_code,vt_line?vt_line:vt_cases[i].line};\n"
    "  if(fwrite(result,sizeof(result),1,stdout)!=1)return 3;\n"
    " }\n"
    " vt_reset();return fflush(stdout)!=0;\n"
    "}\n";

static int agent_limit(int name, rlim_t maximum) {
    struct rlimit lim;
    if (getrlimit(name, &lim)) return 0;
    if (lim.rlim_cur > maximum) {
        lim.rlim_cur = maximum;
        if (setrlimit(name, &lim)) return 0;
    }
    return 1;
}

static int agent_job(const char *dir, int run, int level, int start) {
    int seconds = run ? 5 : 15;
    pid_t pid = fork();
    if (pid < 0) return 0;
    if (pid == 0) {
        if (setpgid(0, 0) || chdir(dir) || setenv("TMPDIR", dir, 1) ||
            !agent_limit(RLIMIT_CPU, (rlim_t)seconds) ||
            !agent_limit(RLIMIT_CORE, 0) ||
            !agent_limit(RLIMIT_FSIZE, run ? 1u << 20 : 32u << 20)) _exit(126);
#ifndef __APPLE__
        if (!agent_limit(RLIMIT_DATA, run ? 192u << 20 : 768u << 20) ||
            !agent_limit(RLIMIT_AS, run ? 256u << 20 : 1024u << 20)) _exit(126);
#endif
        alarm((unsigned)seconds + 1);
        int fd = open("/dev/null", O_RDWR);
        if (fd < 0 || dup2(fd, STDIN_FILENO) < 0 || dup2(fd, STDERR_FILENO) < 0) _exit(126);
        if (run) {
            char first[16];
            snprintf(first, sizeof first, "%d", start);
            int out = open("checks", O_CREAT | O_WRONLY | O_EXCL, 0600);
            if (out < 0 || dup2(out, STDOUT_FILENO) < 0) _exit(126);
            execl("./run", "run", first, (char *)NULL);
        } else {
            if (dup2(fd, STDOUT_FILENO) < 0) _exit(126);
            execlp("cc", "cc", "-std=c11", "-ffp-contract=off", "-fno-math-errno",
                   level ? "-O2" : "-O0", "-Dmain=vy_unused", "unit.c", "-o", "run",
                   "-lm", (char *)NULL);
        }
        _exit(127);
    }
    /* Stop the entire compiler group on timeout, including linker children. */
    setpgid(pid, pid);
    struct timespec begin, now;
    if (clock_gettime(CLOCK_MONOTONIC, &begin)) begin.tv_sec = 0;
    for (;;) {
        int status;
        pid_t ended = waitpid(pid, &status, WNOHANG);
        if (ended == pid) {
            if (WIFEXITED(status) && WEXITSTATUS(status) == 0) return 1;
            kill(-pid, SIGKILL);
            return 0;
        }
        if (ended < 0 && errno != EINTR) return 0;
        if (clock_gettime(CLOCK_MONOTONIC, &now) || now.tv_sec - begin.tv_sec > seconds + 2) {
            kill(-pid, SIGKILL);
            kill(pid, SIGKILL);
            while (waitpid(pid, &status, 0) < 0 && errno == EINTR) {}
            return 0;
        }
        nanosleep(&(struct timespec){0, 5000000L}, NULL);
    }
}

static int agent_run(int bytes, int level, int start, int tests, AgentEvent *events) {
    char dir[] = "/tmp/veyra-check.XXXXXX";
    if (!mkdtemp(dir)) return 0;
    char unit[80], run[80], checks[80];
    snprintf(unit, sizeof unit, "%s/unit.c", dir);
    snprintf(run, sizeof run, "%s/run", dir);
    snprintf(checks, sizeof checks, "%s/checks", dir);
    int ok = 0;
    int fd = open(unit, O_CREAT | O_WRONLY | O_EXCL, 0600);
    if (fd < 0) goto done;
    int sent = write_all(fd, output, (size_t)bytes) &&
               write_all(fd, (const uint8_t *)agent_runner, sizeof agent_runner - 1);
    if (close(fd) || !sent || !agent_job(dir, 0, level, start) ||
        !agent_job(dir, 1, level, start)) goto done;
    FILE *stream = fopen(checks, "rb");
    if (stream) {
        size_t n = (size_t)(tests - start);
        ok = fread(events + start, sizeof *events, n, stream) == n && fgetc(stream) == EOF &&
             !ferror(stream);
        fclose(stream);
    }
done:
    unlink(unit);
    unlink(run);
    unlink(checks);
    rmdir(dir);
    return ok;
}

/* Return zero on success, a compiler error if the program failed to build,
   or -1 on a budget or process failure. */
static int agent_suite(const Edit *e, size_t length, int level, int start, int tests,
                       AgentEvent *events, int checked) {
    if (tests > AGENT_TESTS || start > tests || length > INPUT_SIZE) return -1;
    if (vx_tracing(0) || vx_configure(level, e->budget, 1) || vx_integerChecks(checked)) return -1;
    int bytes = vx_compile((int32_t)length, PROGRAM, e->maximum);
    if (bytes < 0) return -bytes;
    if (!bytes || bytes > OUTPUT_SIZE) return -1;
    if (tests == start) return 0;
    return agent_run(bytes, level, start, tests, events) ? 0 : -1;
}

static int agent_build_error(int code, size_t length) {
    if (code > 0) return agent_reject(code, length);
    return agent_error(1010, "review", "Could not run these checks within the limits. Check cc and the test suite size.");
}

static int agent_failed(AgentEvent event, const char *phase, int index, size_t length) {
    const char *reason = "The generated test stopped.";
    int code = 3000;
    switch (event.code) {
    case 1: code = 3001; reason = "Index outside a buffer."; break;
    case 2: code = 3002; reason = "Invalid integer division."; break;
    case 3: code = 3004; reason = "Execution budget exhausted."; break;
    case 5: code = 3003; reason = "Assertion failed."; break;
    case 6: code = 3005; reason = "Collection limit or invalid position."; break;
    case 7: code = 3006; reason = "Empty random range."; break;
    case 8: code = 3007; reason = "Large integer limit or invalid divisor."; break;
    case 9: code = 3008; reason = "Call depth exceeded."; break;
    case 10: code = 3009; reason = "Integer result out of range."; break;
    }
    int line = event.line;
    if (length && line > 0) {
        int unit = 0;
        for (size_t i = 0; i < length && line > 1; ++i) {
            if (input[i] == 10 || (input[i] == 13 && (i + 1 == length || input[i + 1] != 10))) --line;
            if (unit + 1 < count && i + 1 == units[unit + 1].start) {
                ++unit;
                event.line = line;
            }
        }
        if (!json)
            fprintf(stderr, "%s:%d  ", units[unit].path, event.line);
    }
    char note[200];
    snprintf(note, sizeof note, "Test %d, line %d. %s", index + 1, event.line, reason);
    return agent_error(code, phase, note);
}

static int agent_focus(Edit *e) {
    const char *name = units[count - 1].path;
    int mode = !e->target ? (json ? 4 : 5) : e->module ? 2 : 0;
    for (;;) {
        memcpy(input, e->original, e->size);
        int n = vx_agentPlan((int32_t)e->size, (int32_t)e->primary, e->room, mode, e->maximum);
        if (n < 0) return agent_reject(-n, e->size);
        if (n > INPUT_SIZE) return agent_reject(9003, e->size);
        memcpy(e->result, output, (size_t)n);
        e->result[n] = 0;
        const char *text = (const char *)e->result;
        if (mode >= 4) {
            if (json) {
                fputs("{\"format\":\"veyra.focus.1\",\"ok\":true,\"kind\":\"search\",\"file\":", stdout);
                json_text(stdout, name);
                putchar(',');
                puts(text + 1);
            } else if (n)
                fputs(text, stdout);
            else
                printf("No functions in %s.\n", name);
            return 0;
        }
        int kind = vx_agentInfo(0);
        int total = vx_agentInfo(1), declarations = vx_agentInfo(2), omitted = vx_agentInfo(3);
        int start = vx_agentInfo(4), end = vx_agentInfo(5), hops = vx_agentInfo(8);
        int a = vx_agentInfo(6), b = vx_agentInfo(7), body = vx_agentInfo(9);
        if (body < 0 || body >= n || kind < 0 || kind > 2) return agent_reject(9003, e->size);
        if (kind) {
            AgentEvent event = {0, 0};
            int bytes = n - body;
            memcpy(input, text + body, (size_t)bytes);
            int err = agent_suite(e, (size_t)bytes, 0, 0, kind == 2, &event, 1);
            if (err || event.code) {
                if (mode == 0) {
                    mode = 1;
                    continue;
                }
                if (event.code) return agent_failed(event, "scope", 0, 0);
                return agent_error(1010, "scope", "Could not check the standalone module. Try a short excerpt.");
            }
        }
        if (json) {
            const char *kinds[] = {"contract", "compiled", "tested"};
            fputs("{\"format\":\"veyra.focus.1\",\"ok\":true,\"file\":", stdout);
            json_text(stdout, name);
            fputs(",\"target\":", stdout);
            json_text(stdout, e->target);
            printf(",\"revision\":\"%s\",\"kind\":\"%s\",\"line\":%d,\"endLine\":%d,"
                   "\"declarations\":%d,\"total\":%d,\"omitted\":%d",
                   e->revision, kinds[kind], start, end, declarations, total, omitted);
            if (hops > 0 && b > a + 1 && a >= 0 && (size_t)b <= e->size) {
                printf(",\"hops\":%d,\"witness\":", hops);
                e->original[b - 1] = 0;
                json_text(stdout, (const char *)e->original + a + 1);
            }
            fputs(",\"prompt\":", stdout);
            json_text(stdout, text);
            if (e->module) {
                fputs(",\"module\":", stdout);
                json_text(stdout, text + body);
            }
            puts("}");
        } else if (e->module)
            puts(text + body);
        else
            printf("Base %s\n%s\n", e->revision, text);
        return 0;
    }
}

static int agent_patch(Edit *e) {
    if (strcmp(e->base, e->revision)) return agent_reject(9006, e->size);
    int n = vx_agentPlan((int32_t)e->size, (int32_t)e->primary, e->room, 3, e->maximum);
    if (n < 0) return agent_reject(-n, INPUT_SIZE);
    if (!n || (size_t)n > INPUT_SIZE - e->primary) return agent_reject(9003, e->size);
    e->prepared = (size_t)n;
    memcpy(e->result, output, e->prepared);
    size_t end = e->primary + e->prepared;
    int original = vx_agentInfo(10), added = vx_agentInfo(11), changed = vx_agentInfo(13);
    int total = original + added;
    size_t appended = (size_t)vx_agentInfo(14);
    if (appended < e->primary || appended > end || total > AGENT_TESTS)
        return agent_reject(9003, e->size);
    AgentEvent events[AGENT_TESTS];
    for (int level = 0; level <= 2; level += 2) {
        memcpy(input, e->original, e->primary);
        memcpy(input + e->primary, e->result, e->prepared);
        int code = agent_suite(e, end, level, 0, total, events, 1);
        if (code) return agent_build_error(code, end);
        for (int i = 0; i < total; ++i)
            if (events[i].code)
                return agent_failed(events[i], i < original ? "original tests" : "candidate tests", i, end);
    }
    int distinguished = 0, unresolved = 0;
    if (added) {
        size_t extra = end - appended;
        if (extra > INPUT_SIZE - e->size) return agent_reject(9003, e->size);
        memcpy(input, e->original, e->size);
        memcpy(input + e->size, e->result + appended - e->primary, extra);
        int code = agent_suite(e, e->size + extra, 0, original, total, events, 1);
        if (code) return agent_build_error(code, e->size + extra);
        AgentEvent previous[AGENT_TESTS];
        int compared = 0;
        for (int i = original; i < total; ++i) {
            if (events[i].code == 10 && !compared) {
                /* Only an assertion on the previous wrapping result
                   establishes a difference. A trap by itself cannot. */
                memcpy(input, e->original, e->size);
                memcpy(input + e->size, e->result + appended - e->primary, extra);
                code = agent_suite(e, e->size + extra, 0, original, total, previous, 0);
                if (code) return agent_build_error(code, e->size + extra);
                compared = 1;
            }
            if (events[i].code == 5 || (events[i].code == 10 && previous[i].code == 5))
                ++distinguished;
            else if (events[i].code) ++unresolved;
        }
    }
    if (!agent_same_input(e)) return agent_reject(9006, e->size);
    if (e->destination) {
        int fd = open(e->destination, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW, 0600);
        if (fd < 0)
            return agent_error(1011, "output", "Choose a new file. Existing files are never replaced.");
        int ok = write_all(fd, e->result, e->prepared);
        if (close(fd) || !ok) {
            unlink(e->destination);
            return agent_error(1011, "output", "Could not save the checked copy.");
        }
    }
    const char *note = "No original tests. Check behaviour separately.";
    if (json) {
        fputs("{\"format\":\"veyra.patch.1\",\"ok\":true,\"phase\":\"complete\",\"target\":", stdout);
        json_text(stdout, e->target);
        printf(",\"changed\":%s,\"checks\":{\"original\":%d,\"added\":%d,\"publicInterface\":true,"
               "\"distinguished\":%d", changed ? "true" : "false", original, added, distinguished);
        if (unresolved) printf(",\"unresolved\":%d", unresolved);
        putchar('}');
        if (!original) {
            fputs(",\"notice\":", stdout);
            json_text(stdout, note);
        }
        if (e->destination) {
            fputs(",\"output\":", stdout);
            json_text(stdout, e->destination);
        }
        puts("}");
    } else {
        printf("Checked %s · original tests %d · added %d · failed on the old body %d\n",
               e->target, original, added, distinguished);
        if (unresolved) printf("Could not classify %d test(s) on the old body.\n", unresolved);
        if (!original) puts(note);
        if (e->destination) printf("Wrote %s\n", e->destination);
        else puts("No files changed. Use -o NEW.vey to save a checked copy.");
    }
    return 0;
}

static int agent_cli(int argc, char **argv) {
    Edit *e = calloc(1, sizeof *e);
    if (!e) return 1;
    input = vx_source();
    output = vx_output();
    int result;
    if (!agent_options(argc, argv, e))
        result = agent_error(1001, "input", "Use focus FILE [FUNCTION] or patch FILE FUNCTION --base HASH --replacement FILE.");
    else {
        int ok = agent_input(e);
        if (ok < 0) result = 1; /* The resolver already printed the diagnostic. */
        else if (!ok)
            result = agent_error(1001, "input", "Use distinct regular UTF-8 files within the 2 MiB source limit.");
        else result = e->patch ? agent_patch(e) : agent_focus(e);
    }
    free(e);
    return result;
}
#endif
