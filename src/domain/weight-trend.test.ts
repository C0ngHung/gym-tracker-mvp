import { describe, expect, it } from 'vitest'
import { evaluateWeightTrend, summarizeWeeks, weekStartOf, type WeightEntry } from './weight-trend'

// Weeks (Mon): W1 2026-11-02, W2 2026-11-09, W3 2026-11-16, W4 2026-11-23, W5 2026-11-30.
const TODAY = new Date(2026, 11, 2) // Wed 2 Dec 2026, in week W5

const week = (monday: string, kgs: number[]): WeightEntry[] =>
  kgs.map((kg, index) => {
    const [y = 0, m = 1, d = 1] = monday.split('-').map(Number)
    const date = new Date(y, m - 1, d + index * 2) // Mon, Wed, Fri …
    return {
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      kg,
    }
  })

describe('summarizeWeeks', () => {
  it('averages per ISO week (Mon–Sun) and flags weeks with fewer than 3 weigh-ins', () => {
    const entries = [...week('2026-11-23', [59.8, 60.0, 60.2]), ...week('2026-11-30', [60.4, 60.6])]
    expect(summarizeWeeks(entries)).toEqual([
      { weekStart: '2026-11-23', entries: 3, averageKg: 60, enough: true },
      { weekStart: '2026-11-30', entries: 2, averageKg: 60.5, enough: false },
    ])
  })

  it('puts Sunday in the week that started the previous Monday', () => {
    expect(weekStartOf('2026-11-29')).toBe('2026-11-23') // Sunday
    expect(weekStartOf('2026-11-30')).toBe('2026-11-30') // Monday
    const entries = [
      { date: '2026-11-29', kg: 60 }, // Sunday -> W4
      { date: '2026-11-30', kg: 61 }, // Monday -> W5
    ]
    expect(summarizeWeeks(entries).map((w) => w.weekStart)).toEqual(['2026-11-23', '2026-11-30'])
  })
})

describe('evaluateWeightTrend — verdicts', () => {
  it('on target at +0.2–0.3 kg/week', () => {
    const entries = [...week('2026-11-16', [60, 60, 60]), ...week('2026-11-23', [60.25, 60.25, 60.25])]
    const { verdict } = evaluateWeightTrend(entries, TODAY)
    expect(verdict).toEqual({ kind: 'on-target', rateKgPerWeek: 0.25 })
  })

  it('recommends -150 kcal/day above 0.5 kg/week', () => {
    const entries = [...week('2026-11-16', [60, 60, 60]), ...week('2026-11-23', [60.7, 60.7, 60.7])]
    expect(evaluateWeightTrend(entries, TODAY).verdict).toEqual({
      kind: 'too-fast',
      rateKgPerWeek: 0.7,
      adjustKcalPerDay: -150,
    })
  })

  it('exactly 0.5 kg/week is not "too fast"', () => {
    const entries = [...week('2026-11-16', [60, 60, 60]), ...week('2026-11-23', [60.5, 60.5, 60.5])]
    expect(evaluateWeightTrend(entries, TODAY).verdict.kind).toBe('slightly-fast')
  })

  it('recommends +150–200 kcal/day when flat across 2 weeks', () => {
    const entries = [
      ...week('2026-11-09', [60, 60, 60]),
      ...week('2026-11-16', [60.05, 60.05, 60.05]),
      ...week('2026-11-23', [60.05, 60.05, 60.05]),
    ]
    expect(evaluateWeightTrend(entries, TODAY).verdict).toEqual({
      kind: 'flat',
      gainKg: 0.05,
      adjustKcalPerDay: { min: 150, max: 200 },
    })
  })

  it('does not call a steady 0.15 kg/week gain flat', () => {
    const entries = [
      ...week('2026-11-09', [60, 60, 60]),
      ...week('2026-11-16', [60.15, 60.15, 60.15]),
      ...week('2026-11-23', [60.3, 60.3, 60.3]),
    ]
    // 0.3 kg over 2 weeks is not flat (that needs < 0.1); it is simply slower than the 0.2 target.
    expect(evaluateWeightTrend(entries, TODAY).verdict).toEqual({ kind: 'slow', rateKgPerWeek: 0.15 })
  })

  it('classifies slow and losing without a calorie change', () => {
    const slow = [...week('2026-11-16', [60, 60, 60]), ...week('2026-11-23', [60.1, 60.1, 60.1])]
    expect(evaluateWeightTrend(slow, TODAY).verdict).toEqual({ kind: 'slow', rateKgPerWeek: 0.1 })
    const losing = [...week('2026-11-16', [60, 60, 60]), ...week('2026-11-23', [59.6, 59.6, 59.6])]
    expect(evaluateWeightTrend(losing, TODAY).verdict).toEqual({ kind: 'losing', rateKgPerWeek: -0.4 })
  })
})

describe('evaluateWeightTrend — sparse-week guardrail (< 3 weigh-ins never changes calories)', () => {
  it('a too-fast jump from a sparse week gives no recommendation', () => {
    const entries = [...week('2026-11-16', [60, 60, 60]), ...week('2026-11-23', [61.5, 61.5])] // only 2 entries
    const { verdict, basis } = evaluateWeightTrend(entries, TODAY)
    expect(basis?.weekStart).toBe('2026-11-16') // the sparse week is ignored as a basis
    expect(verdict).toEqual({ kind: 'insufficient', reason: 'no-previous-week' })
  })

  it('a flat reading is not issued when one of the three weeks is sparse', () => {
    const entries = [
      ...week('2026-11-09', [60, 60, 60]),
      ...week('2026-11-16', [60, 60]), // sparse middle week
      ...week('2026-11-23', [60, 60, 60]),
    ]
    const { verdict } = evaluateWeightTrend(entries, TODAY)
    expect(verdict.kind).toBe('insufficient')
  })

  it('needs consecutive weeks: a gap week means no comparison', () => {
    const entries = [...week('2026-11-02', [60, 60, 60]), ...week('2026-11-23', [60.9, 60.9, 60.9])]
    expect(evaluateWeightTrend(entries, TODAY).verdict).toEqual({ kind: 'insufficient', reason: 'no-previous-week' })
  })

  it('no qualified week at all', () => {
    const { verdict, basis } = evaluateWeightTrend(week('2026-11-30', [60, 60]), TODAY)
    expect(verdict).toEqual({ kind: 'insufficient', reason: 'no-qualified-week' })
    expect(basis).toBeNull()
    expect(evaluateWeightTrend([], TODAY).verdict.kind).toBe('insufficient')
  })

  it('reports how many more weigh-ins this week needs', () => {
    expect(evaluateWeightTrend(week('2026-11-30', [60]), TODAY).currentWeek).toEqual({
      weekStart: '2026-11-30',
      entries: 1,
      needed: 2,
    })
    expect(evaluateWeightTrend(week('2026-11-30', [60, 60, 60]), TODAY).currentWeek.needed).toBe(0)
    expect(evaluateWeightTrend([], TODAY).currentWeek.needed).toBe(3)
  })
})
