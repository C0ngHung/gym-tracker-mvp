import type { Equipment } from '@/types/exercise.types'

/** Label for the weight stepper. Bodyweight lifts log the ADDED load (0 is valid). */
export function loadLabelVi(equipment: Equipment): { label: string; unit: string } {
  switch (equipment) {
    case 'bodyweight':
    case 'weighted_bodyweight':
      return { label: 'Tạ thêm', unit: 'kg' }
    case 'dumbbell':
      return { label: 'Tạ mỗi bên', unit: 'kg' }
    default:
      return { label: 'Tạ', unit: 'kg' }
  }
}

/** Stepper increment: small plates for dumbbells and weighted bodyweight, 2.5 kg elsewhere. */
export function loadStepKg(equipment: Equipment): number {
  switch (equipment) {
    case 'dumbbell':
      return 1
    case 'weighted_bodyweight':
      return 1.25
    default:
      return 2.5
  }
}

/** With no history, bodyweight lifts start at 0 kg added; everything else needs the user's number. */
export function defaultKgWithoutHistory(equipment: Equipment): number | null {
  return equipment === 'bodyweight' || equipment === 'weighted_bodyweight' ? 0 : null
}
