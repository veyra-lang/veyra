//! Two independently owned counters. Each Veyra source exports the same
//! function name. Check all signatures against the two generated headers.
use std::ffi::{c_int, c_void};
use std::ptr::NonNull;

unsafe extern "C" {
    fn gain_new() -> *mut c_void;
    fn gain_call_step(s: *mut c_void, x: i32, out: *mut i32) -> c_int;
    fn gain_free(s: *mut c_void);

    fn spend_new() -> *mut c_void;
    fn spend_call_step(s: *mut c_void, x: i32, out: *mut i32) -> c_int;
    fn spend_free(s: *mut c_void);
}

struct Pair {
    gain: NonNull<c_void>,
    spend: NonNull<c_void>,
}

fn checked(status: c_int, output: i32) -> Result<i32, c_int> {
    if status == 0 { Ok(output) } else { Err(status) }
}

impl Pair {
    fn new() -> Option<Self> {
        // SAFETY: Each constructor needs no arguments and returns a fresh
        // state or null. A failed second allocation releases the first.
        unsafe {
            let gain = NonNull::new(gain_new())?;
            if let Some(spend) = NonNull::new(spend_new()) {
                return Some(Self { gain, spend });
            }
            gain_free(gain.as_ptr());
            None
        }
    }

    fn gain(&mut self, n: i32) -> Result<i32, c_int> {
        let mut out = 0;
        // SAFETY: This state was allocated by gain_new and is exclusively held.
        let status = unsafe { gain_call_step(self.gain.as_ptr(), n, &mut out) };
        checked(status, out)
    }

    fn spend(&mut self, n: i32) -> Result<i32, c_int> {
        let mut out = 0;
        // SAFETY: The second implementation receives its own state and output.
        let status = unsafe { spend_call_step(self.spend.as_ptr(), n, &mut out) };
        checked(status, out)
    }
}

impl Drop for Pair {
    fn drop(&mut self) {
        // SAFETY: The pair owns both states and never lends their pointers out.
        unsafe {
            gain_free(self.gain.as_ptr());
            spend_free(self.spend.as_ptr());
        }
    }
}

fn main() {
    let mut first = Pair::new().expect("Cannot allocate the first pair");
    let mut other = Pair::new().expect("Cannot allocate the second pair");
    assert_eq!(first.gain(5), Ok(8));
    let balance = first.spend(7).unwrap();
    let points = first.gain(1).unwrap();
    assert_eq!((points, balance), (9, 13));
    assert_eq!(other.gain(0), Ok(3));
    assert_eq!(other.spend(0), Ok(20));
    println!("{points} {balance}");
}
