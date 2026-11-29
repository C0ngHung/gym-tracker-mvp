import { useLiveQuery } from 'dexie-react-hooks'
import { getPreviousSessionSets, type PreviousSets } from '@/db/setLogs.repo'

/**
 * Sets from the latest prior COMPLETED session (the active session is excluded).
 * `undefined` while loading, `null` when there is no history for this exercise.
 */
export function usePreviousSets(exerciseId: string, currentSessionId: string): PreviousSets | null | undefined {
  return useLiveQuery(() => getPreviousSessionSets(exerciseId, currentSessionId), [exerciseId, currentSessionId])
}
