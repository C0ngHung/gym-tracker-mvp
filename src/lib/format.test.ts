import { describe, expect, it } from 'vitest'
import { formatClock, formatKg, formatRange, formatRest, formatSetsReps } from './format'

describe('formatRange', () => {
  it('collapses min === max', () => {
    expect(formatRange({ min: 10, max: 10 })).toBe('10')
    expect(formatRange({ min: 8, max: 10 })).toBe('8–10')
    expect(formatRange({ min: 1, max: 1 }, '/chân')).toBe('1/chân')
  })
})

describe('formatSetsReps', () => {
  it('renders per-side sets the way the program writes them', () => {
    expect(formatSetsReps(3, { min: 10, max: 10 }, 'leg')).toBe('3 x 10/chân')
    expect(formatSetsReps(3, { min: 10, max: 12 }, 'arm')).toBe('3 x 10–12/tay')
    expect(formatSetsReps(4, { min: 8, max: 10 })).toBe('4 x 8–10')
  })
})

describe('formatRest', () => {
  it.each([
    [{ min: 90, max: 90 }, '90s'],
    [{ min: 45, max: 45 }, '45s'],
    [{ min: 60, max: 75 }, '60–75s'],
    [{ min: 75, max: 90 }, '75–90s'],
    [{ min: 90, max: 120 }, '90s–2p'],
    [{ min: 120, max: 150 }, '2–2.5p'],
    [{ min: 150, max: 180 }, '2.5–3p'],
    [{ min: 180, max: 180 }, '3p'],
    [{ min: 150, max: 150 }, '2.5p'],
  ])('%j -> %s', (range, expected) => {
    expect(formatRest(range)).toBe(expected)
  })
})

describe('formatClock / formatKg', () => {
  it('formats m:ss', () => {
    expect(formatClock(150)).toBe('2:30')
    expect(formatClock(9)).toBe('0:09')
    expect(formatClock(-4)).toBe('0:00')
  })

  it('formats kg without float noise', () => {
    expect(formatKg(27.5)).toBe('27.5 kg')
    expect(formatKg(60)).toBe('60 kg')
  })
})
