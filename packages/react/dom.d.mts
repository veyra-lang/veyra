import type { Child } from './jsx-runtime.mjs'
export { createElement, Fragment } from './jsx-runtime.mjs'
export type Stats = {
  moves: number
  created: number
  removed: number
  text: number
  updates: number
}
export function createRoot(container: Element): {
  render(view: Child): Stats
  unmount(): void
  readonly stats: Stats
}
export function useState<T>(initial: T | (() => T)): [T, (v: T | ((current: T) => T)) => void]
export function useReducer<T, A>(
  reducer: (current: T, action: A) => T,
  initial: T,
): [T, (action: A) => void]
export function useReducer<T, A, I>(
  reducer: (current: T, action: A) => T,
  initial: I,
  init: (arg: I) => T,
): [T, (action: A) => void]
export function useRef<T>(initial: T): { current: T }
export function useMemo<T>(create: () => T, inputs?: readonly unknown[]): T
export function useCallback<F extends (...args: never[]) => unknown>(
  callback: F,
  inputs?: readonly unknown[],
): F
export function useLayoutEffect(
  create: () => void | (() => void),
  inputs?: readonly unknown[],
): void
export function useEffect(create: () => void | (() => void), inputs?: readonly unknown[]): void
export type Label = string | number | bigint
export type RowOptions<T> = {
  tag?:
    | 'li'
    | 'option'
    | 'p'
    | 'div'
    | 'span'
    | 'td'
    | 'th'
    | 'dt'
    | 'dd'
    | 'output'
    | 'pre'
    | 'code'
    | 'button'
    | 'label'
    | 'strong'
    | 'em'
    | 'small'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
  key?: (row: T, index: number) => number
  text?: (row: T, index: number) => Label
  keyAttribute?: `data-${string}`
  className?: string
}
export function createRows<T = never>(
  container: HTMLElement,
  options?: RowOptions<T>,
): {
  render(rows: ArrayLike<T>): Stats
  columns(keys: ArrayLike<number>, labels: ArrayLike<Label>): Stats
  write(indices: ArrayLike<number>, labels: ArrayLike<Label>): Stats
  unmount(): void
}
