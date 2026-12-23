export type Scalar = 'bool' | 'int' | 'real' | 'double'
export type Source = string | ReadonlyArray<{ name: string; source: string }>
export type Argument = number | boolean
export type ReturnValue = Argument | undefined
export type NumericView = Uint8Array | Int32Array | Uint32Array | Float32Array | Float64Array
export interface Options {
  file?: string
  simd?: boolean
  metadata?: boolean
  optimize?: boolean
  maxBytes?: number
  /** Count calls and loop iterations. Set the exported $fuel before each independent call. */
  fuel?: boolean | number
  tests?: boolean
  /** Scalar debug builds carry original source excerpts and require metadata. */
  debug?: boolean
}
export interface Location {
  file: string
  line: number
  column: number
  excerpt: string
  code: string
}
export class Diagnostic extends SyntaxError implements Location {
  file: string
  line: number
  column: number
  excerpt: string
  code: string
  length: number
  hint?: string
}
export class RuntimeFault extends Error implements Location {
  file: string
  line: number
  column: number
  excerpt: string
  code: string
  step: number
  fn: string
  locals: Record<string, Argument | string>
  actual?: Argument | string
  expected?: Argument | string
  buffer?: string
  index?: number
  length?: number
  operator?: string
  collection?: string
  operation?: string
  capacity?: number
}
export interface World {
  name: string
  width: number
  height: number
  depth: number
  side: number
  chunks: number
  chunkX: number
  chunkY: number
  chunkZ: number
  palette: string[]
}
export interface Packet {
  name: string
  id: number
  nbytes: number
  fields: Array<{
    name: string
    ty: 'int' | 'real' | 'byte' | 'bool'
    size: number
    offset: number
  }>
}
export interface CollectionSpec {
  name: string
  kind: 'text' | 'list' | 'ring'
  type: Scalar | 'byte'
  capacity: number
  storage: string
  count: string
  head?: string
}
export interface CollectionView {
  readonly kind: CollectionSpec['kind']
  readonly type: CollectionSpec['type']
  readonly capacity: number
  readonly length: number
  at(i: number): number | boolean | undefined
  copyTo(out: NumericView): number
  string(): string
  replace(text: string): void
}
export interface Manifest {
  collections?: CollectionSpec[]
  version: string
  memory: number
  footprint: { payload: number; alignment: number; pages: number; unused: number; globals: number }
  functions: Array<{
    name: string
    result: Scalar | 'void'
    params: Array<{ name: string; type: Scalar; default?: Argument }>
  }>
  globals: Array<{ name: string; ty: Scalar }>
  arrays: Array<{
    name: string
    kind: 'buffer' | 'mask'
    ty: Scalar
    size: number
    bytes: number
    offset: number
    shape?: number[]
    storage?: string
  }>
  imports: string[]
  optimizations: Array<{ fn: string; kind: string; line?: number; size?: number }>
  networks: Array<{ name: string; input: number; layers: Array<{ width: number; act: string }> }>
  worlds: World[]
  tests: Array<{
    name: string
    title: string
    file: string
    line: number
    samples?: { count: number; seed: number; inputs: string[] }
  }>
  packets: Packet[]
  compute: Array<{
    name: string
    wgsl: string
    groups: number[]
    reads: string[]
    writes: string[]
    [field: string]: unknown
  }>
  kernels: unknown[]
}
export interface Artifact {
  bytes: Uint8Array
  manifest: Manifest
}
export interface Inspector {
  readonly steps: number
  coverage(): Array<{
    id: number
    file: string
    line: number
    column: number
    fn: string
    hits: number
  }>
  watch(options?: {
    coverage?: boolean
    trace?: number
    step?: number
    line?: number
    file?: string
    skip?: number
  }): void
  history(): Array<Location & { fn: string; step: number }>
}
// Prefer native platform declarations when available. Node-only projects
// can type a Veyra module without adding every browser API to the project.
type Platform<K extends string, Fallback> = typeof globalThis extends {
  WebAssembly: Record<K, { prototype: infer T }>
}
  ? T
  : Fallback
export type WasmModule = Platform<'Module', object>
export type WasmGlobal = Platform<'Global', { value: number; valueOf(): number }>
export type WasmInstance = Platform<
  'Instance',
  {
    readonly exports: Record<
      string,
      ((...args: number[]) => number | void) | WasmGlobal | { readonly buffer: ArrayBuffer }
    >
  }
