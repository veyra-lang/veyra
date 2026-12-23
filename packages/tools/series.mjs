import variants from './gen/series.mjs'
import { engine, integer, finite } from './runtime.mjs'
/** A missing sample is NaN. Indices always refer to the unmodified input. */
export function timeSeries(input) {
  const n = integer(input.length, 1, 1048576)
  const { a, e, bytes } = engine(variants, n)
  for (let i = 0; i < n; i++) a.value[i] = Number.isNaN(input[i]) ? NaN : finite(input[i])
  e.build(n)
  function bounds(start, end) {
    integer(start, 0, n - 1, 'Start')
    integer(end, start + 1, n, 'End')
  }
  function range(start = 0, end = n) {
    bounds(start, end)
    e.range(start, end)
    const lo = e.low.value,
      hi = e.high.value
    return {
      lo,
      hi,
      min: lo < 0 ? NaN : a.value[lo],
      max: hi < 0 ? NaN : a.value[hi],
      missing: e.missing.value,
    }
  }
  function window(width, start = 0, end = n) {
    bounds(start, end)
    const k = Math.min(end - start, integer(width, 1, 8192, 'Pixel width'))
    e.window(start, end, k)
    return {
      lo: a['bins.lo'].slice(0, k),
      hi: a['bins.hi'].slice(0, k),
      gaps: a['bins.gaps'].slice(0, k),
    }
  }
  return { length: n, bytes, at: i => a.value[integer(i, 0, n - 1, 'Index')], range, window }
}
