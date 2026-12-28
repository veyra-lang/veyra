fn hit(damage: i32, armour: i32, critical: bool) -> i32 {
    let value = (damage - armour).max(0);
    if critical {
        2 * value
    } else {
        value
    }
}

fn main() {
    println!("{}", hit(14, 7, true));
}
