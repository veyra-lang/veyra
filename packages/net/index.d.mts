import type { PacketCodec } from '@veyra-lang/veyra'
export { packetCodec } from '@veyra-lang/veyra'
export class Latest {
  last: number | null
  accepted: number
  stale: number
  gaps: number
  reset(): void
  accept(sequence: number): boolean
}
export class FrameReader<T extends object> {
  constructor(codec: PacketCodec<T>, consume: (packet: T) => void)
  readonly used: number
  write(chunk: Uint8Array): void
  finish(): void
}
export type DataChannel = typeof globalThis extends { RTCDataChannel: { prototype: infer T } }
  ? T
  : Transport
type IceServer = { urls: string | string[]; username?: string; credential?: string }
export interface Transport {
  readyState: number | string
  bufferedAmount: number
  binaryType: string
  send(data: Uint8Array<ArrayBuffer>): void
  addEventListener(type: 'message', fn: (event: MessageEvent) => void): void
  removeEventListener(type: 'message', fn: (event: MessageEvent) => void): void
}
export function channel<T extends object>(
  transport: WebSocket | DataChannel | Transport,
  codec: PacketCodec<T>,
  options?: {
    receive?: (record: T) => void
    invalid?: (error: unknown) => void
    sequence?: keyof T & string
    maxBuffered?: number
  },
): {
  stats: { sent: number; received: number; rejected: number; backpressure: number }
  latest: Latest | null
  send(record: T): boolean
  close(): void
}
export function fetchPacket<T extends object>(
  url: string | URL,
  codec: PacketCodec<T>,
  options?: { timeout?: number; signal?: AbortSignal },
): Promise<T>
export function peers(options?: {
  ordered?: boolean
  timeout?: number
  iceServers?: IceServer[]
  iceTransportPolicy?: 'all' | 'relay'
}): Promise<{
  tx: DataChannel
  rx: DataChannel
  close(): void
}>

export interface PredictionResult {
  status: 'applied' | 'resynced' | 'stale' | 'future'
  sequence: number
  replayed: number
}
export function prediction<Input extends object = Record<string, number | boolean>>(
  vm: import('@veyra-lang/veyra').Program,
  options: {
    input: string
    snapshot: string
    step?: string
    apply?: string
    sequence?: string
    capacity?: number
    maxBytes?: number
    start?: number
  },
): {
  readonly capacity: number
  readonly bytes: number
  readonly pending: number
  readonly confirmed: number
  readonly next: number
  push(fields: Input): Uint8Array<ArrayBuffer> | null
  pendingAt(i: number): Uint8Array<ArrayBuffer>
  receive(bytes: Uint8Array | ArrayBuffer): PredictionResult
  resync(bytes: Uint8Array | ArrayBuffer): PredictionResult
}
