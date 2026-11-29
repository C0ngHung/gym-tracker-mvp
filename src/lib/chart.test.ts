import { describe, expect, it } from 'vitest'
import { paddedDomain, scaleLinear } from './chart'

describe('paddedDomain', () => {
  it('pads the range', () => {
    const [low, high] = paddedDomain([60, 62], { padRatio: 0.1, minSpan: 0.5 })
    expect(low).toBeCloseTo(59.8)
    expect(high).toBeCloseTo(62.2)
  })

  it('gives a flat series a visible span around its value', () => {
    const [low, high] = paddedDomain([60, 60], { padRatio: 0, minSpan: 1 })
    expect(low).toBe(59.5)
    expect(high).toBe(60.5)
  })

  it('handles no data', () => {
    expect(paddedDomain([])).toEqual([0, 1])
  })
})

describe('scaleLinear', () => {
  it('maps domain to range, including inverted ranges (SVG y grows downward)', () => {
    expect(scaleLinear(5, [0, 10], [0, 100])).toBe(50)
    expect(scaleLinear(0, [0, 10], [100, 0])).toBe(100)
  })

  it('maps a degenerate domain to the middle', () => {
    expect(scaleLinear(3, [3, 3], [0, 100])).toBe(50)
  })
})
