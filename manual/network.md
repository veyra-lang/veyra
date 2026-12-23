# Network records and transports

Separate the bytes from the connection. A Veyra `packet` defines the bytes and creates the encoder and decoder. A browser or Node.js host supplies transport, authentication and permissions.

## A fixed-size message

```veyra
packet Move[7] { seq: int, x: real, y: real, pressed: bool, tool: byte }

pub fn main() -> real {
    let n = Move.pack(82, 12.5, 6.25, true, 3)
    if Move.unpack(n) { return Move.x + Move.y }
    return -1.0
}

test "truncated input leaves fields unchanged" {
    let n = Move.pack(5, 1.0, 2.0, true, 1)
    assert !Move.unpack(n - 1)
    assert Move.seq == 0
    assert Move.unpack(n)
    assert Move.seq == 5
}
```

This message occupies twenty bytes. Its first six bytes are `56 59 01 07 14 00` in hexadecimal. They encode the two-byte signature, format version 1, packet ID 7 and an unsigned 16-bit length of 20. Numeric fields use little-endian order.

| Field type | Bytes | Check |
| --- | --- | --- |
| `int` | 4 | Signed 32-bit value |
| `real` | 4 | Finite single-precision value |
| `bool` | 1 | Exactly 0 or 1 |
| `byte` | 1 | Between 0 and 255 |

Use distinct packet IDs in the range 1 through 255. A packet has 1 to 128 fields. Give a changed layout a new ID. The format does not include field names, a schema registry, authentication or retransmission.

## Browser echo

Install `@veyra-lang/net` alongside the compiler. This example creates two actual RTC peers inside one tab. It never needs a signaling service. The browser may still block host-only candidate negotiation.

```js
import {load, packetCodec} from '@veyra-lang/veyra'
import {peers, channel} from '@veyra-lang/net'

const vm = load('packet Pulse[37] { seq:int, value:real }')
const codec = packetCodec(vm, 'Pulse')
const pair = await peers({ordered: true, timeout: 5000})
try {
    const echo = channel(pair.rx, codec, {receive: p => echo.send(p)})
    const answer = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Timeout')), 3000)
        const tx = channel(pair.tx, codec, {receive(p) {
            clearTimeout(timer)
            resolve(p)
        }})
        if (!tx.send({seq: 1, value: 0.75})) {
            clearTimeout(timer)
            reject(Error('Channel is busy'))
        }
    })
    console.log(await answer)
} finally {
    pair.close()
}
```