>
export type WasmImports = typeof globalThis extends {
  WebAssembly: { Instance: new (...args: infer A) => unknown }
}
  ? A[1]
  : Record<string, Record<string, unknown>>
export interface VM {
  module: WasmModule
  instance: WasmInstance
  exports: WasmInstance['exports']
  manifest: Manifest | null
  inspector?: Inspector
  arrays: Record<string, NumericView>
  call(name: string, ...args: Array<Argument | undefined>): ReturnValue
}
export interface Program extends VM {
  manifest: Manifest
}
export const version: string
export function format(source: string, options?: { file?: string }): string
export function supportsSIMD(): boolean
export function parse(
  source: string,
  name?: string,
): Array<{ kind: string; [key: string]: unknown }>
export function analyze(input: Source, options?: Options): { manifest: Manifest; mod: unknown }
export function compile(input: Source, options?: Options): Artifact
export function load(input: Source, options?: Options): Program
export function readManifest(module: WasmModule): Manifest | null
export function instantiate(artifact: Artifact, imports?: WasmImports): Program
export function instantiate(
  artifact: Uint8Array | ArrayBuffer | WasmModule,
  imports?: WasmImports,
): VM
export function collection(vm: VM, name: string): CollectionView
export function saveWeights(vm: VM, name: string, mode?: 'f32' | 'int8'): Uint8Array
export function loadWeights(vm: VM, name: string, bytes: Uint8Array | ArrayBuffer): 'f32' | 'int8'
export function saveSafeTensors(vm: VM, name: string, prefixes?: string[]): Uint8Array
export function loadSafeTensors(
  vm: VM,
  name: string,
  bytes: Uint8Array | ArrayBuffer,
  prefixes?: string[],
): string
export interface PacketCodec<T extends object = Record<string, Argument>> {
  spec: Packet
  pack(record: T, out?: Uint8Array): Uint8Array
  unpack(bytes: Uint8Array | ArrayBuffer): T
}
export function packetCodec<T extends object = Record<string, Argument>>(
  vm: VM,
  name: string,
): PacketCodec<T>
export interface Compute {
  backend: 'wasm' | 'webgpu'
  reason?: string
  repeat(times: number, ...args: Argument[]): Promise<void>
  run(...args: Argument[]): Promise<void>
  dispose(): void
}
export function prepareCompute(
  vm: VM,
  name: string,
  options?: { backend?: 'auto' | 'wasm' | 'webgpu'; device?: object },
): Promise<Compute>
export class Timeline {
  constructor(vm: VM, options?: { steps?: number; maxBytes?: number })
  readonly capacity: number
  readonly width: number
  readonly length: number
  save(): void
  rewind(steps?: number): number
  clear(): void
}
export class LiveModule {
  constructor(
    source: Source,
    options?: {
      budget?: number
      maxBytes?: number
      simd?: boolean
      probe?: (vm: Program) => void
      validate?: (vm: Program, name: string, value: ReturnValue) => void
    },
  )
  readonly source: Source
  readonly vm: Program
  readonly bytes: Uint8Array
  readonly canUndo: boolean
  call(name: string, ...args: Argument[]): ReturnValue
  replace(source: Source): Program
  undo(): boolean
}
export interface VoxelWorld {
  spec: World
  vm: VM
  cells: Uint8Array
  ids: Record<string, number>
  dirtyChunks(): number[]
  origin(chunk: number): [number, number, number]
  /** A borrowed view. Copy it before meshing another chunk. */
  mesh(chunk: number): Int32Array
  save(): Uint8Array
  restore(bytes: Uint8Array | ArrayBuffer): void
  inside(x: number, y: number, z: number): number
  get(x: number, y: number, z: number): number
  index(x: number, y: number, z: number): number
  set(x: number, y: number, z: number, id: number): number
  chunkId(x: number, y: number, z: number): number
  top(x: number, z: number): number
  markAll(): void
  rebuild(): void
  count(id: number): number
  neighbors(x: number, y: number, z: number): number
  noise(x: number, z: number, seed: number): number
  pick(
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
    reach: number,
  ): number
  overlaps(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): number
  line(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, id: number): number
  ball(x: number, y: number, z: number, r: number, id: number): number
  fill(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, id: number): number
  replace(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    old: number,
    id: number,
  ): number
}
export function voxelWorld(vm: VM, name: string): VoxelWorld
export function decodeFace(
  word: number,
  extent: number,
): { x: number; y: number; z: number; dir: number; id: number; width: number; height: number }
