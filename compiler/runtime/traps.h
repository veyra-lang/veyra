/* Only embedded in checked executables. A site carries a file index, never
   a pointer into the source arena. Operands are already evaluated locals. */
typedef struct { int file, line, column; } VyLoc;
typedef struct { VyLoc location; const char *name; } VyCaller;
typedef struct { int code; VyLoc at; const char *name; double a, b; int limit; } VyFault;
static _Thread_local VyCaller vy_caller;
static _Thread_local VyFault vy_fault;
static _Thread_local char vy_wide_args[2][24];
static _Thread_local VyLoc vy_origin;
static _Thread_local int vy_site;
static VyLoc vy_loc(int file, int line, int col) {
    return (VyLoc){file, line, col};
}
static int vy_number(int code) {
    static const int numbers[] = {0,3001,3002,3004,0,3003,3005,3006,3007,3008,3009};
    return code >= 1 && code <= 10 ? numbers[code] : 0;
}
static const char *vy_reason(int code) {
    switch (code) {
    case 1: return "index out of bounds";
    case 2: return "invalid integer division";
    case 3: return "work budget exhausted";
    case 5: return "assertion failed";
    case 6: return "invalid collection access or insufficient capacity";
    case 7: return "empty random range, expected lo < hi";
    case 8: return "too many digits or zero divisor";
    case 9: return "recursive call limit reached";
    case 10: return "integer result out of range";
    default: return "execution stopped";
    }
}
static void vy_report(FILE *out) {
    VyFault f = vy_fault;
    fprintf(out, "V%d at %s:%d:%d: ", vy_number(f.code), vy_files[f.at.file], f.at.line, f.at.column);
    if (f.code == 1 && f.name) {
        if (f.limit == -2)
            fprintf(out, "invalid enum tag %.0f for %s (%.0f cases)", f.a, f.name, f.b);
        else if (f.limit >= 0)
            fprintf(out, "range %.0f..%.0f is outside %s (length %d)", f.a, f.b, f.name, f.limit);
        else
            fprintf(out, "index %.0f is outside %s (length %.0f)", f.a, f.name, f.b);
    } else {
        fputs(vy_reason(f.code), out);
        if (f.name && f.limit > 2) {
            fprintf(out, " (%s %s", f.name, vy_wide_args[0]);
            if (f.limit == 4) fprintf(out, ", %s", vy_wide_args[1]);
            fputc(')', out);
        } else if (f.name) {
            fprintf(out, " (%s %.17g", f.name, f.a);
            if (f.limit == 2) fprintf(out, ", %.17g", f.b);
            fputc(')', out);
        }
    }
    if (vy_caller.name)
        fprintf(out, "\n  called from %s at %s:%d:%d", vy_caller.name, vy_files[vy_caller.location.file],
                vy_caller.location.line, vy_caller.location.column);
}
#ifdef VY_TEST
static void vy_reset_fault(void) {
    vy_site = 0;
    vy_fault = (VyFault){0};
    vy_caller = (VyCaller){0};
}
static void vy_json_fault(int file, int line) {
    VyFault f = vy_fault;
    VyLoc at = f.at.line ? f.at : vy_loc(file, line, 0);
    printf(",\"file\":%s,\"line\":%d", vy_json_files[at.file], at.line);
    if (!f.code) return;
    printf(",\"column\":%d,\"sourceCode\":\"V%d\",\"reason\":\"%s\"",
           at.column, vy_number(f.code), f.code == 1 && f.limit == -2 ? "invalid enum tag" : vy_reason(f.code));
    if (f.code == 1 && f.name) {
        /* Names are source identifiers. Paths go through the JSON encoder. */
        printf(",\"buffer\":\"%s\"", f.name);
        if (f.limit == -2)
            printf(",\"tag\":%.0f,\"caseCount\":%.0f", f.a, f.b);
        else if (f.limit >= 0)
            printf(",\"start\":%.0f,\"end\":%.0f,\"length\":%d", f.a, f.b, f.limit);
        else
            printf(",\"index\":%.0f,\"length\":%.0f", f.a, f.b);
    } else if (f.name) {
        printf(",\"operation\":\"%s\",\"operands\":[", f.name);
        if (f.limit > 2) {
            printf("\"%s\"", vy_wide_args[0]);
            if (f.limit == 4) printf(",\"%s\"", vy_wide_args[1]);
        } else {
            if (isfinite(f.a)) printf("%.17g", f.a); else fputs("null", stdout);
            if (f.limit == 2) printf(",%.17g", f.b);
        }
        putchar(']');
    }
}
#endif
static _Noreturn void vy_fail(int code, VyLoc at, const char *name, D a, D b, int limit) {
    if (code == 5 && vy_site) { code = vy_site; at = vy_origin; }
    vy_fault = (VyFault){code,at,name,a,b,limit};
#ifdef VY_TEST
    vt_code = code;
    longjmp(vt_env, 1);
#else
    vy_report(stderr);
    fputc('\n', stderr);
    exit(1);
#endif
}
static _Noreturn void vy_fail_words(int code, VyLoc at, const char *name,
                                     int sign, uint64_t a, uint64_t b, int count) {
    for (int i=0; i<count; ++i) {
        uint64_t x = i ? b : a;
        if (sign) snprintf(vy_wide_args[i], 24, "%lld", (long long)(int64_t)x);
        else snprintf(vy_wide_args[i], 24, "%llu", (unsigned long long)x);
    }
    vy_fail(code, at, name, 0, 0, count + 2);
}
static _Noreturn void stop(int n) { vy_fail(n, vy_caller.location, NULL, 0, 0, 0); }
static I vy_index(I i, U n, VyLoc at, const char *name) {
    if ((U)i >= n) vy_fail(1, at, name, i, n, -1);
    return i;
}
static void vy_tag(I i, U n, VyLoc at, const char *name) {
    if ((U)i >= n) vy_fail(1, at, name, i, n, -2);
}
static I vy_div(I a, I b, VyLoc at, int rem) {
    if (!b || (!rem && a == INT32_MIN && b == -1))
        vy_fail(2, at, rem ? "remainder" : "divide", a, b, 2);
    if (rem) return b == -1 ? 0 : a % b;
    return a / b;
}

#define VY_BINARY(name, desc, op) static I name(I a, I b, VyLoc at) { \
    int64_t x = (int64_t)a op b; \
    if (x < INT32_MIN || x > INT32_MAX) vy_fail(10, at, desc, a, b, 2); \
    return (I)x; }
VY_BINARY(addI, "add", +)
VY_BINARY(subI, "subtract", -)
VY_BINARY(mulI, "multiply", *)
static I negI(I a, VyLoc at) {
    if (a == INT32_MIN) vy_fail(10, at, "negate", a, 0, 1);
    return -a;
}
static I absI(I a, VyLoc at) {
    if (a == INT32_MIN) vy_fail(10, at, "abs", a, 0, 1);
    return a < 0 ? -a : a;
}
static I cutI(D a, VyLoc at) {
    if (!(a > -2147483649. && a < 2147483648.)) vy_fail(10, at, "int", a, 0, 1);
    return (I)a;
}
static I byteI(I a, VyLoc at) {
    if ((U)a > 255) vy_fail(10, at, "byte", a, 0, 1);
    return a;
}
