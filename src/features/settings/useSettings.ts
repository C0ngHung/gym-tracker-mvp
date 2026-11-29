import { useLiveQuery } from 'dexie-react-hooks'
import { getSettings } from '@/db/settings.repo'
import type { Settings } from '@/types/log.schema'

/** Live settings (defaults applied). `undefined` only during the first read. */
export function useSettings(): Settings | undefined {
  return useLiveQuery(() => getSettings(), [])
}
