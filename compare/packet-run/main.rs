fn read_command(b: &[u8]) -> i32 {
    if b.len() != 20 || &b[..4] != b"VY\x01\x2a" {
        return -1;
    }
    if u16::from_le_bytes([b[4], b[5]]) as usize != b.len() {
        return -1;
    }
    let field = |i: usize| i32::from_le_bytes(b[i..i + 4].try_into().unwrap());
    if field(10) != 12 || field(14) != -5 || b[18] != 1 || b[19] != 3 {
        return -1;
    }
    field(6)
}

fn main() {
    let mut b = [0u8; 20];
    b[..4].copy_from_slice(&[b'V', b'Y', 1, 42]);
    b[4..6].copy_from_slice(&20u16.to_le_bytes());
    b[6..10].copy_from_slice(&513i32.to_le_bytes());
    b[10..14].copy_from_slice(&12i32.to_le_bytes());
    b[14..18].copy_from_slice(&(-5i32).to_le_bytes());
    b[18] = 1;
    b[19] = 3;
    println!("{}", read_command(&b));
}
