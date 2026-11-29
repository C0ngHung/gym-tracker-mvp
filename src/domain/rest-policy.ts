import type { PrescriptionSlot, Range } from '@/types/exercise.types'
import { supersetRestAfter, type SupersetSlot } from './superset'

export type RestPlan = { durationSec: number }

export type SetCompletion = {
  slot: PrescriptionSlot
  /** Effective rest range (option override or slot default). */
  restSec: Range
  /** 0-based index of the set that was just completed. */
  setIndex: number
  /** For per-side slots: whether the other side of this same set is already logged. */
  otherSideDone: boolean
  /** The slot is the last one of the session. */
  isLastSlotOfSession: boolean
}

/**
 * Decides whether finishing a set starts the rest timer, and for how long.
 *  - per-side slots: no timer after the first side ("Đổi bên"); timer only once both sides are done
 *  - superset 7A/7B: 45s after 7A, 75s after 7B, nothing after the final 7B set
 *  - the very last set of the session never starts a timer
 *  - otherwise the lower bound of the rest range
 */
export function restAfterSet({ slot, restSec, setIndex, otherSideDone, isLastSlotOfSession }: SetCompletion): RestPlan | null {
  if (slot.perSide && !otherSideDone) return null

  if (slot.supersetPair) {
    // 7A's own rest is 45s and 7B's is 75s (templates.ts), so each slot passes its own value.
    const durationSec = supersetRestAfter(slot.slot as SupersetSlot, setIndex, slot.sets, slot.restSec.min, slot.restSec.min)
    return durationSec === null ? null : { durationSec }
  }

  if (isLastSlotOfSession && setIndex >= slot.sets - 1) return null
  return { durationSec: restSec.min }
}
