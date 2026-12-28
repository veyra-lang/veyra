fn predict(w: &[f32; 12], b: &[f32; 5], x: f32, y: f32) -> ([f32; 4], f32) {
    let mut h = [0.0; 4];
    let mut z = b[4];
    for j in 0..4 {
        h[j] = (w[2 * j] * x + w[2 * j + 1] * y + b[j]).tanh();
        z += w[8 + j] * h[j];
    }
    (h, 1.0 / (1.0 + (-z).exp()))
}

fn main() {
    let mut w = std::array::from_fn(|i| (((i * 7 + 3) % 17) as f32 - 8.0) / 8.0);
    let mut b = [0.0; 5];
    let mut odds = [[0.0; 4]; 101];
    for epoch in 0..=800 {
        if epoch % 8 == 0 {
            for i in 0..4 {
                odds[epoch / 8][i] = predict(&w, &b, (i & 1) as f32, (i >> 1) as f32).1;
            }
        }
        if epoch == 800 {
            break;
        }
        for i in 0..4 {
            let (x, y) = ((i & 1) as f32, (i >> 1) as f32);
            let (h, p) = predict(&w, &b, x, y);
            let target = ((i & 1) ^ (i >> 1)) as f32;
            let d = 0.25 * 2.0 * (p - target) * p * (1.0 - p);
            for j in 0..4 {
                let delta = d * w[8 + j] * (1.0 - h[j] * h[j]);
                w[2 * j] -= delta * x;
                w[2 * j + 1] -= delta * y;
                b[j] -= delta;
                w[8 + j] -= d * h[j];
            }
            b[4] -= d;
        }
    }
    let correct = (0..4)
        .filter(|&i| (odds[100][i] >= 0.5) == (i == 1 || i == 2))
        .count();
    println!("{correct}");
}
