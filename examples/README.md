# Programs you can run

Build the command once with `make -j2 verify` from the repository root. Start a program with `./build/veyra run examples/hello.vey`. Run an example's assertions with `./build/veyra test examples/factorial.vey`.

| Example | What to change |
| --- | --- |
| [Deliver a parcel](dispatch/run.vey) | Change the speed or travel time. Check the distance and try a second delivery at the same stop. |
| [First program](hello.vey) | Pass a smaller upper bound to the sum of squares. |
| [Time and angles](turn.vey) | Change the angular speed, then predict the turn after half a second. |
| [Water between ridges](tour/basin.vey) | Edit the list of heights. The second array follows its length. |
| [A bouncing ball](bounce.vey) | Change how much speed a bounce keeps. The step function returns the next ball. |
| [Slimes with moods](slime.vey) | Add a case to the enum. The compiler lists each match that must handle it. |
| [Overflowing price](checked.vey) | Run `spend 55`, then add `--checked`. The first run pays the player. The second one stops at the multiplication. |
| [Large integers](factorial.vey) | Change the decimal digit budget and print the value with `--show product`. |
| [Growing storage](grow.vey) | Reach a capacity limit without losing the previous data. |
| [Replayable randomness](dice.vey) | Draw another card without changing the weather stream. |
| [Training and replay](ten/flight.vey) | Change the wind after training and compare with replay. |
| [Flight game](pilot.vey) | Try the recorded race and change the controller's learning rate. |
| [Neural networks](xor.vey) | Change a hidden layer or the number of training iterations. |
| [Causal attention](attention.vey) | Change the last token and study which earlier outputs can change. |
| [Packed decoder](ledger/transformer.vey) | Use [shape.vey](ledger/shape.vey) before the model. Weights must be supplied by a host. |
| [Compute graph](flow.vey) | Run on one and four CPU threads. Inspect the GPU program with `inspect`. |
| [Million-tick courier](replay/courier.vey) | Use [ReplayMath](../docs/replay.md) with `--with library/replay.vey`. Change one steering command and find the first different tick. |
| [Recorded motion](ten/replay.vey) | Find the missed gate and replay the extra input. |
| [Voxel crater](ten/quarry.vey) | Change the radius and inspect the count of removed cells. |
| [Density field](arch.vey) | Change the brushes that shape the surface. |
| [Binary messages](ten/wire.vey) | Drop a byte and check which message remains visible. |
| [Generated tests](properties.vey) | Change the sample count and seed. |
| [Two live plots](current.vey) | Inspect the path and one coordinate of a moving particle. |

The `ten` directory contains ten lessons and one deliberately wrong edit for the review example. Each lesson includes its own tests. The [test driver](../tests/host/ten.py) verifies the examples from a separate C program.
