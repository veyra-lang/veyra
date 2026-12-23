# @veyra-lang/net

Define a fixed-size packet in Veyra. Use the same little-endian wire format with a WebSocket, an RTC data channel, a byte stream or an HTTP response.

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-net-0.1.3.tgz
npx veyra-net --json > local.json
```

The CLI creates one local TCP server, two UDP sockets and an HTTP server that also accepts WebSocket upgrades. They bind to 127.0.0.1 and close at the end of the run. Open the [Wire room](https://veyra-lang.github.io/veyra/d/link/) and import the file to inspect all four round trips.

```js
import {load} from '@veyra-lang/veyra'
import {packetCodec, peers, channel} from '@veyra-lang/net'

const codec = packetCodec(load('packet Note[9] {seq:int, value:real}'), 'Note')
const bytes = codec.pack({seq: 1, value: 0.25})
console.log(codec.unpack(bytes)) // 14 bytes on the wire

const pair = await peers({ordered: true}) // browser
try {
  const receive = new Promise(resolve => channel(pair.rx, codec, {receive: resolve}))
  const sender = channel(pair.tx, codec)
  if (!sender.send({seq: 1, value: 0.25})) throw Error('Backpressure')
  console.log(await receive)
} finally {
  pair.close()
}
```

`peers()` connects two browser peers in the same page. It uses no external ICE servers by default. Restrictive networks can prevent local negotiation. Use your own RTC configuration through `iceServers` and `iceTransportPolicy` when needed. Closing a binding removes its listener. Closing the pair releases its transports.

`FrameReader` carries a partial frame across TCP chunks. `finish()` rejects truncation. `Latest` uses signed 32-bit sequence numbers with a half-range ordering rule. Set `sequence` in `channel` to ignore older messages. `fetchPacket` reads one bounded frame and rejects redirects. The codec validates shape and numeric ranges. Authenticate remote peers in the transport or application.

## Client prediction

The [interactive replay](https://veyra-lang.github.io/veyra/network/) uses an 18-byte input, a 26-byte snapshot and at most 90 pending inputs. The client restores the server position and replays only unconfirmed moves. Both processes run the same simulation in separate WebAssembly instances.

```js
import {prediction} from '@veyra-lang/net'

// vm is an instance of examples/prediction.vey.
const q = prediction(vm, {
    input: 'Keys', snapshot: 'Frame', capacity: 90, maxBytes: 2048
})
const bytes = q.push({ax: 0.1, ay: 0})
if (bytes) sendToServer(bytes)
const {status, replayed} = q.receive(confirmedFrame)
```

A full queue returns null. Use `pendingAt` for retransmission and `resync` only for a trusted new baseline. Reject old-session replies before reusing sequence numbers. The guide describes the required packet and function signatures, the cumulative acknowledgement rule and the rollback boundary.

[Protocol and constraints](https://veyra-lang.github.io/veyra/guide/network.html) · [MITNC-1.0](https://github.com/veyra-lang/veyra/blob/main/LICENSE)
