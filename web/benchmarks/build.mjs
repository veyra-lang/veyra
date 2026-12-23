import { buildDOM } from './dom.mjs'
import { fileURLToPath } from 'node:url'
import { page, html, code, repo, file, number, size } from '../site/base.mjs'
import { text, bundle } from '../../tools/build.mjs'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'

export async function buildCharts() {
  await buildDOM()
  const data = JSON.parse(text('results/atlas.json')),
    micro = JSON.parse(text('results/measurements.json'))
  const tasks = JSON.parse(text('bench/atlas/generated/tasks.json'))
  const fixtures = JSON.parse(text('bench/atlas/generated/fixtures.json'))
  if (tasks.length !== 120 || tasks.some((t, i) => t.id !== data.rows[i].id))
    throw Error('Regenerate the measured suite')
  const js = await bundle('web/benchmarks/app.mjs', {
    __REPORT__: JSON.stringify(data),
    __CODE__: JSON.stringify(tasks.map(t => t.code)),
    __CHECKS__: JSON.stringify(fixtures.map(f => f.results)),
  })
  const groups = [...new Set(tasks.map(t => t.group))]
  const flags = micro.results.filter(x =>
    ['Rust', 'Veyra', 'Veyra scalar', 'C++', 'TypeScript', 'NumPy'].includes(x.key),
  )
  file('benchmarks/measurements.json', text('results/measurements.json'))
  file('benchmarks/atlas.json', text('results/atlas.json'))
  const table = `<div class="scrolltable" tabindex="0"><table class="data">
    <thead><tr><th>Implementation</th><th>Task</th><th>Layout</th><th>Median</th><th>P05</th><th>P95</th></tr></thead><tbody>
    ${flags.map(t => `<tr><th scope="row">${t.key}</th><td>${t.task}</td><td>${t.layout}</td>${[t.median, t.p05, t.p95].map(v => '<td>' + v.toFixed(2) + ' µs</td>').join('')}</tr>`).join('')}</tbody></table></div>`
  const when = data.when.slice(0, 10)
  const body = `<section class="frame bench"><div class="section-top"><h1>120 benchmarks</h1>
    <div class="tabs"><button data-mode="web" aria-pressed="true">WebAssembly</button><button data-mode="native" aria-pressed="false">Native</button></div></div>
    <p class="intro">Read right for a Veyra win, left for a loss. A ratio of 2× means the other implementation took twice as long. Open any task for its source, expected outputs and all 21 rounds.</p>
    <div id="unit"></div>
    <nav class="bench-links" aria-label="Benchmark resources"><a href="dom.html">React &amp; DOM</a><a href="#method">Method</a><a href="#layout">Memory layout</a><a href="atlas.json" download>Raw Save JSON</a><a href="../downloads/benchmark-inputs.zip" download>Code and inputs</a><a href="${repo}/tree/main/bench/atlas">Run locally</a></nav>
    <div class="filters">
    <label>Compare with<select id="language"></select></label>
    <label>Workload<select id="group"><option value="">All 12 groups</option>${groups.map(g => `<option>${html(g)}</option>`).join('')}</select></label>
    <label>Sort by<select id="order"><option value="original">Group</option><option value="fastest">Largest gain</option><option value="slowest">Largest loss</option><option value="duration">Longest runtime</option></select></label>
    <select aria-label="Show comparison outcomes" id="filter"><option value="all">All outcomes</option><option value="1">Veyra faster</option><option value="0">Unclear</option><option value="-1">Rust faster</option></select>
    <label>Search<input type="search" id="search" placeholder="Matrix, path, bit…"></label><button id="reset" class="reset">Reset</button></div>
    <div class="stats" aria-live="polite">
      <div><b id="median"></b><small>Median ratio</small></div>
      <div><b id="count-wins"></b><small>Veyra faster</small></div>
      <div><b id="count-ties"></b><small id="unclear"></small></div>
      <div><b id="count-losses"></b><small id="against"></small></div>
    </div>
    <p class="sub" id="compareInfo"></p>
    <div class="axis"><span id="summary"></span><span class="times">Veyra</span><span class="times" id="vs"></span>
      <span class="meter"><span id="lower"></span><span>1×</span><span id="upper"></span></span><span>Ratio</span></div>
    <p hidden id="metric"></p>
    <div id="graph"></div><p id="empty" hidden>No results. Clear the search or choose a different group.</p>
    <article id="method"><h2>How to read the numbers</h2>
      <p>The generator starts from <a href="${repo}/blob/main/bench/atlas/cases.py">120 reference functions in Python</a>. It writes matching scalar algorithms for Veyra, Rust, C++, Go and TypeScript. Generated code is useful for comparisons of compiler output. An expert can often improve an implementation by selecting another algorithm or layout.</p>
      <p>Four seeds reproduce the inputs. The integer arrays contain 4,096 values each. The floating-point inputs divide the same values by 256. The drivers check all four sets before timing seed ${data.timedSeed}. Every timed batch also checks its final result. Floating-point comparisons use a tolerance of 10⁻⁸ times the larger of 1 and the absolute expected value.</p>
      <p>Each implementation warms up and calibrates the number of calls per batch toward ${data.ms} ms. The V8 group and the native C harness each rotate task order and the first implementation of every task across rounds. Python and native Go run separate series. The graph divides the comparison median by the Veyra median and uses a logarithmic axis. The headline takes the median of those ratios across the visible tasks. It gives each task equal weight.</p>
      <p>The Rust interval resamples 21 paired rounds with replacement 800 times. The label is unclear if the interval includes one. This describes within-run uncertainty. It does not account for different machines, operating systems or the 120 simultaneous comparisons.</p>
      <p>For WebAssembly, V8 executes four compiled modules. TypeScript runs as JavaScript in the same process, and CPython runs in a separate process. For native code the C harness calls Veyra, Rust and C++ libraries. Go uses its own harness. Module loading, compilation, rendering and most input construction are outside the timer.</p>
      <p>These are results from one ${html(data.cpu)} on ${html(data.os)} on ${when} UTC. A workload that loses here may still save memory. A win in one loop does not predict end-to-end application speed.</p>
      ${code(
        Object.entries(data.tools)
          .map(([k, v]) => k.padEnd(10) + v)
          .join('\n') +
          '\n\nRust  ' +
          data.rustflags.join(' ') +
          '\nClang ' +
          data.common.join(' ') +
          '\nWasm  Rust +simd128, C++ -msimd128 -O3 -flto',
        'Toolchain',
      )}
    </article>
    <article class="machine" id="layout"><h2>What packing changes</h2>
      <p>This separate test scans 1,048,576 positions. A byte per flag needs 1 MiB per column. A packed mask needs 128 KiB. Compare Rust byte with Rust packed before drawing conclusions about the languages. Rust manual uses explicit SIMD.</p>
      <p>The motion test resets 262,144 bodies before each batch and advances exactly 17 steps, checking the final bytes. The route test finds the cheapest east-or-south path on a 512 × 512 grid. All three are outside the 120-task count. They have ${micro.rounds} rounds each.</p>
      ${table}
      <a href="measurements.json" download>All layouts and Python results</a>
    </article>
    <dialog id="detail" aria-labelledby="task-title">
      <button id="close" aria-label="Close">✕</button><p class="eyebrow sub" id="task-sub"></p><h2 id="task-title"></h2><p id="task-ratio" class="mono"></p>
      <div class="scrolltable" tabindex="0"><table class="data"><thead><tr><th>Language</th><th>Median</th><th>P05</th><th>P95</th><th>Calls per batch</th></tr></thead><tbody id="timings"></tbody></table></div>
      <details><summary>Inputs and expected answers</summary><pre id="fix"></pre></details>
      <details><summary>Raw timings in nanoseconds per call</summary><pre id="trials"></pre></details>
      <div class="grid2"><div class="snippet"><div class="snippet-top">Veyra <button data-copy>Copy</button></div><pre tabindex="0"><code id="first-src"></code></pre></div>
      <div class="snippet"><div class="snippet-top"><select aria-label="Language listing" id="second-lang"></select><button data-copy>Copy</button></div><pre tabindex="0"><code id="other-src"></code></pre></div></div>
      <div class="bottom"><a href="#" id="permalink">Link to this task</a><a href="${repo}/blob/main/bench/atlas/build.mjs">Build flags</a></div>
    </dialog>
  </section>`
  page('benchmarks/index.html', {
    title: 'Benchmarks',
    active: 'Benchmarks',
    description:
      'Raw results and source for 120 algorithms on WebAssembly and native code, with Rust, C++, Go, TypeScript and Python comparisons.',
    body,
    styles: text('web/benchmarks/style.css'),
    js,
  })
  mkdirSync('docs/downloads', { recursive: true })
  execFileSync(process.env.PYTHON || 'python3', [
    'tools/archive.py',
    'docs/downloads/benchmark-inputs.zip',
    'bench/atlas',
    'results/atlas.json',
    'src',
    'package.json',
    'LICENSE',
  ])
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildCharts()
