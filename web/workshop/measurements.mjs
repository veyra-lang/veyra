import { html, repo, size, number } from '../site/base.mjs'

const time = n => (n < 1000 ? n.toFixed(n < 10 ? 2 : 1) + ' µs' : (n / 1000).toFixed(2) + ' ms')
function timing(label, group) {
  const a = group.veyra.median,
    b = group.typescript.median,
    max = Math.max(a, b)
  return `<tr><th scope="row">${label}</th>${[a, b].map(n => `<td>${time(n)}<i style="width:${((100 * n) / max).toFixed(2)}%" aria-hidden="true"></i></td>`).join('')}</tr>`
}
export function measurements(id, report) {
  const record = report.cases[id]
  if (!record) {
    if (id === 'renderer') return ''
    throw Error('Missing measurements for ' + id)
  }
  const { operation, baseline, check, bytes, build, time: cost } = record
  return `<section class="tool-results">
    <h2>Measured cost</h2>
    <p>${html(operation)}</p>
    <table><thead><tr><th scope="col">Median</th><th scope="col">Veyra</th><th scope="col">TypeScript</th></tr></thead>
    <tbody>${timing('Operation', cost)}${build ? timing('Build index', build) : ''}</tbody></table>
    <p class="note">Each row has its own scale. This operation used a ${size(bytes)} Wasm memory. Host allocations and browser rendering are outside that figure.</p>
    <details><summary>Inputs and verification</summary>
      <p>${html(baseline)}</p><p><strong>Checked before and after timing</strong><br>${html(check)}</p>
      <p>We timed the public package API and an independent TypeScript function on identical data. Both ran in Node ${html(report.node)} on ${html(report.cpu)}. Order alternated across ${report.rounds} rounds with ${number(cost.batch)} calls per batch. Module loading and the page interface are outside the timer.</p>
      <p><a href="../benchmarks/workshop.json" download>Ten reports (.json)</a> · <a href="${repo}/tree/main/bench/workshop">Read both tests</a></p>
    </details>
  </section>`
}