With `ordered: false` the helper requests unordered delivery and zero retransmissions. That remains an [RTCDataChannel](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel). An in-tab `MessageChannel` is a separate local option in the demo. It carries no network traffic. A general web page cannot expose arbitrary TCP or UDP sockets. [Direct Sockets](https://developer.chrome.com/docs/iwa/direct-sockets) requires a different browser deployment model.

## Bound the queues

`channel(transport, codec, options)` works with a binary WebSocket or RTC data channel. It returns `false` from `send` when the transport is closed or the buffered amount would exceed `maxBuffered`. Decide whether to retry a reliable command or discard an obsolete position. The binding does not grow an invisible retry queue.

`Latest.accept(seq)` treats forward distances smaller than half the 32-bit sequence space as newer. Duplicate and stale samples return false. A gap counts skipped sequence numbers, not proven network loss. A delayed packet can arrive later.

`FrameReader` assembles fixed-length records across TCP chunk boundaries. It retains one partial record. Call `finish()` on end of stream to detect truncation. `fetchPacket` reads a single known-size HTTP response, rejects redirects and omits credentials. It does not validate business rules such as player ownership, allowed coordinates or rate limits.

## Predict a move and reconcile a correction

Steer the kite in [The missing reply](https://veyra-lang.github.io/veyra/network/). A second local instance acts as the authority. Send a gust to that instance alone. The kite splits into a prediction and a true position. When the delayed state arrives, the client restores that state and replays only the inputs the server has yet to confirm. The delay and reordering in this exercise are simulated.

Here is a smaller one-dimensional version. Save it as `motion.vey`.

```veyra
packet Input[1] { seq: int, delta: int }
packet State[2] { seq: int, value: int }
state position = 0

pub fn step(delta: int) {
    assert delta >= -10 && delta <= 10
    position += delta
}

pub fn anchor(value: int) {
    position = value
}
```

```js
import {readFileSync} from 'node:fs'
import {load, instantiate, packetCodec} from '@veyra-lang/veyra'
import {prediction} from '@veyra-lang/net'

const client = load(readFileSync('motion.vey', 'utf8'))
const server = instantiate(client.module)
const q = prediction(client, {
    input: 'Input', snapshot: 'State', capacity: 24, maxBytes: 1024
})

const first = q.push({delta: 2})
q.push({delta: 5})
console.log(client.exports.position.value) // 7

const command = packetCodec(server, 'Input').unpack(first)
server.call('step', command.delta)
server.call('anchor', 1) // The server stopped the move at a wall.
const reply = packetCodec(server, 'State').pack({
    seq: command.seq, value: server.exports.position.value
})
const result = q.receive(reply)
console.log(result.replayed, client.exports.position.value) // 1, 6
```

The input order is cumulative. A snapshot with sequence 10 means the server has processed every input through 10. Include all state that affects the next tick in the snapshot. The library checks the packet fields against the argument names and types of the public `step` and `anchor` functions. Pass `step`, `apply` and `sequence` in the options to change those names. Each packet needs an integer sequence. Byte fields map to integer parameters.

| Operation | Behaviour |
| --- | --- |
| `push(fields)` | Assign the next sequence, store a private copy and predict with the decoded packet. Return bytes to send or null when the history is full. |
| `pendingAt(i)` | Copy one pending packet for retransmission. Zero means the oldest. |
| `receive(bytes)` | Apply an in-window snapshot or report `stale` or `future`. Sequence comparisons include signed wraparound. |
| `resync(bytes)` | Explicitly trust a new baseline, discard all pending input and resume at its successor. |
| `pending`, `next`, `confirmed` | Pending count, next sequence and last accepted sequence. |
| `bytes` | Reserved packet history plus one reusable state checkpoint. Excludes the VM itself and JavaScript overhead. |

If validation, application or replay throws, the helper restores the original application state and queue. A spent execution budget remains spent. Side effects in the host are outside the checkpoint. Keep the simulation small and deterministic. Keep decorative buffers elsewhere.

Snapshots need a trusted source. The helper does not establish identity, validate game rules or recover a missing input on its own. Implement server-side rules and use an ordered channel or an explicit retransmission policy. Never use `resync` as an automatic response to an arbitrary future packet. Sequence numbers are scoped to one session. Before reusing a sequence range, close the old transport and its listener, drain queued messages, or verify a session identifier in an outer envelope. A delayed packet from an earlier session could otherwise acknowledge a new command. [Read the full simulation](https://github.com/veyra-lang/veyra/blob/main/examples/prediction.vey).

## Reproduce the transport tests

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-net-0.1.3.tgz
npx veyra-net --json > local.json
```

The command sends 36 records through each of TCP, UDP, HTTP and WebSocket on 127.0.0.1, comparing the decoded reply with every request. Load the output in [Wire room](https://veyra-lang.github.io/veyra/d/link/). The Node transports use [net](https://nodejs.org/api/net.html) and [dgram](https://nodejs.org/api/dgram.html). Browser HTTP uses a static sample from the same site.

In a source checkout, the optional browser smoke test uses a local [Pion TURN](https://pkg.go.dev/github.com/pion/turn/v4) relay restricted to loopback. It generates an ephemeral credential in the driver and shuts down with the test. The public website runs no TURN service.

```sh
mkdir -p .tmp
(cd tools/rtc && go build -o ../../.tmp/loopback-turn .)
node tools/rtc-test.mjs
node tools/rtc-test.mjs --webkit
```

The recorded machine passed the relay test in Chromium and WebKit. Firefox did not connect in this setup. Direct host-only negotiation also timed out in the test browsers. These are local compatibility results. No public latency or reliability claim follows from them.
