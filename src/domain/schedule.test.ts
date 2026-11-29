import { describe, expect, it } from 'vitest'
import { toLocalDateString } from '@/lib/date'
import type { SessionTemplateId } from '@/types/exercise.types'
import {
  buildWeekPlan,
  getTodaySuggestion,
  isTrainingDay,
  lastCompletedTemplate,
  nextTemplateInRotation,
  nextTrainingDate,
  plannedSessionForDay,
  wouldExceedConsecutiveDays,
  type HistoryEntry,
} from './schedule'

// Week of Mon 30 Nov 2026 … Sun 6 Dec 2026.
const day = (n: number) => new Date(2026, 10, 30 + n) // n = 0 (Mon) … 6 (Sun)
const key = (n: number) => toLocalDateString(day(n))
const entry = (n: number, templateId: SessionTemplateId): HistoryEntry => ({
  date: key(n),
  templateId,
  startedAt: `${key(n)}T11:00:00.000Z`,
})

describe('rotation', () => {
  it('cycles Upper A -> Lower A -> Upper B -> Lower B -> Upper A', () => {
    expect(nextTemplateInRotation(undefined)).toBe('upper-a')
    expect(nextTemplateInRotation('upper-a')).toBe('lower-a')
    expect(nextTemplateInRotation('lower-a')).toBe('upper-b')
    expect(nextTemplateInRotation('upper-b')).toBe('lower-b')
    expect(nextTemplateInRotation('lower-b')).toBe('upper-a')
  })

  it('uses the most recently started session as the last completed', () => {
    const history = [entry(0, 'upper-a'), entry(3, 'upper-b'), entry(1, 'lower-a')]
    expect(lastCompletedTemplate(history)).toBe('upper-b')
  })
})

describe('standard schedule (lịch chuẩn)', () => {
  it('maps weekdays to sessions: T2 UA, T3 LA, T4 rest, T5 UB, T6 LB, T7/CN rest', () => {
    const planned = ([1, 2, 3, 4, 5, 6, 7] as const).map((weekday) => plannedSessionForDay('standard', weekday, 'upper-a'))
    expect(planned).toEqual(['upper-a', 'lower-a', null, 'upper-b', 'lower-b', null, null])
  })

  it('flags Saturday and Sunday as light-walk days, Wednesday as plain rest', () => {
    const wed = getTodaySuggestion({ mode: 'standard', today: day(2), history: [] })
    const sat = getTodaySuggestion({ mode: 'standard', today: day(5), history: [] })
    expect(wed).toMatchObject({ planned: null, isTrainingDay: false, walkDay: false })
    expect(sat).toMatchObject({ planned: null, isTrainingDay: false, walkDay: true })
  })

  it('shows no mismatch when sessions are done in order', () => {
    const history = [entry(0, 'upper-a')]
    const tuesday = getTodaySuggestion({ mode: 'standard', today: day(1), history })
    expect(tuesday).toMatchObject({ planned: 'lower-a', rotationNext: 'lower-a', mismatch: false })
  })

  it('keeps the weekday plan but flags a mismatch after a missed session', () => {
    // Monday's Upper A was skipped; the last completed session was last Friday's Lower B.
    const history = [{ date: '2026-11-27', templateId: 'lower-b' as const, startedAt: '2026-11-27T11:00:00.000Z' }]
    const tuesday = getTodaySuggestion({ mode: 'standard', today: day(1), history })
    expect(tuesday).toMatchObject({ planned: 'lower-a', rotationNext: 'upper-a', mismatch: true })
  })
})

