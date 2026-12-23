#![no_std]
// Standalone Rust/WebAssembly comparison. All buffers are owned by this single-threaded module.
use core::{arch::wasm32::*, ptr::addr_of_mut};
#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    unreachable()
}

const N: usize = 1 << 20;
const BODIES: usize = 1 << 18;
const W: usize = 512;

#[repr(align(16))]
struct Aligned<T>(T);
static mut FLAGS: Aligned<[[u8; N]; 5]> = Aligned([[0; N]; 5]);
static mut BITS: Aligned<[[u64; N / 64]; 5]> = Aligned([[0; N / 64]; 5]);
static mut BODY: Aligned<[[f32; BODIES]; 4]> = Aligned([[0.0; BODIES]; 4]);
static mut COST: [[i32; W]; W] = [[0; W]; W];
static mut ROW: [i32; W] = [0; W];

#[no_mangle]
pub unsafe extern "C" fn ptr(which: i32) -> *mut u8 {
    match which {
        0 => addr_of_mut!(FLAGS.0).cast(),
        1 => addr_of_mut!(BITS.0).cast(),
        2 => addr_of_mut!(BODY.0).cast(),
        3 => addr_of_mut!(COST).cast(),
        _ => addr_of_mut!(ROW).cast(),
    }
}

#[no_mangle]
pub unsafe extern "C" fn scan() {
    let [a, b, c, d, out] = &mut *addr_of_mut!(FLAGS.0);
    // Each input byte is either 0 or 1. LLVM can vectorize this loop.
    for i in 0..N {
        out[i] = a[i] & (b[i] | c[i]) & !d[i];
    }
}

#[no_mangle]
pub unsafe extern "C" fn packed() {
    let [a, b, c, d, out] = &mut *addr_of_mut!(BITS.0);
    for i in 0..N / 64 {
        out[i] = a[i] & (b[i] | c[i]) & !d[i];
    }
}

#[no_mangle]
pub unsafe extern "C" fn manual() {
    let [a, b, c, d, out] = &mut *addr_of_mut!(BITS.0);
    for i in (0..N / 64).step_by(2) {
        let read = |s: &[u64; N / 64]| v128_load(s.as_ptr().add(i).cast());
        let included = v128_and(read(a), v128_or(read(b), read(c)));
        v128_store(
            out.as_mut_ptr().add(i).cast(),
            v128_andnot(included, read(d)),
        );
    }
}

#[no_mangle]
pub unsafe extern "C" fn move_bodies(cx: f32, cy: f32, dt: f32, spring: f32) {
    let [x, y, vx, vy] = &mut *addr_of_mut!(BODY.0);
    for i in 0..BODIES {
        vx[i] += (cx - x[i]) * spring;
        vy[i] += (cy - y[i]) * spring;
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
    }
}

#[no_mangle]
pub unsafe extern "C" fn route() -> i32 {
    let row = &mut *addr_of_mut!(ROW);
    let cost = &*core::ptr::addr_of!(COST);
    row[0] = cost[0][0];
    for x in 1..W {
        row[x] = row[x - 1] + cost[0][x];
    }
    for line in &cost[1..] {
        row[0] += line[0];
        for x in 1..W {
            row[x] = row[x].min(row[x - 1]) + line[x];
        }
    }
    row[W - 1]
}
