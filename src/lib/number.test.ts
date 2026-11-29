import { describe, expect, it } from 'vitest'
import { clamp, formatDecimal, parseDecimal, roundTo } from './number'

describe('parseDecimal', () => {
  it('accepts dot and comma decimals', () => {
    expect(parseDecimal('2.5')).toBe(2.5)
    expect(parseDecimal('2,5')).toBe(2.5)
    expect(parseDecimal(' 60 ')).toBe(60)
  })

  it('accepts a trailing separator while typing', () => {
    expect(parseDecimal('12.')).toBe(12)
    expect(parseDecimal('0,')).toBe(0)
  })

  it('rejects empty and non-numeric input', () => {
    expect(parseDecimal('')).toBeNull()
    expect(parseDecimal('.')).toBeNull()
    expect(parseDecimal('abc')).toBeNull()
    expect(parseDecimal('-5')).toBeNull()
    expect(parseDecimal('1.2.3')).toBeNull()
  })

  it('treats 0 as a valid value (bodyweight lifts)', () => {
    expect(parseDecimal('0')).toBe(0)
  })
})

describe('formatDecimal / roundTo', () => {
  it('drops trailing zeros and float noise', () => {
    expect(formatDecimal(60)).toBe('60')
    expect(formatDecimal(62.5)).toBe('62.5')
    expect(roundTo(0.1 + 0.2)).toBe(0.3)
    expect(formatDecimal(7.5 + 2.5 + 2.5)).toBe('12.5')
  })
})

describe('clamp', () => {
  it('limits to the range', () => {
    expect(clamp(-3, 0, 500)).toBe(0)
    expect(clamp(600, 0, 500)).toBe(500)
    expect(clamp(20, 0, 500)).toBe(20)
  })
})
