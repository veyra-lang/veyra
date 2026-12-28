fn main() {
    let mut even = [0_u64; 16];
    let mut blocked = [0_u64; 16];
    for i in 0..1024 {
        let bit = 1u64 << (i % 64);
        if i % 2 == 0 {
            even[i / 64] |= bit;
        }
        if i % 3 == 0 {
            blocked[i / 64] |= bit;
        }
    }
    let n: u32 = even
        .iter()
        .zip(blocked)
        .map(|(&a, b)| (a & !b).count_ones())
        .sum();
    println!("{n}");
}
