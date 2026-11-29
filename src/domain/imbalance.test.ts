import { describe, expect, it } from 'vitest'
import type { SetLog, Side } from '@/types/log.schema'
import { summarizeImbalance } from './imbalance'

const done = (id: string, date: string) => ({ id, date, status: 'done' as const })
const log = (sessionId: string, setIndex: number, side: Side, kg: number, reps: number): SetLog => ({
  id: `${sessionId}-${setIndex}-${side}`,
  sessionId,
  exerciseId: 'bulgarian-split-squat',
  setIndex,
  side,
  kg,
  reps,
  rir: 1,
  completedAt: '2026-11-30T10:00:00.000Z',
})

describe('summarizeImbalance', () => {
  it('compares reps at the same load, set by set, and names the weaker side', () => {
    const logs = [
      log('a', 0, 'left', 10, 9),
      log('a', 0, 'right', 10, 10),
      log('a', 1, 'left', 10, 8),
      log('a', 1, 'right', 10, 10),
    ]
    const summary = summarizeImbalance('bulgarian-split-squat', logs, [done('a', '2026-11-23')])
    expect(summary.rows).toEqual([
      { sessionId: 'a', date: '2026-11-23', leftAvgReps: 8.5, rightAvgReps: 10, diffReps: 1.5, pairs: 2 },
    ])
    expect(summary).toMatchObject({ meanDiffReps: 1.5, weakerSide: 'left', percent: 15 })
  })

  it('averages the most recent sessions, newest first, capped by the limit', () => {
    const sessions = [done('a', '2026-11-09'), done('b', '2026-11-16'), done('c', '2026-11-23')]
    const logs = [
      ...['a', 'b', 'c'].flatMap((id, i) => [log(id, 0, 'left', 10, 10 - i), log(id, 0, 'right', 10, 10)]),
    ]
    const summary = summarizeImbalance('bulgarian-split-squat', logs, sessions, 2)
    expect(summary.rows.map((row) => row.date)).toEqual(['2026-11-23', '2026-11-16'])
    expect(summary.meanDiffReps).toBe(1.5) // (2 + 1) / 2
  })

  it('skips sessions where the two sides used different loads', () => {
    const logs = [log('a', 0, 'left', 10, 10), log('a', 0, 'right', 12, 10)]
    const summary = summarizeImbalance('bulgarian-split-squat', logs, [done('a', '2026-11-23')])
    expect(summary).toMatchObject({ rows: [], meanDiffReps: null, weakerSide: null, skippedDifferentLoad: 1 })
  })

  it('reports balance as no weaker side, and ignores single-sided or unfinished data', () => {
    const balanced = [log('a', 0, 'left', 10, 10), log('a', 0, 'right', 10, 10)]
    expect(summarizeImbalance('bulgarian-split-squat', balanced, [done('a', '2026-11-23')])).toMatchObject({
      meanDiffReps: 0,
      weakerSide: null,
      percent: 0,
    })
    expect(summarizeImbalance('bulgarian-split-squat', [log('a', 0, 'left', 10, 10)], [done('a', '2026-11-23')]).rows).toEqual([])
    expect(
      summarizeImbalance('bulgarian-split-squat', balanced, [{ id: 'a', date: '2026-11-23', status: 'in_progress' }]).rows,
    ).toEqual([])
  })

  it('names the right side when it is the weaker one', () => {
    const logs = [log('a', 0, 'left', 10, 10), log('a', 0, 'right', 10, 8)]
    expect(summarizeImbalance('bulgarian-split-squat', logs, [done('a', '2026-11-23')]).weakerSide).toBe('right')
  })
})
