import type { Side } from '@/types/log.schema'

export type PrefillSource = { setIndex: number; side?: Side | undefined; kg: number; reps: number; rir: number }
export type SetValues = { kg: number; reps: number; rir: number }

/**
 * Values to pre-fill for a set, taken from the PREVIOUS session only (never from earlier sets of
 * today). Prefers the same set number on the same side; if the previous session had fewer sets,
 * falls back to its last set on that side. Returns null when there is no history.
 */
export function pickPrefill(previous: readonly PrefillSource[], setIndex: number, side?: Side): SetValues | null {
  const sameSide = previous.filter((set) => (set.side ?? null) === (side ?? null))
  if (sameSide.length === 0) return null
  const exact = sameSide.find((set) => set.setIndex === setIndex)
  const chosen = exact ?? sameSide.reduce((last, set) => (set.setIndex > last.setIndex ? set : last))
  return { kg: chosen.kg, reps: chosen.reps, rir: chosen.rir }
}
