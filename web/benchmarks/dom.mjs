import { page, html, repo, number, file, code } from '../site/base.mjs'
import { text } from '../../tools/build.mjs'
import { domBundle } from '../../bench/dom/bundle.mjs'

const median = values => {
  const v = values.slice().sort((a, b) => a - b)
  return (v[v.length >> 1] + v[(v.length - 1) >> 1]) / 2
}
const labels = {
  Previous: 'JSX 0.1.1',
  Veyra: 'Veyra JSX',
  Rows: 'Veyra Rows',
  React: 'React DOM',
  ClassicTS: 'TS · insertBefore',
  TypeScript: 'TypeScript',
}
const groups = {
  current: ['Veyra', 'Rows', 'React', 'TypeScript'],
  release: ['Previous', 'Veyra'],
  host: ['Rows', 'ClassicTS', 'TypeScript'],
}
const caps = s => s[0].toUpperCase() + s.slice(1)
const display = n => (n === 0 ? 'Too short' : n.toFixed(n < 1 ? 3 : 2) + ' ms')
const compare = (a, b) =>
  !b || !a ? '' : (a <= b ? '−' : '+') + Math.abs(100 * (a / b - 1)).toFixed(0) + '%'
const cell = (name, body, tag = 'td') =>
  `<${tag} class="${tag === 'td' ? 'domstat ' : ''}impl ${name}"${tag === 'th' ? ' scope="col"' : ''}>${body}</${tag}>`

// Compare paired batches and use a descriptive threshold. A lower median on
// its own can be a fraction of a timer tick or depend on one noisy round.
function pairCounts(results, metric, a, b) {
  const pair = results.map(({ name, versions }) => {
    const x = versions[a][metric],
      y = versions[b][metric]
    const left = median(x),
      right = median(y)
    const wins = x.filter((v, i) => v < y[i]).length,
      losses = x.filter((v, i) => v > y[i]).length
    const limit = 0.75 * x.length
    const status =
      !left || !right
        ? 'short'
        : wins >= limit && left <= 0.95 * right
          ? 'lower'
          : losses >= limit && right <= 0.95 * left
            ? 'higher'
            : 'close'
    return { name, status, wins, losses, ties: x.length - wins - losses }
  })
  const count = key => pair.filter(t => t.status === key).length
  const heading = labels[a] + ' vs ' + labels[b]
  const summary = `<div><b>${heading}</b><span>${count('lower')} lower · ${count('close')} close · ${count('higher')} higher${count('short') ? ' · ' + count('short') + ' too short' : ''}</span></div>`
  const detail = `<table><caption>${heading}</caption>
    <thead><tr><th scope="col">Operation</th><th scope="col">Lower</th><th scope="col">Equal</th><th scope="col">Higher</th></tr></thead>
    <tbody>${pair.map(row => `<tr><th scope="row">${row.name}</th><td>${row.wins}</td><td>${row.ties}</td><td>${row.losses}</td></tr>`).join('')}</tbody></table>`
  return { summary, detail }
}
function comparisons(results, metric) {
  if (metric === 'moves')
    return {
      summary:
        'The observer counts existing elements added again to the list. Inserting a new record does not count as a move.',
      detail: '',
    }
  const views = {
    current: [
      pairCounts(results, metric, 'Veyra', 'React'),
      pairCounts(results, metric, 'Rows', 'TypeScript'),
    ],
    release: [pairCounts(results, metric, 'Veyra', 'Previous')],
    host: [
      pairCounts(results, metric, 'TypeScript', 'ClassicTS'),
      pairCounts(results, metric, 'Rows', 'TypeScript'),
    ],
  }
  const part = key =>
    Object.entries(views)
      .map(([view, pairs]) => `<div class="${view}-only">${pairs.map(p => p[key]).join('')}</div>`)
      .join('')
  return {
    summary: part('summary'),
    detail: `<details class="rounds"><summary>Inspect the ${results[0].versions.Veyra.ms.length} paired rounds</summary>
    <p>Each cell below counts rounds. Lower means the first implementation took less time than the second. The summary above requires a gap of at least 5% of the larger median and the same direction in at least three quarters of the rounds. Other pairs count as close. A zero median on either side puts the pair below timer resolution. This rule describes these samples only.</p>
    ${part('detail')}</details>`,
  }
}

