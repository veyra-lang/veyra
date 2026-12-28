use std::collections::HashSet;
fn main() {
    let mut stone = HashSet::new();
    for x in 0i32..15 {
        for z in 0i32..11 {
            let hill = 38 - (x - 7).pow(2) - 2 * (z - 5).pow(2);
            if hill > 0 {
                for y in 0..=2 + hill / 7 {
                    stone.insert((x, y, z));
                }
            }
        }
    }
    stone.retain(|&(x, y, _)| !(y < 4 && (5..10).contains(&x) || y == 4 && (6..9).contains(&x)));
    stone.insert((4, 2, 8));

    let mut faces = 0;
    for &(x, y, z) in &stone {
        for p in [
            (x - 1, y, z),
            (x + 1, y, z),
            (x, y - 1, z),
            (x, y + 1, z),
            (x, y, z - 1),
            (x, y, z + 1),
        ] {
            if !stone.contains(&p) {
                faces += 1;
            }
        }
    }
    println!("{faces}");
}
