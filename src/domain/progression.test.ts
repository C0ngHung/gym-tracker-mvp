import { describe, expect, it } from 'vitest'
import { evaluateProgression, incrementFor, requiredSetCount } from './progression'
import type { Side } from '@/types/log.schema'

type S = { setIndex: number; kg: number; reps: number; side?: Side }

const sets = (kg: number, reps: number[]): S[] => reps.map((rep, setIndex) => ({ setIndex, kg, reps: rep }))

const base = { plannedSets: 4, repMax: 10, perSide: false, equipment: 'dumbbell' } as const

describe('requiredSetCount', () => {
  it('needs the first 3 of 4+ sets, otherwise every set', () => {
    expect(requiredSetCount(4)).toBe(3)
    expect(requiredSetCount(5)).toBe(3)
    expect(requiredSetCount(3)).toBe(3)
    expect(requiredSetCount(2)).toBe(2)
  })
})

describe('evaluateProgression', () => {
  it('qualifies when all sets hit the top of the range', () => {
    expect(evaluateProgression({ ...base, sets: sets(27.5, [10, 10, 10, 10]) })).toEqual({
      eligible: true,
      workingKg: 27.5,
      increment: { kind: 'kg', minKg: 1, maxKg: 2, perHand: true },
    })
  })

  it('qualifies on the first 3 of 4 sets even if the 4th falls short', () => {
    expect(evaluateProgression({ ...base, sets: sets(27.5, [10, 10, 10, 8]) }).eligible).toBe(true)
  })

  it('does not qualify when one of the first 3 sets misses the top', () => {
    expect(evaluateProgression({ ...base, sets: sets(27.5, [10, 9, 10, 10]) }).eligible).toBe(false)
  })

  it('requires every set for 3-set slots', () => {
    const three = { ...base, plannedSets: 3, repMax: 12, equipment: 'cable' } as const
    expect(evaluateProgression({ ...three, sets: sets(30, [12, 12, 12]) }).eligible).toBe(true)
    expect(evaluateProgression({ ...three, sets: sets(30, [12, 12, 11]) }).eligible).toBe(false)
  })

  it('does not qualify when required sets are missing (stopped early)', () => {
    expect(evaluateProgression({ ...base, sets: sets(27.5, [10, 10]) }).eligible).toBe(false)
    expect(evaluateProgression({ ...base, sets: [] }).eligible).toBe(false)
  })

  it('ignores drop sets: lighter sets cannot trigger a false increase', () => {
    // Heaviest weight is 30 kg but only set 1 was done there; the rest were lighter drops.
    const dropSets: S[] = [
      { setIndex: 0, kg: 30, reps: 10 },
      { setIndex: 1, kg: 25, reps: 10 },
      { setIndex: 2, kg: 25, reps: 10 },
      { setIndex: 3, kg: 25, reps: 10 },
    ]
    expect(evaluateProgression({ ...base, sets: dropSets }).eligible).toBe(false)
  })

  it('still qualifies with a trailing drop set after 3 clean sets at the working weight', () => {
    const withDrop: S[] = [...sets(30, [10, 10, 10]), { setIndex: 3, kg: 25, reps: 12 }]
    expect(evaluateProgression({ ...base, sets: withDrop })).toMatchObject({ eligible: true, workingKg: 30 })
  })

  it('treats kg = 0 as a valid working weight (bodyweight pull-ups)', () => {
    const pullUps = { plannedSets: 3, repMax: 10, perSide: false, equipment: 'weighted_bodyweight' } as const
    expect(evaluateProgression({ ...pullUps, sets: sets(0, [10, 10, 10]) })).toEqual({
      eligible: true,
      workingKg: 0,
      increment: { kind: 'kg', minKg: 1.25, maxKg: 2.5, perHand: false },
    })
  })

  describe('unilateral lifts', () => {
    const unilateral = { plannedSets: 3, repMax: 10, perSide: true, equipment: 'dumbbell' } as const
    const bothSides = (leftReps: number[], rightReps: number[], kg = 12): S[] => [
      ...leftReps.map((reps, setIndex) => ({ setIndex, kg, reps, side: 'left' as const })),
      ...rightReps.map((reps, setIndex) => ({ setIndex, kg, reps, side: 'right' as const })),
    ]

    it('requires BOTH sides to qualify', () => {
      expect(evaluateProgression({ ...unilateral, sets: bothSides([10, 10, 10], [10, 10, 10]) }).eligible).toBe(true)
      expect(evaluateProgression({ ...unilateral, sets: bothSides([10, 10, 10], [10, 9, 10]) }).eligible).toBe(false)
    })

    it('does not qualify when one side was never logged', () => {
      expect(evaluateProgression({ ...unilateral, sets: bothSides([10, 10, 10], []) }).eligible).toBe(false)
    })
  })

  it('has no advice for equipment that is not load-tracked', () => {
    expect(evaluateProgression({ ...base, equipment: 'mobility', sets: sets(0, [10, 10, 10, 10]) }).eligible).toBe(false)
  })
})

describe('incrementFor', () => {
  it('picks the smallest increment per equipment', () => {
    expect(incrementFor('dumbbell')).toEqual({ kind: 'kg', minKg: 1, maxKg: 2, perHand: true })
    for (const equipment of ['barbell', 'smith', 'machine', 'cable'] as const) {
      expect(incrementFor(equipment)).toEqual({ kind: 'kg', minKg: 2.5, maxKg: 2.5, perHand: false })
    }
    expect(incrementFor('bodyweight')).toEqual({ kind: 'reps' })
    expect(incrementFor('cardio')).toBeNull()
  })
})