describe('flexible schedule (lịch linh hoạt)', () => {
  it('trains Mon, Wed, Fri, Sun only', () => {
    expect(([1, 2, 3, 4, 5, 6, 7] as const).map((weekday) => isTrainingDay('flexible', weekday))).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
      true,
    ])
  })

  it('assigns the next session in rotation, keeping the 4-session order', () => {
    const history = [entry(0, 'upper-a')]
    const wednesday = getTodaySuggestion({ mode: 'flexible', today: day(2), history })
    expect(wednesday).toMatchObject({ planned: 'lower-a', rotationNext: 'lower-a', mismatch: false })
  })

  it('has no session on off days', () => {
    expect(getTodaySuggestion({ mode: 'flexible', today: day(1), history: [] })).toMatchObject({ planned: null })
  })
})

describe('consecutive-days rule (never more than 2 in a row)', () => {
  it('allows a 2nd consecutive day but flags the 3rd', () => {
    expect(wouldExceedConsecutiveDays([key(0)], key(1))).toBe(false)
    expect(wouldExceedConsecutiveDays([key(0), key(1)], key(2))).toBe(true)
  })

  it('is satisfied by a rest day in between', () => {
    expect(wouldExceedConsecutiveDays([key(0), key(1)], key(3))).toBe(false)
    expect(wouldExceedConsecutiveDays([key(0), key(2)], key(3))).toBe(false)
  })

  it('works across month boundaries', () => {
    expect(wouldExceedConsecutiveDays(['2026-11-29', '2026-11-30'], '2026-12-01')).toBe(true)
  })

  it('surfaces through getTodaySuggestion', () => {
    const history = [entry(0, 'upper-a'), entry(1, 'lower-a')]
    expect(getTodaySuggestion({ mode: 'flexible', today: day(2), history }).exceedsConsecutive).toBe(true)
  })
})

describe('getTodaySuggestion', () => {
  it('detects a session already done today', () => {
    const history = [entry(0, 'upper-a')]
    expect(getTodaySuggestion({ mode: 'standard', today: day(0), history }).alreadyTrainedToday).toBe(true)
    expect(getTodaySuggestion({ mode: 'standard', today: day(1), history }).alreadyTrainedToday).toBe(false)
  })
})

describe('nextTrainingDate', () => {
  it('finds the next training day after today', () => {
    expect(toLocalDateString(nextTrainingDate('standard', day(0)))).toBe(key(1)) // Mon -> Tue
    expect(toLocalDateString(nextTrainingDate('standard', day(4)))).toBe(key(7)) // Fri -> next Mon
    expect(toLocalDateString(nextTrainingDate('flexible', day(0)))).toBe(key(2)) // Mon -> Wed
  })
})

describe('buildWeekPlan', () => {
  it('standard: marks done days, planned days ahead, rest and walk days', () => {
    const history = [entry(0, 'upper-a')]
    const week = buildWeekPlan({ mode: 'standard', today: day(1), history })
    expect(week.map((d) => `${d.kind}:${d.templateId ?? '-'}`)).toEqual([
      'done:upper-a',
      'planned:lower-a',
      'rest:-',
      'planned:upper-b',
      'planned:lower-b',
      'rest:-',
      'rest:-',
    ])
    expect(week.map((d) => d.walk)).toEqual([false, false, false, false, false, true, true])
    expect(week.filter((d) => d.isToday).map((d) => d.date)).toEqual([key(1)])
  })

  it('marks a past training day without a session as missed', () => {
    const week = buildWeekPlan({ mode: 'standard', today: day(2), history: [] })
    expect(week[0]).toMatchObject({ kind: 'missed' })
    expect(week[1]).toMatchObject({ kind: 'missed' })
  })

  it('flexible: spreads the rotation over the remaining Mon/Wed/Fri/Sun', () => {
    const history = [entry(0, 'upper-a')]
    const week = buildWeekPlan({ mode: 'flexible', today: day(1), history })
    expect(week.map((d) => `${d.kind}:${d.templateId ?? '-'}`)).toEqual([
      'done:upper-a',
      'rest:-',
      'planned:lower-a',
      'rest:-',
      'planned:upper-b',
      'rest:-',
      'planned:lower-b',
    ])
  })
})
