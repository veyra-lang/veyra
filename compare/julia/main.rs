fn main() {
    let mut image = vec![0_u8; 256 * 144];
    for y in 0..144 {
        for x in 0..256 {
            let mut a = (x as f64 - 128.0) / 80.0;
            let mut b = (y as f64 - 72.0) / 80.0;
            let n = &mut image[y * 256 + x];
            while *n < 64 && a * a + b * b < 4.0 {
                (a, b) = (a * a - b * b - 0.8, 2.0 * a * b + 0.156);
                *n += 1;
            }
        }
    }
    println!("{}", image.iter().filter(|&&n| n == 64).count());
}
