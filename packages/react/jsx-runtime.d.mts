export const Fragment: unique symbol
export type Child = VNode | string | number | boolean | bigint | null | undefined | readonly Child[]
export interface VNode {
  type: string | ((props: never) => Child) | typeof Fragment
  key: string | number | null
  props: object
}
export namespace JSX {
  interface Element extends VNode {}
  interface ElementChildrenAttribute {
    children: unknown
  }
  interface IntrinsicAttributes {
    key?: string | number
  }
  type ElementType = string | ((props: never) => Child)
  interface IntrinsicElements {
    [tag: string]: { children?: Child; [prop: string]: unknown }
  }
}
export function jsx(type: VNode['type'], props: object | null, key?: string | number): VNode
export { jsx as jsxs, jsx as jsxDEV }
export function createElement(
  type: VNode['type'],
  props: object | null,
  ...children: Child[]
): VNode
