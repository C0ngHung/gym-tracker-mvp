import type { Equipment } from '@/types/exercise.types'
import type { Side } from '@/types/log.schema'

type LoggedSet = { setIndex: number; side?: Side | undefined; kg: number; reps: number }

export type ProgressionInput = {
  /** Working sets from one session for one exercise (warm-ups are never logged). */
  sets: readonly LoggedSet[]
  /** Working sets planned per exercise (per side for unilateral slots). */
  plannedSets: number
  /** Top of the rep range, e.g. 10 for 8–10. */
  repMax: number
  perSide: boolean
  equipment: Equipment
}

export type IncrementSuggestion =
  | { kind: 'kg'; minKg: number; maxKg: number; perHand: boolean }
  | { kind: 'reps' }

export type ProgressionAdvice = { eligible: false } | { eligible: true; workingKg: number; increment: IncrementSuggestion }

/** Smallest sensible jump: +1–2 kg per hand for dumbbells, +2.5 kg for barbell/machine/cable. */
export function incrementFor(equipment: Equipment): IncrementSuggestion | null {
  switch (equipment) {
    case 'dumbbell':
      return { kind: 'kg', minKg: 1, maxKg: 2, perHand: true }
    case 'barbell':
    case 'smith':
    case 'machine':
    case 'cable':
      return { kind: 'kg', minKg: 2.5, maxKg: 2.5, perHand: false }
    case 'weighted_bodyweight':
      return { kind: 'kg', minKg: 1.25, maxKg: 2.5, perHand: false }
    case 'bodyweight':
      return { kind: 'reps' }
    default:
      return null
  }
}

/** Slots of 4+ sets only need the first 3 at the top of the range; shorter slots need every set. */
export function requiredSetCount(plannedSets: number): number {
  return plannedSets >= 4 ? 3 : plannedSets
}

function qualifies(sets: readonly LoggedSet[], required: number, repMax: number): { ok: boolean; workingKg: number } {
  if (sets.length === 0) return { ok: false, workingKg: 0 }
  // Working weight = the heaviest load used. Lighter sets (drop sets, back-offs) can never count.
  const workingKg = Math.max(...sets.map((set) => set.kg))
  for (let setIndex = 0; setIndex < required; setIndex++) {
    const logged = sets.find((set) => set.setIndex === setIndex)
    if (!logged || logged.kg !== workingKg || logged.reps < repMax) return { ok: false, workingKg }
  }
  return { ok: true, workingKg }
}

/**
 * Double progression: stay at the same load until the required sets all hit the top of the rep
 * range cleanly at the working weight, then suggest the smallest increment.
 */
export function evaluateProgression({ sets, plannedSets, repMax, perSide, equipment }: ProgressionInput): ProgressionAdvice {
  const increment = incrementFor(equipment)
  if (!increment || plannedSets <= 0) return { eligible: false }
  const required = requiredSetCount(plannedSets)

  const groups = perSide
    ? [sets.filter((set) => set.side === 'left'), sets.filter((set) => set.side === 'right')]
    : [sets]
  const results = groups.map((group) => qualifies(group, required, repMax))
  if (!results.every((result) => result.ok)) return { eligible: false }

  return { eligible: true, workingKg: Math.max(...results.map((result) => result.workingKg)), increment }
}
