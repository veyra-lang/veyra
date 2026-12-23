export const samples = [
  {
    id: 'motion',
    name: 'Move particles',
    description:
      'Give 65,536 particles the same velocity. Advance one frame and read the last position.',
    result: 2,
    Veyra: `field stars[65_536] { x: real, vx: real }

pub fn main() -> real {
    each p in stars {
        p.vx = 8.0
        p.x += p.vx * 0.25
    }
    return stars[65_535].x
}`,
    Rust: `fn main() {
    let mut x = vec![0.0_f32; 65_536];
    let mut vx = vec![0.0_f32; 65_536];
    for (p, v) in x.iter_mut().zip(vx.iter_mut()) {
        *v = 8.0;
        *p += *v * 0.25;
    }
    println!("{}", x[65_535]);
}`,
    TypeScript: `const x = new Float32Array(65_536)
const vx = new Float32Array(65_536)

for (let i = 0; i < x.length; i++) {
    vx[i] = 8
    x[i] += vx[i] * 0.25
}
console.log(x[65_535])`,
    'C++': `#include <iostream>
#include <vector>
int main() {
    std::vector<float> x(65536), vx(65536);
    for (int i = 0; i < 65536; ++i) {
        vx[i] = 8.0f;
        x[i] += vx[i] * 0.25f;
    }
    std::cout << x.back();
}`,
    Go: `package main
import "fmt"
func main() {
    x, vx := make([]float32, 65536), make([]float32, 65536)
    for i := range x {
        vx[i] = 8
        x[i] += vx[i] * 0.25
    }
    fmt.Println(x[65535])
}`,
    Python: `from array import array

x = array('f', [0]) * 65_536
vx = array('f', [0]) * 65_536

for i in range(len(x)):
    vx[i] = 8
    x[i] += vx[i] * 0.25

print(x[-1])`,
  },
  {
    id: 'flags',
    name: 'Filter a set',
    description: 'Count positions that are even and not multiples of three, from 0 through 1023.',
    result: 341,
    Veyra: `mask even[1024]
mask blocked[1024]
mask allowed[1024]

pub fn main() -> int {
    for i in 0..1024 {
        even[i] = i % 2 == 0
        blocked[i] = i % 3 == 0
    }
    allowed = even & !blocked
    return count(allowed)
}`,
    Rust: `fn main() {
    let mut even = [0_u64; 16];
    let mut blocked = [0_u64; 16];
    for i in 0..1024 {
        let bit = 1u64 << (i % 64);
        if i % 2 == 0 { even[i/64] |= bit; }
        if i % 3 == 0 { blocked[i/64] |= bit; }
    }
    let n: u32 = even.iter().zip(blocked)
        .map(|(&a, b)| (a & !b).count_ones()).sum();
    println!("{n}");
}`,
    TypeScript: `const even = new Set<number>()
const blocked = new Set<number>()
for (let i = 0; i < 1024; i++) {
    if (i % 2 === 0) even.add(i)
    if (i % 3 === 0) blocked.add(i)
}
console.log(even.difference(blocked).size)`,
    'C++': `#include <bitset>
#include <iostream>

int main() {
    std::bitset<1024> even, blocked;
    for (int i = 0; i < 1024; ++i) {
        even[i] = i % 2 == 0;
        blocked[i] = i % 3 == 0;
    }
    std::cout << (even & ~blocked).count();
}`,
    Go: `package main
import "fmt"
import "math/big"
func main() {
    var even, blocked big.Int
    for i := 0; i < 1024; i++ {
        if i%2 == 0 { even.SetBit(&even, i, 1) }
        if i%3 == 0 { blocked.SetBit(&blocked, i, 1) }
    }
    bits := even.AndNot(&even, &blocked).Text(2)
    n := 0
    for _, b := range bits { if b == '1' { n++ } }
    fmt.Println(n)
}`,
    Python: `even = set(range(0, 1024, 2))
blocked = set(range(0, 1024, 3))

print(len(even - blocked))`,
  },
  {
    id: 'score',
    name: 'Score a hit',
    description:
      'Subtract 7 points of armour from 14 damage. Double the remainder for a critical hit.',
    result: 14,
    Veyra: `fn hit(damage: int, armour: int = 0,
       critical: bool = false) -> int {
    let netHit = damage - armour |> max(0)
    return critical ? 2 * netHit : netHit
}

pub fn main() -> int =
    hit(14, critical: true, armour: 7)`,
    Rust: `fn hit(damage: i32, armour: i32, critical: bool) -> i32 {
    let value = (damage - armour).max(0);
    if critical { 2 * value } else { value }
}

fn main() {
    println!("{}", hit(14, 7, true));
}`,
    TypeScript: `function hit(damage: number, armour = 0,
             critical = false) {
    const value = Math.max(0, damage - armour)
    return critical ? 2 * value : value
}
console.log(hit(14, 7, true))`,
    'C++': `#include <iostream>
#include <algorithm>
int hit(int damage, int armour = 0,
        bool critical = false) {
    int value = std::max(0, damage - armour);
    return critical ? 2 * value : value;
}
int main() { std::cout << hit(14, 7, true); }`,
    Go: `package main
import "fmt"
func hit(damage, armour int, critical bool) int {
    value := max(0, damage-armour)
    if critical { return 2*value }
    return value
}
func main() { fmt.Println(hit(14, 7, true)) }`,
    Python: `def hit(damage, armour=0, critical=False):
    value = max(0, damage - armour)
    return 2 * value if critical else value

print(hit(14, critical=True, armour=7))`,
  },
]
export const languages = ['Rust', 'TypeScript', 'C++', 'Go', 'Python']
