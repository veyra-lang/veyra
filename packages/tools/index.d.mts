export type Formula = readonly ['+' | '-' | '*' | '/' | 'min' | 'max', number, number]
export type Numbers = ArrayLike<number>
export type Key = number | string | null | undefined
export interface Sheet {
  readonly bytes: number
  readonly version: number
  readonly length: number
  get(index: number): number
  set(index: number, value: number): number
  batch(edits: Iterable<readonly [number, number]>): number
  snapshot(): Float64Array
  /** The affected row indices are borrowed until the next edit. */
  subscribe(listener: (indices: Int32Array) => void): () => void
}
export function createSheet(cells: ArrayLike<number | Formula>): Sheet
export interface Series {
  bytes: number
  length: number
  at(i: number): number
  range(
    start?: number,
    end?: number,
  ): { lo: number; hi: number; min: number; max: number; missing: number }
  window(
    width: number,
    start?: number,
    end?: number,
  ): { lo: Int32Array; hi: Int32Array; gaps: Int32Array }
}
export function timeSeries(input: Numbers): Series
export interface Graph {
  nodes: Array<{ index: number; component: number; cycle: boolean; level: number; offset: number }>
  bytes: number
  components: number
  levels: number
  path(from: number, to: number): boolean
  affected(node: number): number[]
}
export function dependencyGraph(size: number, edges: Iterable<readonly [number, number]>): Graph
export interface VectorIndex {
  rows: number
  width: number
  bytes: number
  search(query: Numbers, k?: number): Array<{ index: number; similarity: number }>
}
export function vectorIndex(data: Numbers, width: number): VectorIndex
export interface TextIndex {
  bytes: number
  postings: number
  vocabulary: number
  search(query: string, k?: number): Array<{ index: number; score: number }>
}
export function textIndex(documents: ArrayLike<string>): TextIndex
export function auditJoin(
  left: ArrayLike<Key>,
  right: ArrayLike<Key>,
  options?: { limit?: number },
): {
  bytes: number
  rows: number
  unmatchedLeft: number
  unmatchedRight: number
  manyToMany: number
  left: Int32Array
  right: Int32Array
}
export function diffLines(
  before: string,
  after: string,
): Array<{ op: 'remove' | 'insert' | 'equal'; text: string }>
export interface Size {
  width: number
  height: number
}
export function packSprites(
  sizes: ArrayLike<Size>,
  options?: { width?: number; padding?: number },
): Size & {
  bytes: number
  sprites: Array<Size & { x: number; y: number }>
  occupancy: number
}
export function pose2D(
  parents: Numbers,
  from: Numbers,
  to: Numbers,
): {
  bytes: number
  length: number
  /** The returned matrix buffer is reused. Copy it to keep a pose. */
  blend(phase: number): Float32Array
}
export interface Frame {
  name: string
  url: string
  line: number
  column: number
  parent: number
  self: number
  total: number
}
export interface Profile {
  bytes: number
  micros: number
  frames: Frame[]
}
export interface ChromeProfile {
  nodes: Array<{
    id: number
    children?: number[]
    callFrame?: { functionName?: string; url?: string; lineNumber?: number; columnNumber?: number }
  }>
  samples: number[]
  timeDeltas: number[]
}
export function cpuProfile(input: ChromeProfile): Profile
export function compareProfiles(
  before: Profile,
  after: Profile,
): Array<
  Pick<Frame, 'name' | 'url' | 'line' | 'column'> & { before: number; after: number; delta: number }
>
