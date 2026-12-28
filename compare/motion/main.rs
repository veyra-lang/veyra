fn main() {
    let mut x = vec![0.0_f32; 65_536];
    let mut vx = vec![0.0_f32; 65_536];
    for (p, v) in x.iter_mut().zip(vx.iter_mut()) {
        *v = 8.0;
        *p += *v * 0.25;
    }
    println!("{}", x[65_535]);
}
