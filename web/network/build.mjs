import { fileURLToPath } from 'node:url'
import { page, code, repo } from '../site/base.mjs'
import { bundle, text } from '../../tools/build.mjs'
import { compile } from '../../src/index.mjs'

export async function buildNetwork() {
  const source = text('examples/prediction.vey')
  const bytes = compile(source).bytes
  const js = await bundle('web/network/player.mjs', {
    __BINARY__: JSON.stringify(Buffer.from(bytes).toString('base64')),
  })
  const body = `<section class="frame net">
    <div class="topline"><a href="../d/link/index.html">Transport lab</a><a href="../guide/network.html">Network guide</a></div>
    <h1>The missing reply</h1>
    <p class="intro">Drag to steer the kite. Add a gust that only the server knows about. Watch the client recover when a delayed reply lands.</p>
    <div class="controls">
      <button class="btn accent" id="gust">Send a gust</button>
      <label class="lag">Reply delay <input id="delay" type="range" min="0" max="48" step="3" value="24"><output id="latency" for="delay">400 ms</output></label>
      <label><input id="jitter" type="checkbox" checked> Reorder</label>
      <button id="hold" aria-pressed="false">Hold replies</button>
      <button id="pause">Pause</button><button id="once">Step</button><button id="reset">Reset</button>
    </div>
    <figure>
      <canvas id="flight" tabindex="0" role="img" aria-label="Client position, true position and last confirmed position. Use arrow keys to steer." aria-describedby="hint"></canvas>
      <figcaption id="hint"><span>Predicted</span><span>Authority</span><span>Last reply</span><small>Local simulation · 60 ticks/s</small></figcaption>
    </figure>
    <div class="numbers">
      <div><small>Waiting for a reply</small><span id="pending"></span></div>
      <div><small>Position error</small><span id="error"></span></div>
      <div><small>Last correction</small><span id="replay"></span></div>
      <div><small>Stale replies</small><span id="stale"></span></div>
    </div>
    <p id="note" role="status">Both instances start in the same position.</p>
    <section class="notes">
      <article><h2>Three views of one kite</h2><p>The orange marker is the latest state the client has heard about. The server has already flown farther. The client predicts the current position from its own inputs, so steering can respond before a reply arrives.</p>
      <p>Press <strong>Hold replies</strong>. After 90 unconfirmed commands the queue refuses new input. Release replies to accept the newest state. Old replies cannot undo the correction. With the canvas focused, use the arrow keys to set a target. Press Escape to return to automatic flight.</p></article>
      <article><h2>One checkpoint</h2><p>Each input takes 18 bytes. Each reply takes 26 bytes. The client reserves 1,774 bytes for 90 pending packets and one rollback checkpoint. That figure excludes both WebAssembly instances, the artificial delivery queue and the drawing code.</p>
      <p>Each instance runs the same compiled Veyra module. The client applies the server snapshot and replays inputs beyond its sequence number. Position error is the distance between the predictions and authority divided by the unit square’s diagonal. Timing here is simulated. Try <a href="../d/link/index.html">Wire Room</a> to measure actual transports.</p></article>
    </section>
    ${code("import {prediction} from '@veyra-lang/net'\n\nconst client = prediction(vm, {\n    input: 'Keys', snapshot: 'Frame', capacity: 90, maxBytes: 2048\n})\nconst bytes = client.push({ax: 0.4, ay: 0})\nif (bytes) sendToServer(bytes)\n// On receipt of a validated server response\nconst result = client.receive(replyBytes)", 'JavaScript · client')}
    <details><summary>Read the flight rules and packet layout</summary>${code(source, 'prediction.vey')}</details>
    <p><a href="${repo}/blob/main/packages/net/prediction.mjs">Replay implementation</a> · <a href="${repo}/blob/main/tests/prediction.test.mjs">Tests</a></p>
  </section>`
  page('network/index.html', {
    title: 'The missing reply',
    description:
      'Steer a predicted client through delayed, out-of-order state confirmations. Replay pending input from a Veyra packet queue.',
    body,
    active: 'Demos',
    js,
    styles: text('web/network/style.css'),
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildNetwork()
