import { describe, expect, it } from 'vitest'
import { pickPrefill } from './prefill'

const last = [
  { setIndex: 0, kg: 27.5, reps: 10, rir: 2 },
  { setIndex: 1, kg: 27.5, reps: 9, rir: 2 },
  { setIndex: 2, kg: 25, reps: 8, rir: 1 },
]

describe('pickPrefill', () => {
  it("takes each set's values from the same set number last session", () => {
    expect(pickPrefill(last, 0)).toEqual({ kg: 27.5, reps: 10, rir: 2 })
    expect(pickPrefill(last, 1)).toEqual({ kg: 27.5, reps: 9, rir: 2 })
    expect(pickPrefill(last, 2)).toEqual({ kg: 25, reps: 8, rir: 1 })
  })

  it('falls back to the last previous set when last session had fewer sets', () => {
    expect(pickPrefill(last, 3)).toEqual({ kg: 25, reps: 8, rir: 1 })
  })

  it('matches by side for unilateral lifts', () => {
    const sided = [
      { setIndex: 0, side: 'left' as const, kg: 10, reps: 9, rir: 2 },
      { setIndex: 0, side: 'right' as const, kg: 10, reps: 10, rir: 1 },
    ]
    expect(pickPrefill(sided, 0, 'left')).toEqual({ kg: 10, reps: 9, rir: 2 })
    expect(pickPrefill(sided, 0, 'right')).toEqual({ kg: 10, reps: 10, rir: 1 })
  })

  it('returns null without history', () => {
    expect(pickPrefill([], 0)).toBeNull()
    expect(pickPrefill(last, 0, 'left')).toBeNull()
  })
})
