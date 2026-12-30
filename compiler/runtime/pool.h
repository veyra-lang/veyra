/* This file is embedded only in standalone programs built with --threads.
   Callers join the same job. A condition variable parks the other threads
   between dispatches that are far apart. After a short gap they first watch
   for the next job, for VY_WATCH microseconds at most, because waking a
   parked thread can take longer than a small kernel. An idle program uses
   no processor time. Only checked row kernels can enter this pool. */

#ifdef _WIN32
#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0600
#endif
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
typedef HANDLE vy_thread;
typedef CONDITION_VARIABLE vy_event;
static SRWLOCK vy_lock = SRWLOCK_INIT;
static vy_event vy_ready = CONDITION_VARIABLE_INIT;
static vy_event vy_finished = CONDITION_VARIABLE_INIT;
static void vy_enter(void) { AcquireSRWLockExclusive(&vy_lock); }
static void vy_leave(void) { ReleaseSRWLockExclusive(&vy_lock); }
static void vy_wait(vy_event *e) {
    if (!SleepConditionVariableSRW(e, &vy_lock, INFINITE, 0))
        abort();
}
static void vy_notify(vy_event *e) { WakeAllConditionVariable(e); }
typedef volatile LONG vy_cell;
static U vy_get(vy_cell *p) {
    LONG n = *p;
    MemoryBarrier();
    return (U)n;
}
static void vy_set(vy_cell *p, U n) { InterlockedExchange(p, (LONG)n); }
static U vy_less(vy_cell *p) { return (U)InterlockedDecrement(p); }
static int vy_take(vy_cell *p, U n) {
    return InterlockedCompareExchange(p, 0, (LONG)n) == (LONG)n;
}
static U vy_clock(void) {
    LARGE_INTEGER n, rate;
    if (!QueryPerformanceCounter(&n) || !QueryPerformanceFrequency(&rate))
        return 0;
    return (U)(uint64_t)((double)n.QuadPart * 1e6 / (double)rate.QuadPart);
}
static long vy_processors(void) {
    SYSTEM_INFO info;
    GetSystemInfo(&info);
    return (long)info.dwNumberOfProcessors;
}
static void vy_relax(void) { YieldProcessor(); }
#define VY_WORKER DWORD WINAPI
#else
#include <pthread.h>
#include <stdatomic.h>
#include <time.h>
#include <unistd.h>
typedef pthread_t vy_thread;
typedef pthread_cond_t vy_event;
static pthread_mutex_t vy_lock = PTHREAD_MUTEX_INITIALIZER;
static vy_event vy_ready = PTHREAD_COND_INITIALIZER;
static vy_event vy_finished = PTHREAD_COND_INITIALIZER;
static void vy_enter(void) {
    if (pthread_mutex_lock(&vy_lock))
        abort();
}
static void vy_leave(void) {
    if (pthread_mutex_unlock(&vy_lock))
        abort();
}
static void vy_wait(vy_event *e) {
    if (pthread_cond_wait(e, &vy_lock))
        abort();
}
static void vy_notify(vy_event *e) {
    if (pthread_cond_broadcast(e))
        abort();
}
typedef _Atomic U vy_cell;
static U vy_get(vy_cell *p) { return atomic_load_explicit(p, memory_order_acquire); }
static void vy_set(vy_cell *p, U n) { atomic_store(p, n); }
static U vy_less(vy_cell *p) { return atomic_fetch_sub(p, 1) - 1; }
static int vy_take(vy_cell *p, U n) { return atomic_compare_exchange_strong(p, &n, 0); }
static U vy_clock(void) {
#ifdef TIME_UTC
    struct timespec t;
    if (timespec_get(&t, TIME_UTC))
        return (U)t.tv_sec * 1000000u + (U)(t.tv_nsec / 1000);
#endif
    return 0;
}
static long vy_processors(void) {
#ifdef _SC_NPROCESSORS_ONLN
    return sysconf(_SC_NPROCESSORS_ONLN);
#else
    return 0;
#endif
}
static void vy_relax(void) {
#if defined(__GNUC__) && (defined(__x86_64__) || defined(__i386__))
    __asm__ __volatile__("pause");
#elif defined(__GNUC__) && defined(__aarch64__)
    __asm__ __volatile__("yield");
#endif
}
#define VY_WORKER void *
#endif

#define VY_WATCH 50u
typedef void (*vy_task)(I, I, const F *);
static vy_thread vy_th[VY_LANES - 1];
static int vy_lanes, vy_stopping, vy_parked, vy_waiting, vy_eager;
static vy_task vy_kernel;
static const F *vy_inputs;
static I vy_rows;

/* Jobs count from 1. A part holds the number of its job until the worker
   that owns it, or the caller when that worker is late, takes the part.
   Nobody reads a job without a part of it, so it cannot change meanwhile. */
static vy_cell vy_job, vy_pending, vy_posted;

