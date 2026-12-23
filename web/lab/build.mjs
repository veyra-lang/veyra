import { fileURLToPath } from 'node:url'
import { page, html } from '../site/base.mjs'
import { text, bundle } from '../../tools/build.mjs'
import { displaySource } from '../../tools/style.mjs'
import { samples } from '../site/examples.mjs'
const programs = [
  [
    'hello',
    'First function',
    'Run the sum of squares. Change the default argument, add a test or step through the accumulator.',
  ],
  [
    'properties',
    'Generate test inputs',
    'Press Test for 768 reproducible inputs, including signed limits. Change the clamp upper bound to 256 to see a failing case.',
  ],
  [
    'debug',
    'Debug an out-of-range index',
    'Step through the loop. The ninth write is outside the buffer. Set the argument to 8, then run again.',
  ],
  [
    'island',
    'A voxel island',
    'Build a hill, stamp an ore deposit and count the quads after greedy meshing.',
  ],
  [
    'island-art',
    'The home page',
    'Change the seed and compare the block count. The renderer on the home page reads the land columns.',
  ],
  [
    'mill',
    'Teach the mill',
    'Run 64 lessons with two rotor speeds. The third argument is a new wind speed. The result is revolutions per minute. Change the examples and run again.',
  ],
  [
    'xor',
    'Learn XOR',
    'Train a two-input network. main returns its largest absolute error across the four cases.',
  ],
  [
    'attention',
    'Causal attention',
    'Three tokens and one head. Inspect the result of the third query.',
  ],
  [
    'classifier',
    'Affine classifier',
    'Choose the winning class for three scores using affine, softmax and argmax.',
  ],
  [
    'prediction',
    'Predict client input',
    'Edit the flight equations and check the wire test. The complete interactive example is in the network guide.',
  ],
  [
    'packet',
    'Binary packets',
    'Encode a movement update, reject a truncated frame and read the payload back.',
  ],
  [
    'compute',
    'Parallel kernels',
    'Run the CPU implementation of a GPU-compatible kernel. The playground meters iterations and disables the each SIMD path.',
  ],
  [
    'stars',
    'Position updates',
    '10,003 stars leave three rows after processing groups of four in a release build.',
  ],
  ['masks', 'A million flags', 'Combine packed sets and count matching positions.'],
  ['fibonacci', 'Fibonacci', 'Inspect the simultaneous update of two values.'],
  [
    'route',
    'Grid path',
    'Compute a minimum-cost east and south path using one row of working storage.',
  ],
  ['wave', 'Double precision', 'Run a numerical example using f64 arithmetic.'],
  [
    'collections',
    'Bounded collections',
    'Keep three recent scores, track leaders and build a UTF-8 label. Try a caption capacity of eight to inspect the error.',
  ],
  [
    'text',
    'UTF-8 buffers',
    'Write text to an explicit byte buffer. Compare Unicode character counts with UTF-8 byte lengths.',
  ],
]
export const listings = [
  ...programs.map(([id, name, description]) => {
    const f = id === 'island-art' ? 'web/site/terrain.vey' : 'examples/' + id + '.vey'
    const source = text(f) + (id === 'hello' ? '\ntest "default" { assert main() == 385 }\n' : '')
    return {
      id,
      name,
      description,
      source: displaySource(source, f),
      ...(id === 'mill' ? { args: '4 20 8' } : {}),
      ...(id === 'debug' ? { entry: 'walk', args: '9' } : {}),
    }
  }),
  ...samples.map(({ id, name, description, Veyra }) => ({
    id,
    name,
    description,
    source: displaySource(Veyra, id),
  })),
  ...['simple', 'scan'].map(id => ({
    id: 'ts-' + id,
    language: 'ts',
    name: 'TypeScript · ' + (id === 'scan' ? 'Arrays' : 'Functions'),
    source: text('examples/typescript/' + id + '.ts'),
    description:
      'The precompiled Veyra frontend checks this TypeScript subset and erases types. The browser displays the result without running JavaScript.',
  })),
]
export async function buildLab() {
  const worker = await bundle('web/lab/worker.mjs'),
    js = await bundle('web/lab/app.mjs', {
      __SAMPLES__: JSON.stringify(listings),
      __WORKER__: JSON.stringify(worker),
    })
  const body = `<section class="frame lab"><div class="section-top"><h1>Playground</h1>
    <div class="row"><label for="example">Example</label><select id="example">${listings.map((s, i) => `<option value="${i}">${html(s.name)}</option>`).join('')}</select></div></div>
    <p id="summary"></p>
    <div class="work"><div class="editorbox">
    <div class="toolrow"><button id="execute" class="btn accent">Run</button>
    <button id="check" data-vey>Check</button><button id="test" data-vey>Test</button><button id="format" data-vey>Format</button><button id="back" data-vey disabled>Back</button><button id="step" data-vey>Step</button>
    <button id="restore">Reset</button><button id="cancel" hidden>Stop</button><span id="location"></span></div>
    <div class="pad"><pre id="lines" aria-hidden="true"></pre><pre id="syntax" aria-hidden="true"></pre>
    <textarea id="editor" maxlength="65536" aria-label="Source code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div>
    <div class="toolrow"><label data-vey>Function <input id="entry" type="text" value="main"></label>
    <label data-vey>Arguments <input id="args" type="text" placeholder="Defaults"></label>
    <button id="source">Download source</button><button id="binary" data-vey>Download Wasm</button></div></div>
    <section class="inspector"><div><h2 class="eyebrow" id="outtitle">Inspector</h2><a href="../guide/debugging.html" class="small">Debug guide</a></div>
    <output id="status">Ready</output><dl id="metrics"></dl><pre id="out" tabindex="0"></pre></section></div>
    <div class="lab-help"><p>Use Ctrl or ⌘ + Enter to run. Each step replays a fresh debug instance up to the selected statement. The playground keeps source in this tab and stops jobs after five seconds. Downloaded modules have no execution budget.</p>
    <a class="text-link" href="../guide/index.html">Language reference</a></div></section>`
  page('lab/index.html', {
    title: 'Playground',
    active: 'Playground',
    description:
      'Compile Veyra to WebAssembly, inspect storage or step through a program. No account or build tools needed.',
    body,
    styles: text('web/lab/style.css'),
    js,
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildLab()
