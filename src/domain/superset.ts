export type SupersetSlot = '7A' | '7B'

export type SupersetState = {
  /** Completed sets of 7A / 7B. */
  aDone: number
  bDone: number
  /** Working sets per exercise in the pair (3). */
  sets: number
}

export type SupersetStep = { kind: 'set'; slot: SupersetSlot; setIndex: number } | { kind: 'done' }

/**
 * Next step of the 7A -> rest 45s -> 7B -> rest 75s -> repeat cycle.
 * Tolerates out-of-order logging: whichever exercise is behind goes next.
 */
export function nextSupersetStep({ aDone, bDone, sets }: SupersetState): SupersetStep {
  if (aDone >= sets && bDone >= sets) return { kind: 'done' }
  if (aDone >= sets) return { kind: 'set', slot: '7B', setIndex: bDone }
  if (bDone >= sets) return { kind: 'set', slot: '7A', setIndex: aDone }
  return aDone <= bDone ? { kind: 'set', slot: '7A', setIndex: aDone } : { kind: 'set', slot: '7B', setIndex: bDone }
}

/**
 * Rest after finishing a set of the pair: `restASec` after 7A, `restBSec` after 7B —
 * except after the final 7B set, where the cycle ends and there is no "repeat 7A" rest.
 */
export function supersetRestAfter(
  slot: SupersetSlot,
  setIndex: number,
  sets: number,
  restASec: number,
  restBSec: number,
): number | null {
  if (slot === '7A') return restASec
  return setIndex >= sets - 1 ? null : restBSec
}

export type SupersetTimelineEntry = { slot: SupersetSlot; setIndex: number; restAfterSec: number | null }

/** Full ordered cycle with the rest that follows each set (for display and tests). */
export function supersetTimeline(sets: number, restASec: number, restBSec: number): SupersetTimelineEntry[] {
  const timeline: SupersetTimelineEntry[] = []
  for (let setIndex = 0; setIndex < sets; setIndex++) {
    timeline.push({ slot: '7A', setIndex, restAfterSec: supersetRestAfter('7A', setIndex, sets, restASec, restBSec) })
    timeline.push({ slot: '7B', setIndex, restAfterSec: supersetRestAfter('7B', setIndex, sets, restASec, restBSec) })
  }
  return timeline
}