function table({ n, batch, results, nextFrame, atomic }, metric) {
  const values = results.map(row => ({
    name: row.name,
    points: Object.fromEntries(
      Object.entries(row.versions).map(([key, s]) => [
        key,
        metric === 'moves' ? s.moves : median(s[metric]),
      ]),
    ),
  }))
  const keys = Object.keys(labels)
  const frame = Object.entries(nextFrame)
  const story = comparisons(results, metric)
  const note =
    metric === 'moves'
      ? ''
      : `Median time per list in batches of ${batch}. Lower and higher require a 5% gap and agreement in 75% of rounds. `
  return `<div class="dom-story">${story.summary}</div>
    <div class="sub host-only">${atomic ? 'The right column uses moveBefore when available. The middle column always uses insertBefore.' : 'This browser only offers insertBefore. Both TypeScript columns use the same code. A gap between them gives a sense of measurement noise.'}</div>
    <p class="sub explain">${note}Shorter bars mean ${metric === 'moves' ? 'fewer moves' : 'less time'}. Each operation has its own scale.</p>
    <table class="dom-grid"><thead><tr class="domrow head"><th scope="col">Operation</th>${keys.map(k => cell(k, labels[k], 'th')).join('')}</tr></thead>
    <tbody>${values
      .map(
        (
          { name, points },
          index,
        ) => `<tr class="domrow"><th scope="row"><button title="Run this test in your browser" data-try="${index}" aria-label="${html(name)} — run locally">${html(name)}</button></th>
      ${keys
        .map(k => {
          const v = points[k]
          const width = Object.entries(groups)
            .map(
              ([name, group]) =>
                '--' +
                name +
                ':' +
                ((v / Math.max(1e-8, ...group.map(x => points[x]))) * 100).toFixed(3) +
                '%',
            )
            .join(';')
          const previous =
            metric !== 'moves' && k === 'Veyra' && v && points.Previous && v !== points.Previous
              ? `<small class="release-only">${compare(v, points.Previous)}</small>`
              : ''
          return cell(
            k,
            `<span class="visually">${labels[k]} </span><span>${metric === 'moves' ? number(v) : display(v)}</span>${previous}<i style="${width}" aria-hidden="true"></i>`,
          )
        })
        .join('')}</tr>`,
      )
      .join('')}</tbody></table>
    ${story.detail}
    ${
      frame.length
        ? `<details class="framewait"><summary>When did the browser call back?</summary>
      <p>For a separate last-to-first rotation of ${number(n)} rows, the median wait until the next animation frame callback was ${frame.map(([k, items]) => display(median(items.map(x => x[1]))) + ' for ' + labels[k]).join(', ')}. This includes scheduling. A callback timestamp does not tell us when pixels reached the display.</p></details>`
        : ''
    }`
}
export async function buildDOM() {
  const raw = 'dom-0.1.2.json'
  const data = JSON.parse(text('results/' + raw))
  const names = data.engines[0].tests[0].results.map(row => row.name)
  file('benchmarks/dom.json', text('results/dom.json'))
  file('benchmarks/' + raw, text('results/' + raw))
  file('benchmarks/dom-runner.js', await domBundle())
  const sections = []
  const metrics = [
    ['ms', 'Commit and layout'],
    ['commit', 'Commit only'],
    ['moves', 'DOM moves'],
  ]
  for (const [i, engine] of data.engines.entries()) {
    for (const test of engine.tests) {
      for (const [id, title] of metrics) {
        const open = i === 0 && test.n === 1200 && id === 'ms'
        sections.push(`<section class="domtable" data-key="${engine.name}-${test.n}-${id}" ${open ? '' : 'hidden'}>
          <h2>${caps(engine.name)} · ${number(test.n)} rows · ${title}</h2>
          ${table(test, id)}
        </section>`)
      }
    }
  }
  const opts = (s, arr, id = '') =>
    `<label>${s}<select ${id ? 'id="' + id + '"' : ''}>${arr.map(([k, t]) => `<option value="${k}">${html(t)}</option>`).join('')}</select></label>`
  const sizes = [
    [1200, '1,200'],
    [120, '120'],
  ]
  const body = `<section class="frame bench dom-bench">
    <a class="text-link" href="index.html">120 algorithm benchmarks</a>
    <h1>Updating a list</h1>
    <p class="intro">Move the last of 1,200 items to the front. React moves 1,199 elements. Veyra and direct TypeScript move one. What happens when you edit a label instead?</p>
    <nav class="bench-links" aria-label="DOM benchmark resources"><a href="#on-device">Run in this browser</a><a href="../workshop/renderer.html">Try the renderer</a><a href="#method">Method</a><a href="${raw}" download>Raw samples (.json)</a><a href="${repo}/tree/main/bench/dom">Source</a></nav>
    <div class="filters" id="dom-controls">
    ${opts(
      'Engine',
      data.engines.map(e => [e.name, caps(e.name)]),
    )}
    ${opts('Rows', sizes)}
    ${opts('Measure', metrics)}
    ${opts('Compare', [
      ['current', 'Current renderers'],
      ['release', 'Before and after'],
      ['host', 'Direct DOM methods'],
    ])}
    </div>
    <div id="dom-results" data-view="current" aria-live="polite">${sections.join('')}</div>
    <section id="on-device">
      <h2 tabindex="-1" id="live-heading">Run in this browser</h2>
      <p>Choose an update. This short run mounts real lists outside the visible page. Keep the tab active. Your results stay on this device.</p>
      <div class="filters">
        ${opts(
          'Operation',
          names.map((name, i) => [i, name]),
          'live-task',
        )}
        ${opts('Rows', sizes, 'live-size')}
        <button type="button" class="btn" id="local-run">Run test</button>
        <button type="button" class="text-link" id="local-stop" hidden>Cancel</button>
        <button type="button" class="text-link" id="local-save" hidden>Save samples</button>
      </div>
      <p role="status" id="local-status">Four warm-ups and six rounds. This may take a few seconds.</p>
      <div id="local-output"></div>
    </section>
    <article id="method">
    <h2>What each version does</h2>
    <p><b>Veyra JSX ${data.veyra}</b> accepts elements and function components. The JavaScript host handles creation, events and hooks. A Veyra module in WebAssembly matches integer keys and finds a longest increasing subsequence. Nodes in that sequence stay in place. The archive comparison uses <a href="../downloads/veyra-lang-react-0.1.1.tgz">the previous 0.1.1 package</a> in this same run. The separate <a href="dom.json">original measurements</a> remain available.</p>
    <p><b>Veyra Rows</b> uses the same planner with a fixed text template and integer keys. It accepts all ${number(1200)} records on every update. The test does not use sparse writes, skip invisible elements or drop any rows. Use JSX when each row needs its own component tree or hooks.</p>
    <p><b>React DOM ${html(data.react)}</b> runs in production mode. We use <a href="https://react.dev/reference/react-dom/flushSync">flushSync</a> to include synchronous writes in the timer. This prevents React from deferring work as it normally could. React offers a larger component model, scheduling and server support.</p>
    <p><b>TypeScript</b> updates the list directly. It implements the same subsequence algorithm using typed arrays. Both TypeScript variants check key order first and skip indexing for label-only updates. Veyra and TypeScript use <code>moveBefore</code> for retained nodes where supported. The second TypeScript variant always uses <code>insertBefore</code>. Choose “Direct DOM methods” to compare them.</p>
    <h2>What the timer includes</h2>
    <p>The comparison measures each complete renderer. Differences include host code, allocations and algorithms. These tests cannot isolate a speedup due to WebAssembly alone.</p>
    <p>Every implementation receives the same array of records and produces the same keyed <code>li</code> elements. After every timed batch, the harness checks the text, positions, total height and object identity of retained nodes. A separate observer measures moves.</p>
    <p>Four warm-up rounds precede ${data.rounds} timed rounds. A balanced rotation gives each implementation equal turns in every position. Empty containers and input data are prepared in advance. Mount includes creating the root. Updates start from a mounted, laid-out list. Commit time includes element creation, reconciliation and synchronous writes. The layout measurement additionally reads the list heights. Module download, script evaluation, verification, unmounting and painting are excluded.</p>
    <p>Small differences near the clock resolution are inconclusive. “Too short” means a zero median in the recorded samples. The frame run uses a single mounted list with 1,200 rows and ${data.frames} samples. These tests do not measure display latency or native UI speed.</p>
    <p>${html(data.cpu)} · ${html(data.os)} · ${data.when.slice(0, 10)} UTC<br>${data.engines.map(e => caps(e.name) + ' ' + html(e.version)).join(' · ')}</p>
    ${code('npm ci\nnpx playwright-core install chromium webkit\nnpm run bench:dom', 'Shell')}
    <a href="../workshop/THIRD_PARTY.txt">Third-party notices</a>
    </article>
    </section>`
  const styles = text('web/benchmarks/style.css') + text('web/benchmarks/dom.css')
  page('benchmarks/dom.html', {
    title: 'Keyed lists',
    active: 'Benchmarks',
    body,
    description:
      'Nine list updates tested with Veyra JSX, Veyra Rows, React DOM and direct TypeScript in Chromium and WebKit.',
    styles,
    js: text('web/benchmarks/dom-run.mjs'),
  })
}
