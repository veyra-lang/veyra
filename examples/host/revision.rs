//! Build using the commands in docs/embedding.md. This module owns one
//! Veyra context and never exposes a mutable view or a raw call to its users.
use std::ffi::{c_int, c_void};
use std::ptr::NonNull;

unsafe extern "C" {
    fn rev_new() -> *mut c_void;
    fn rev_free(state: *mut c_void);
    fn rev_call_putRevision(state: *mut c_void, high: i32, low: i32) -> c_int;
    fn rev_call_word(state: *mut c_void, first: i32, result: *mut i32) -> c_int;
    fn rev_call_quantize(state: *mut c_void, value: f64, result: *mut i32) -> c_int;
}

struct Revision(NonNull<c_void>);

fn status(code: c_int) -> Result<(), c_int> {
    match code {
        0 => Ok(()),
        other => Err(other),
    }
}

impl Revision {
    fn new() -> Option<Self> {
        // SAFETY: the generated constructor takes no inputs. Check allocation.
        NonNull::new(unsafe { rev_new() }).map(Self)
    }

    fn set(&mut self, value: u64) -> Result<(), c_int> {
        let high = (value >> 32) as i32;
        let low = value as i32;
        // SAFETY: only this thread owns the live context during this call.
        status(unsafe { rev_call_putRevision(self.0.as_ptr(), high, low) })
    }

    fn word(&mut self, first: i32) -> Result<u32, c_int> {
        let mut out = 0;
        // SAFETY: the call checks the index and only writes to out on success.
        status(unsafe { rev_call_word(self.0.as_ptr(), first, &mut out) })?;
        Ok(out as u32)
    }

    fn read(&mut self) -> Result<u64, c_int> {
        let low = self.word(0)? as u64;
        let high = self.word(4)? as u64;
        Ok(high << 32 | low)
    }

    fn quantize(&mut self, value: f64) -> Result<i32, c_int> {
        let mut out = 0;
        // SAFETY: the exclusive context and output live through the call.
        status(unsafe { rev_call_quantize(self.0.as_ptr(), value, &mut out) })?;
        Ok(out)
    }
}

impl Drop for Revision {
    fn drop(&mut self) {
        // SAFETY: this wrapper is the sole owner. No borrowed pointers escape.
        unsafe { rev_free(self.0.as_ptr()) }
    }
}

fn main() {
    // Make the state on its worker. Separate workers use separate states.
    let workers: Vec<_> = (0..4_u64)
        .map(|worker| {
            std::thread::spawn(move || {
                let mut handle = Revision::new().expect("create a revision context");
                for v in [0, 1, 0x8000_0000, 1 << 32, (1 << 53) + 1, 1 << 63, u64::MAX] {
                    let value = v ^ worker;
                    handle.set(value).unwrap();
                    assert_eq!(handle.read(), Ok(value));
                    assert_eq!(handle.word(5), Err(1));
                    assert_eq!(handle.read(), Ok(value));
                }
                for (value, wanted) in [(0.5, 0), (1.5, 2), (2.5, 2), (-1.5, -2), (-2.5, -2)] {
                    assert_eq!(handle.quantize(value), Ok(wanted));
                }
            })
        })
        .collect();
    for worker in workers {
        worker.join().unwrap();
    }
    println!("Verified 28 exact revisions in four independent contexts.");
}
