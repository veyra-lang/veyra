# 120 numerical workloads

The [suite](suite.vey) and [four fixed input sets](fixtures.json) are generated from the [cross-language comparison](https://github.com/veyra-lang/labs/tree/main/bench/atlas). Keep them in sync when updating the corpus. The suite spans statistics, geometry, bit operations, ordering, graphs, images, planning and numerical kernels.

Run `python3 -B tests/host/optimizer.py --native --atlas` after `make verify`. It uses Python and Wasmtime to compile at three levels, run each workload on each input, compare memory and verify the answers against the fixtures. It reports 480 answers on success.

[Published speed measurements](https://veyra-lang.github.io/veyra/benchmarks/) identify their own release, hardware and target. Passing a correctness test is independent of winning a timing comparison.
