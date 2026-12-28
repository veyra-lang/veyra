fn main() {
    let height = [1, 5, 1, 2, 0, 3, 7, 6, 2, 4, 0, 2, 5, 1, 2, 0];
    let mut level = [0; 16];
    let mut left = 0;
    for (i, &h) in height.iter().enumerate() {
        left = left.max(h);
        level[i] = left;
    }

    // Water drains over the lower of the two enclosing ridges.
    let mut right = 0;
    let mut water = 0;
    for i in (0..height.len()).rev() {
        right = right.max(height[i]);
        level[i] = level[i].min(right);
        water += level[i] - height[i];
    }
    println!("{water}");
}
