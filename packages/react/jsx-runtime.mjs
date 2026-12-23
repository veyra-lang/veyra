export const Fragment = Symbol('Veyra.Fragment')
export function jsx(type, props, key) {
  return { type, props: props ?? {}, key: key ?? props?.key ?? null }
}
export { jsx as jsxs, jsx as jsxDEV }
export function createElement(type, props, ...children) {
  return jsx(
    type,
    children.length
      ? { ...props, children: children.length === 1 ? children[0] : children }
      : props,
  )
}
