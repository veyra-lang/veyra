import { page, html, repo } from './base.mjs'
const scenes = [
  [0, 'Skyline Rush', 'A learned pilot banks through a ring above open water.', 'play'],
  [4, 'Last Train Home', 'Trains cross a paper map of branching tracks.', 'rail'],
  [7, 'Red Thread', 'A scarf catches a tree and swings a runner across a valley.', 'silk'],
  [10.5, 'Wind Works', 'An obstacle leaves a changing wake in a field of tracers.', 'wind'],
  [13.5, 'Runeweaver', 'A drawn glyph becomes a spell.', 'runes'],
  [16.7, 'Skyloam', 'A windmill turns on a floating island made of blocks.', 'islands'],
  [20.7, 'Below the Blue', 'A diver follows glowing jellyfish with a camera.', 'deep'],
  [24, 'Tidal Arms', 'Two passing galactic cores draw long arcs of stars.', 'orbit'],
  [28, 'Vortex', 'Three sails settle into the Veyra mark.', 'mark'],
]
export function tour() {
  const titles = scenes
    .map(
      ([at, title, caption, id]) => `<li>
    <button data-seek="${at}" aria-label="Play from ${html(title)}">0:${String(Math.floor(at)).padStart(2, '0')} <span>▶</span></button>
    <div><a href="../${id === 'play' || id === 'mark' ? id : 'd/' + id}/index.html${id === 'mark' ? '#vortex' : ''}">${html(title)}</a><p>${html(caption)}</p></div>
  </li>`,
    )
    .join('')
  const body = `<article class="frame tour"><a class="text-link" href="../index.html#gallery">All demos</a>
    <h1>Thirty seconds of Veyra</h1>
    <p class="intro">Eight demos recorded in the browser. Choose a timestamp to jump to a scene or a title to try it yourself.</p>
    <div class="screening">
      <figure><video controls playsinline muted id="reel" width="1600" height="900" preload="none" poster="poster.jpg" aria-label="Silent tour of eight demos" aria-describedby="description" src="veyra.mp4">Download the MP4 to watch the tour.</video>
      <figcaption class="sub" id="description">Silent · 30 seconds · 1,600 × 900 · 30 frames per second<br>Captured at fixed simulation steps. Playback speed does not measure live frame rate.</figcaption>
      <div class="row"><a class="text-link" href="veyra.mp4" download>Download MP4 · 23.2 MiB</a><a class="text-link" href="${repo}/blob/main/tools/reel.mjs">Recording code</a></div>
      </figure>
      <section aria-label="Scene descriptions"><ol>${titles}</ol></section>
    </div><p role="status" id="video-status"></p></article>`
  const styles = `.tour{padding:42px 0 80px}.tour h1{font-size:clamp(39px,5vw,74px);margin:24px 0 16px}
    .tour .intro{max-width:70ch;margin:0 0 36px}.screening{display:grid;grid-template-columns:1.9fr 1fr;gap:4%;align-items:start}
    .tour video{display:block;width:100%;height:auto;aspect-ratio:16/9;background:#10171d}
    .screening figure{position:sticky;top:24px}.screening figcaption{font-size:14px;line-height:1.7;margin:15px 0}
    .screening .row{gap:20px;font-size:14px}
    .screening ol{list-style:none;padding:0;border-bottom:1px solid var(--hair)}
    .screening li{display:grid;grid-template-columns:80px 1fr;border-top:1px solid var(--hair);align-items:start;padding:13px 0}
    .screening button{font:500 14px/26px var(--mono);text-align:left;min-height:44px;margin-top:-9px}
    .screening button span{font-size:12px}.screening li.active button,.screening li.active a{color:var(--red)}
    .screening li a{font-weight:800;text-decoration:none}.screening li a:hover{text-decoration:underline}
    .screening li p{font-size:14px;color:var(--sub);margin-top:4px}#video-status{font-size:14px}
    @media(max-width:860px){.screening{display:block}.screening figure{position:static;margin-bottom:32px}.tour{padding-top:22px}}`
  const js = `const movie=document.getElementById('reel')
    const cues=Array.from(document.querySelectorAll('[data-seek]'))
    const statusLine=document.getElementById('video-status')
    let pending
    const seek=()=>{if(pending!=null){movie.currentTime=pending;pending=null}}
    movie.addEventListener('loadedmetadata',seek)
    movie.addEventListener('timeupdate',()=>{
      const index=cues.findLastIndex(button=>Number(button.dataset.seek)<=movie.currentTime)
      cues.forEach((button,i)=>button.parentElement.classList.toggle('active',i===index))
    })
    for(const cue of cues)cue.addEventListener('click',()=>{
      pending=Number(cue.dataset.seek)
      if(movie.readyState)seek()
      if(movie.getBoundingClientRect().top<0)movie.scrollIntoView({block:'start'})
      statusLine.textContent=''
      movie.play().catch(()=>{statusLine.textContent='Use the player controls or download the MP4 file.'})
    })`
  page('tour/index.html', {
    title: 'Thirty seconds of Veyra',
    active: 'Demos',
    body,
    styles,
    js,
    description:
      'A silent, thirty-second film captured in the browser with links to all eight demos.',
  })
}
