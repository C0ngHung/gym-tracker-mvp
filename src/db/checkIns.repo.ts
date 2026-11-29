import type { CheckIn } from '@/types/log.schema'
import { db as defaultDb, type GymDb } from './db'

/** Newest first. */
export async function listCheckIns(db: GymDb = defaultDb): Promise<CheckIn[]> {
  return (await db.checkIns.orderBy('date').toArray()).reverse()
}

export async function addCheckIn(input: Omit<CheckIn, 'id'>, db: GymDb = defaultDb): Promise<CheckIn> {
  const checkIn: CheckIn = { ...input, id: crypto.randomUUID() }
  await db.checkIns.add(checkIn)
  return checkIn
}

export async function deleteCheckIn(id: string, db: GymDb = defaultDb): Promise<void> {
  await db.checkIns.delete(id)
}
