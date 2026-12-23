import type { ReactNode, ReactElement } from 'react'
import type { VM, Argument, ReturnValue } from '@veyra-lang/veyra'
export { createElement, Fragment } from 'react'
export interface Store<T extends VM = VM> {
  readonly vm: T
  readonly version: number
  subscribe(listener: () => void): () => void
  notify(): void
  batch<R>(fn: (vm: T) => R): R
  call(name: string, ...args: Argument[]): ReturnValue
}
export function createStore<T extends VM>(vm: T): Store<T>
export function useVeyra<T extends VM, R>(store: Store<T>, select: (vm: T, version: number) => R): R
export function useCell(
  sheet: {
    get(index: number): number
    subscribe(listener: (changed: Int32Array) => void): () => void
  },
  index: number,
): number
export function planKeys<K>(
  before: readonly K[],
  after: readonly K[],
): {
  previous: Int32Array
  keep: Uint8Array
  moves: number
  inserts: number
  removed: number
}
export function rowLayout(
  count: number,
  initial?: number,
): {
  bytes: number
  length: number
  readonly total: number
  measure(index: number, height: number, anchor?: number): number
  height(index: number): number
  offset(index: number): number
  index(scrollTop: number): number
  window(
    scrollTop: number,
    height: number,
    overscan?: number,
  ): { start: number; end: number; y: number }
}
export type Domain = readonly [number, number, number, number]
export function pointLayout(
  x: ArrayLike<number>,
  y: ArrayLike<number>,
): {
  bytes: number
  length: number
  /** The returned views are valid until map is called again. */
  map(
    domain: Domain,
    width: number,
    height: number,
  ): { x: Float32Array; y: Float32Array; rows: Int32Array; length: number }
  pick(x: number, y: number, radius?: number): number
}
export interface VirtualListProps {
  count: number
  estimate?: number
  height?: number
  overscan?: number
  label: string
  renderItem: (index: number, selected: boolean) => ReactNode
  rowHeight?: (index: number) => number
  onSelect?: (index: number) => void
  initialIndex?: number
  className?: string
}
export function VirtualList(props: VirtualListProps): ReactElement
export interface PointCloudProps {
  label: string
  description: string
  x: ArrayLike<number>
  y: ArrayLike<number>
  domain: Domain
  /** Increment after editing coordinates in place. */
  version?: number | string
  width?: number
  height?: number
  color?: string
  pageSize?: number
  onSelect?: (index: number) => void
  format?: (value: number) => string
}
export function PointCloud(props: PointCloudProps): ReactElement
