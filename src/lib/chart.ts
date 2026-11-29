/** Y-axis range with breathing room; a flat series still gets a visible span. */
export function paddedDomain(values: readonly number[], options: { padRatio?: number; minSpan?: number } = {}): [number, number] {
  const { padRatio = 0.12, minSpan = 1 } = options
  if (values.length === 0) return [0, minSpan]
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (max - min < minSpan) {
    const center = (min + max) / 2
    min = center - minSpan / 2
    max = center + minSpan / 2
  }
  const pad = (max - min) * padRatio
  return [min - pad, max + pad]
}

/** Linear map of `value` from [d0, d1] onto [r0, r1]; a degenerate domain maps to the middle. */
export function scaleLinear(value: number, [d0, d1]: [number, number], [r0, r1]: [number, number]): number {
  if (d1 === d0) return (r0 + r1) / 2
  return r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)
}
