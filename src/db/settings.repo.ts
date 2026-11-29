import type { Settings } from '@/types/log.schema'
import { db as defaultDb, type GymDb } from './db'

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  scheduleMode: 'standard',
  defaultTimeOfDay: 'evening',
  // Right side tested first per InBody; user can flip each independently.
  weakArm: 'right',
  weakLeg: 'right',
}

export async function getSettings(db: GymDb = defaultDb): Promise<Settings> {
  const stored = await db.settings.get('app')
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function updateSettings(patch: Partial<Omit<Settings, 'id'>>, db: GymDb = defaultDb): Promise<Settings> {
  const next = { ...(await getSettings(db)), ...patch }
  await db.settings.put(next)
  return next
}
