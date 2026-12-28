fn main() {
    let (mut x, mut y) = (120_f64, 0_f64);
    let (mut vx, mut vy) = (0.0, 1.6);
    let mut nearest = x;
    let mut path = Vec::with_capacity(481);
    for i in 0..=480 {
        path.push((x, y));
        let r = (x * x + y * y).sqrt();
        nearest = nearest.min(r);
        if i == 125 {
            vy += 0.9;
        }
        let g = 400.0 / (r * r * r);
        vx -= g * x;
        vy -= g * y;
        x += vx;
        y += vy;
    }
    println!("{}", nearest.round());
}
