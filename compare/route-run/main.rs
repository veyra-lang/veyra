use std::collections::VecDeque;

fn main() {
    const WIDTH: usize = 12;
    const CELLS: usize = 96;
    const GOAL: usize = CELLS - 1;
    let mut walls = [false; CELLS];
    let mut distance = [-1i32; CELLS];
    let mut previous = [0usize; CELLS];
    for (cell, wall) in walls.iter_mut().enumerate() {
        let (x, y) = (cell % WIDTH, cell / WIDTH);
        *wall = (x == 3 && y < 6) || (x == 7 && y > 1);
    }

    // Visit every open cell in order of distance from the start.
    let mut queue = VecDeque::from([0usize]);
    distance[0] = 0;
    while let Some(here) = queue.pop_front() {
        let x = here % WIDTH;
        let mut visit = |next: usize| {
            if !walls[next] && distance[next] < 0 {
                distance[next] = distance[here] + 1;
                previous[next] = here;
                queue.push_back(next);
            }
        };
        if x + 1 < WIDTH {
            visit(here + 1);
        }
        if here + WIDTH < CELLS {
            visit(here + WIDTH);
        }
        if x > 0 {
            visit(here - 1);
        }
        if here >= WIDTH {
            visit(here - WIDTH);
        }
    }

    // Follow the first arrival at each cell back to the start.
    let mut path = Vec::new();
    let mut cursor = GOAL;
    while distance[cursor] >= 0 {
        path.push(cursor);
        if cursor == 0 {
            break;
        }
        cursor = previous[cursor];
    }
    path.reverse();
    println!("{}", path.len() as i32 - 1);
}
