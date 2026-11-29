import { describe, expect, it } from 'vitest'
import { currentWeekHintVi, formatSigned, trendMessageVi } from './trendText'

describe('formatSigned', () => {
  it('uses explicit signs and a real minus', () => {
    expect(formatSigned(0.25)).toBe('+0.25')
    expect(formatSigned(-0.4)).toBe('−0.4')
    expect(formatSigned(0)).toBe('0')
  })
})

describe('trendMessageVi', () => {
  it('spells out the kcal rules from the program', () => {
    expect(trendMessageVi({ kind: 'too-fast', rateKgPerWeek: 0.7, adjustKcalPerDay: -150 }).detail).toContain('giảm nhẹ 150 kcal/ngày')
    expect(trendMessageVi({ kind: 'flat', gainKg: 0.05, adjustKcalPerDay: { min: 150, max: 200 } }).detail).toContain('150–200 kcal/ngày')
  })

  it('never mentions kcal changes for insufficient data, slow or slightly-fast readings', () => {
    const verdicts = [
      { kind: 'insufficient', reason: 'no-qualified-week' },
      { kind: 'insufficient', reason: 'no-previous-week' },
      { kind: 'slow', rateKgPerWeek: 0.1 },
      { kind: 'slightly-fast', rateKgPerWeek: 0.4 },
      { kind: 'on-target', rateKgPerWeek: 0.25 },
    ] as const
    for (const verdict of verdicts) {
      const text = `${trendMessageVi(verdict).title} ${trendMessageVi(verdict).detail}`
      expect(text).not.toMatch(/(tăng thêm|giảm nhẹ) \d+/)
    }
  })

  it('only the on-target reading earns the accent tone', () => {
    expect(trendMessageVi({ kind: 'on-target', rateKgPerWeek: 0.25 }).tone).toBe('ok')
    expect(trendMessageVi({ kind: 'slow', rateKgPerWeek: 0.1 }).tone).toBe('info')
  })
})

describe('currentWeekHintVi', () => {
  it('tells how many more weigh-ins are needed', () => {
    expect(currentWeekHintVi({ weekStart: '2026-11-30', entries: 1, needed: 2 })).toBe(
      'Tuần này: 1/3 lần cân — cân thêm 2 lần để có khuyến nghị.',
    )
    expect(currentWeekHintVi({ weekStart: '2026-11-30', entries: 3, needed: 0 })).toBe('Tuần này đã đủ 3 lần cân ✓')
  })
})
