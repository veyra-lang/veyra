/* This file is embedded only in standalone programs built with --threads.
   Callers join the same job. A condition variable parks the other threads
   between dispatches. Only checked row kernels can enter this pool. */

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
#define VY_WORKER DWORD WINAPI
#else
#include <pthread.h>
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
#define VY_WORKER void *
#endif

typedef void (*vy_task)(I, I, const F *);
static vy_thread vy_th[VY_LANES - 1];
static int vy_lanes, vy_pending, vy_stopping;
static uint64_t vy_generation;
static vy_task vy_kernel;
static const F *vy_inputs;
static I vy_rows;

static I vy_boundary(int part) {
    return (I)(((uint64_t)part * (uint64_t)vy_rows) / (uint64_t)vy_lanes);
}

static VY_WORKER vy_work(void *data) {
    int index = (int)(uintptr_t)data;
    uint64_t last = 0;
    vy_enter();
    for (;;) {
        while (!vy_stopping && last == vy_generation)
            vy_wait(&vy_ready);
        if (vy_stopping)
            break;
        last = vy_generation;
        vy_leave();
        vy_kernel(vy_boundary(index), vy_boundary(index + 1), vy_inputs);
        vy_enter();
        if (--vy_pending == 0)
            vy_notify(&vy_finished);
    }
    vy_leave();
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
    vy_enter();
    vy_rows = rows;
    vy_kernel = work;
    vy_inputs = args;
    vy_pending = vy_lanes - 1;
    ++vy_generation;
    vy_notify(&vy_ready);
    vy_leave();
    work(0, vy_boundary(1), args);
    vy_enter();
    while (vy_pending)
        vy_wait(&vy_finished);
    vy_inputs = NULL;
    vy_leave();
}
#undef VY_WORKER
