import { describe, expect, it } from 'vitest'
import type { Session, SetLog } from '@/types/log.schema'
import { CORE_LIFTS, chartMetric, topSetsByExercise } from './core-lifts'

const session = (id: string, date: string, status: Session['status'] = 'done') => ({ id, date, status })
const log = (sessionId: string, exerciseId: string, setIndex: number, kg: number, reps: number): SetLog => ({
  id: `${sessionId}-${exerciseId}-${setIndex}`,
  sessionId,
  exerciseId,
  setIndex,
  kg,
  reps,
  rir: 2,
  completedAt: '2026-11-30T10:00:00.000Z',
})

describe('topSetsByExercise', () => {
  const sessions = [session('a', '2026-11-09'), session('b', '2026-11-16'), session('c', '2026-11-23', 'in_progress')]

  it('takes the heaviest set per session, ties broken by reps, oldest first', () => {
    const logs = [
      log('b', 'incline-db-press', 0, 27.5, 8),
      log('a', 'incline-db-press', 0, 25, 10),
      log('a', 'incline-db-press', 1, 27.5, 7),
      log('a', 'incline-db-press', 2, 27.5, 9),
      log('b', 'incline-db-press', 1, 27.5, 10),
    ]
    expect(topSetsByExercise('incline-db-press', logs, sessions)).toEqual([
      { sessionId: 'a', date: '2026-11-09', kg: 27.5, reps: 9 },
      { sessionId: 'b', date: '2026-11-16', kg: 27.5, reps: 10 },
    ])
  })

  it('ignores unfinished sessions and other exercises', () => {
    const logs = [log('c', 'incline-db-press', 0, 99, 9), log('a', 'hammer-curl', 0, 14, 12)]
    expect(topSetsByExercise('incline-db-press', logs, sessions)).toEqual([])
  })
})

describe('chartMetric', () => {
  it('charts kg when load was added, reps for plain bodyweight', () => {
    expect(chartMetric([{ sessionId: 'a', date: 'x', kg: 0, reps: 8 }])).toBe('reps')
    expect(chartMetric([{ sessionId: 'a', date: 'x', kg: 0, reps: 8 }, { sessionId: 'b', date: 'y', kg: 5, reps: 6 }])).toBe('kg')
  })
})

describe('CORE_LIFTS', () => {
  it('keeps squat/hack squat and RDL variants as separate series', () => {
    expect(CORE_LIFTS.find((lift) => lift.id === 'squat')?.exerciseIds).toEqual(['barbell-back-squat', 'hack-squat'])
    expect(CORE_LIFTS.find((lift) => lift.id === 'rdl')?.exerciseIds).toEqual(['dumbbell-rdl', 'barbell-rdl'])
    expect(CORE_LIFTS.map((lift) => lift.id)).toEqual(['incline-db-press', 'weighted-pull-up', 'squat', 'rdl'])
  })
})
