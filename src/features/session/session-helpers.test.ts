import { describe, expect, it } from 'vitest'
import { defaultKgWithoutHistory, loadLabelVi, loadStepKg } from './loadInput'
import { progressionLabelVi } from './progressionText'

describe('progressionLabelVi', () => {
  it('shows the smallest increment and the new target', () => {
    expect(progressionLabelVi(27.5, { kind: 'kg', minKg: 2.5, maxKg: 2.5, perHand: false })).toBe('+2.5 kg → 30 kg')
    expect(progressionLabelVi(27.5, { kind: 'kg', minKg: 1, maxKg: 2, perHand: true })).toBe('+1–2 kg/bên → 28.5–29.5 kg')
    expect(progressionLabelVi(0, { kind: 'kg', minKg: 1.25, maxKg: 2.5, perHand: false })).toBe('+1.25–2.5 kg → 1.25–2.5 kg')
    expect(progressionLabelVi(0, { kind: 'reps' })).toBe('Tăng reps hoặc độ khó')
  })
})

describe('load input rules', () => {
  it('labels bodyweight lifts as added load and defaults them to 0 kg', () => {
    expect(loadLabelVi('weighted_bodyweight').label).toBe('Tạ thêm')
    expect(defaultKgWithoutHistory('weighted_bodyweight')).toBe(0)
    expect(defaultKgWithoutHistory('bodyweight')).toBe(0)
  })

  it('requires the user to enter a weight for loaded lifts', () => {
    expect(defaultKgWithoutHistory('dumbbell')).toBeNull()
    expect(defaultKgWithoutHistory('machine')).toBeNull()
  })

  it('uses small steps for dumbbells and weighted bodyweight, 2.5 kg otherwise', () => {
    expect(loadStepKg('dumbbell')).toBe(1)
    expect(loadStepKg('weighted_bodyweight')).toBe(1.25)
    expect(loadStepKg('barbell')).toBe(2.5)
    expect(loadStepKg('cable')).toBe(2.5)
  })
})
