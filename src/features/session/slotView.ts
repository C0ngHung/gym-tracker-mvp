import { getExercise } from '@/data/catalog'
import type { Exercise, ExerciseOption, PrescriptionSlot, Range } from '@/types/exercise.types'
import type { SetLog, Side } from '@/types/log.schema'

/** A slot with its chosen variant resolved and option overrides applied over the slot defaults. */
export type SlotView = {
  slot: PrescriptionSlot
  option: ExerciseOption
  exercise: Exercise
  repRange: Range
  restSec: Range
  rir: Range
}

export function resolveSlot(slot: PrescriptionSlot, variantChoices: Readonly<Record<string, string>>): SlotView {
  const chosenId = variantChoices[slot.slot]
  const option =
    slot.options.find((candidate) => candidate.exerciseId === chosenId) ??
    slot.options.find((candidate) => candidate.recommended) ??
    slot.options[0]
  if (!option) throw new Error(`Slot ${slot.slot} has no options`)
  return {
    slot,
    option,
    exercise: getExercise(option.exerciseId),
    repRange: option.repRange ?? slot.repRange,
    restSec: option.restSec ?? slot.restSec,
    rir: option.rir ?? slot.rir,
  }
}

export type SetRef = { setIndex: number; side?: Side }

export function otherSide(side: Side): Side {
  return side === 'left' ? 'right' : 'left'
}

/** Sets in the order they are performed. Per-side slots do the weak side first, then the other. */
export function buildSetSequence(sets: number, perSide: boolean, weakSide: Side): SetRef[] {
  const sequence: SetRef[] = []
  for (let setIndex = 0; setIndex < sets; setIndex++) {
    if (perSide) {
      sequence.push({ setIndex, side: weakSide }, { setIndex, side: otherSide(weakSide) })
    } else {
      sequence.push({ setIndex })
    }
  }
  return sequence
}

export function findLog(
  logs: readonly SetLog[],
  exerciseId: string,
  setIndex: number,
  side?: Side,
): SetLog | undefined {
  return logs.find((log) => log.exerciseId === exerciseId && log.setIndex === setIndex && log.side === side)
}

export type SlotGroup = { kind: 'single'; slot: PrescriptionSlot } | { kind: 'superset'; a: PrescriptionSlot; b: PrescriptionSlot }

/** Pairs the 7A/7B slots into one superset group; everything else stands alone. */
export function groupSlots(slots: readonly PrescriptionSlot[]): SlotGroup[] {
  const groups: SlotGroup[] = []
  for (const slot of slots) {
    if (slot.slot === '7B' && slot.supersetPair) continue // consumed with its 7A
    if (slot.slot === '7A' && slot.supersetPair) {
      const partner = slots.find((candidate) => candidate.slot === '7B' && candidate.supersetPair === slot.supersetPair)
      if (partner) {
        groups.push({ kind: 'superset', a: slot, b: partner })
        continue
      }
    }
    groups.push({ kind: 'single', slot })
  }
  return groups
}

/** "Lần trước: 27.5×10 · 27.5×9" (per side: "T 10×9 · P 10×10"). */
export function previousSummary(sets: readonly Pick<SetLog, 'setIndex' | 'side' | 'kg' | 'reps'>[]): string {
  const sideTag = { left: 'T', right: 'P' } as const
  return [...sets]
    .sort((a, b) => a.setIndex - b.setIndex || (a.side ?? '').localeCompare(b.side ?? ''))
    .map((set) => `${set.side ? `${sideTag[set.side]} ` : ''}${set.kg}×${set.reps}`)
    .join(' · ')
}
