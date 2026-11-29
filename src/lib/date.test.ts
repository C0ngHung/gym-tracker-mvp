import { describe, expect, it } from 'vitest'
import { addDays, formatDayMonth, formatFullDate, isoWeekday, parseLocalDate, startOfIsoWeek, toLocalDateString } from './date'

describe('date helpers', () => {
  it('formats and parses local dates symmetrically', () => {
    const date = new Date(2026, 10, 30, 23, 45)
    expect(toLocalDateString(date)).toBe('2026-11-30')
    expect(toLocalDateString(parseLocalDate('2026-11-30'))).toBe('2026-11-30')
  })

  it('maps weekdays to ISO (Mon=1 … Sun=7)', () => {
    expect(isoWeekday(new Date(2026, 10, 30))).toBe(1) // Monday
    expect(isoWeekday(new Date(2026, 11, 6))).toBe(7) // Sunday
    expect(isoWeekday(new Date(2026, 11, 5))).toBe(6) // Saturday
  })

  it('finds the Monday that starts the ISO week', () => {
    expect(toLocalDateString(startOfIsoWeek(new Date(2026, 11, 6)))).toBe('2026-11-30') // Sunday -> prior Monday
    expect(toLocalDateString(startOfIsoWeek(new Date(2026, 11, 2)))).toBe('2026-11-30')
    expect(toLocalDateString(startOfIsoWeek(new Date(2026, 10, 30)))).toBe('2026-11-30')
  })

  it('formats display dates with Intl (vi-VN)', () => {
    expect(formatDayMonth(new Date(2026, 10, 30))).toBe('30/11')
    expect(formatDayMonth(new Date(2026, 0, 5))).toBe('5/1')
    expect(formatFullDate('2026-12-02')).toBe('02/12/2026')
  })

  it('adds days across month boundaries', () => {
    expect(toLocalDateString(addDays(new Date(2026, 10, 30), 2))).toBe('2026-12-02')
    expect(toLocalDateString(addDays(new Date(2026, 11, 1), -1))).toBe('2026-11-30')
  })
})
