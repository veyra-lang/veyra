// Launch after building tools/rtc to .tmp/loopback-turn. Uses a one-run,
// loopback-only relay so this test does not need mDNS or a public ICE server.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { createInterface } from 'node:readline'
import { chromium, webkit, firefox } from 'playwright-core'
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { compile } from '../src/index.mjs'
import assert from 'node:assert/strict'
const relay = spawn('.tmp/loopback-turn', [], { stdio: ['pipe', 'pipe', 'inherit'] })
const closed = once(relay, 'close')
const credential = randomBytes(32).toString('hex')
const listening = once(createInterface({ input: relay.stdout }), 'line')
relay.stdin.write(credential + '\n')
try {
  const [port] = await listening
  assert.match(port, /^\d+$/)
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
    import {channel,peers,packetCodec} from './packages/net/index.mjs'
    import {instantiate} from './src/index.mjs'
    window.verify=async ({bytes,ordered,port,credential})=>{
      const vm=instantiate(Uint8Array.from(bytes))
      const codec=packetCodec(vm,'Pulse')
      const pair=await peers({ordered,timeout:8500,iceTransportPolicy:'relay',
        iceServers:[{urls:'turn:127.0.0.1:'+port+'?transport=udp',username:'test',credential}]})
      let tx,rx,timeout
      try{
        const items=[]
        const done=new Promise((resolve,reject)=>{
          timeout=setTimeout(()=>reject(Error('Echo timeout')),5000)
          tx=channel(pair.tx,codec,{receive:p=>{
            if(p.value!==p.seq/32||p.pressed!==!!(p.seq&1)||p.lane!==1)return reject(Error('Corrupt echo'))
            items.push(p.seq)
            if(items.length===32)resolve()
          }})
          rx=channel(pair.rx,codec,{receive:p=>rx.send(p)})
          for(let seq=0;seq<32;seq++)if(!tx.send({seq,value:seq/32,pressed:!!(seq&1),lane:1}))reject(Error('Backpressure'))
        })
        await done
        return {unique:new Set(items).size,ordered:pair.tx.ordered,maxRetransmits:pair.tx.maxRetransmits,rx:tx.stats.received,native:pair.tx instanceof RTCDataChannel}
      }finally{clearTimeout(timeout);tx?.close();rx?.close();pair.close()}
    }
  `,
    },
    platform: 'browser',
    format: 'iife',
    target: 'es2022',
    write: false,
    bundle: true,
  })
  const bytes = [...compile(readFileSync('gallery/link/sim.vey', 'utf8')).bytes]
  const engine = process.argv.includes('--webkit')
    ? webkit
    : process.argv.includes('--firefox')
      ? firefox
      : chromium
  const browser = await engine.launch({
    headless: true,
    ...(engine === firefox
      ? {
          firefoxUserPrefs: {
            'media.peerconnection.ice.loopback': true,
            'media.peerconnection.ice.allow_loopback': true,
          },
        }
      : {}),
  })
  try {
    const p = await browser.newPage()
    await p.addScriptTag({ content: outputFiles[0].text })
    for (const ordered of [true, false]) {
      const info = await p.evaluate(input => window.verify(input), {
        bytes,
        port,
        credential,
        ordered,
      })
      console.log(engine.name(), info)
      assert.deepEqual(info, {
        unique: 32,
        rx: 32,
        ordered,
        maxRetransmits: ordered ? null : 0,
        native: true,
      })
    }
  } finally {
    await browser.close()
  }
} finally {
  relay.stdin.end()
  await closed
}