/* A late worker means that other programs use the processors. Workers then
   sleep between the next jobs, so that each wakes on a free processor. */
#define VY_CALM 16u
static vy_cell vy_calm;
static struct { vy_cell open; char apart[60]; } vy_part[VY_LANES];

static I vy_boundary(int part) {
    return (I)(((uint64_t)part * (uint64_t)vy_rows) / (uint64_t)vy_lanes);
}

static void vy_run(int part) {
    vy_kernel(vy_boundary(part), vy_boundary(part + 1), vy_inputs);
}

/* Watch a cell until it no longer holds a value, or for a short time. A clock
   that was set back also ends the watch, and the count ends it without one. */
static U vy_watch(vy_cell *p, U old) {
    U start = vy_clock(), now = vy_get(p);
    for (U n = 1; now == old && n < 65536; ++n) {
        if (n % 16 == 0 && vy_clock() - start >= VY_WATCH)
            break;
        vy_relax();
        now = vy_get(p);
    }
    return now;
}

/* The same job again means that the program ends. */
static U vy_next(U last, int watch) {
    U job = watch ? vy_watch(&vy_job, last) : vy_get(&vy_job);
    if (job != last)
        return job;
    vy_enter();
    ++vy_parked;
    while ((job = vy_get(&vy_job)) == last && !vy_stopping)
        vy_wait(&vy_ready);
    --vy_parked;
    vy_leave();
    return job;
}

static VY_WORKER vy_work(void *data) {
    int index = (int)(uintptr_t)data, watch = 0;
    U last = 0;
    for (;;) {
        U idle = vy_clock(), job = vy_next(last, watch);
        if (job == last)
            break;
        last = job;
        /* The next gap is probably as long as this one. */
        watch = vy_eager && !vy_get(&vy_calm) && (I)(vy_get(&vy_posted) - idle) < (I)VY_WATCH;
        if (!vy_take(&vy_part[index].open, job))
            continue;
        vy_run(index);
        if (vy_less(&vy_pending) == 0) {
            vy_enter();
            if (vy_waiting)
                vy_notify(&vy_finished);
            vy_leave();
        }
    }
    return 0;
}

static void vy_shutdown(void) {
    vy_enter();
    vy_stopping = 1;
    vy_notify(&vy_ready);
    vy_leave();
    for (int i = 1; i < vy_lanes; ++i) {
#ifdef _WIN32
        if (WaitForSingleObject(vy_th[i - 1], INFINITE) != WAIT_OBJECT_0)
            abort();
        CloseHandle(vy_th[i - 1]);
#else
        if (pthread_join(vy_th[i - 1], NULL))
            abort();
#endif
    }
}

static void vy_start(void) {
    vy_lanes = 1;
    if (atexit(vy_shutdown))
        return;
    for (int i = 1; i < VY_LANES; ++i) {
#ifdef _WIN32
        vy_th[i - 1] = CreateThread(NULL, 0, vy_work, (void *)(uintptr_t)i, 0, NULL);
        if (!vy_th[i - 1])
            break;
#else
        if (pthread_create(&vy_th[i - 1], NULL, vy_work, (void *)(uintptr_t)i))
            break;
#endif
        ++vy_lanes;
    }
    vy_eager = vy_lanes <= vy_processors();
}

/* The executable owns the caller thread. There is one submission at a time,
   with an implicit barrier before the next stage may touch any column. */
static void vy_submit(I rows, vy_task work, const F *args) {
    if (rows < VY_LANES) {
        work(0, rows, args);
        return;
    }
    if (!vy_lanes)
        vy_start();
    vy_rows = rows;
    vy_kernel = work;
    vy_inputs = args;
    U job = vy_get(&vy_job) + 1, calm = vy_get(&vy_calm);
    job += !job;
    if (calm)
        vy_set(&vy_calm, calm - 1);
    vy_set(&vy_pending, (U)vy_lanes - 1);
    for (int i = 1; i < vy_lanes; ++i)
        vy_set(&vy_part[i].open, job);
    vy_set(&vy_posted, vy_clock());
    vy_enter();
    vy_set(&vy_job, job);
    if (vy_parked)
        vy_notify(&vy_ready);
    vy_leave();
    vy_run(0);
    for (int i = vy_lanes; --i > 0;)
        if (vy_take(&vy_part[i].open, job)) {
            vy_run(i);
            vy_less(&vy_pending);
        }
    U left = vy_get(&vy_pending);
    if (vy_eager)
        while (left) {
            U now = vy_watch(&vy_pending, left);
            if (now == left) {
                vy_set(&vy_calm, VY_CALM);
                break;
            }
            left = now;
        }
    if (left) {
        vy_enter();
        vy_waiting = 1;
        while (vy_get(&vy_pending))
            vy_wait(&vy_finished);
        vy_waiting = 0;
        vy_leave();
    }
    vy_inputs = NULL;
}
#undef VY_WORKER
