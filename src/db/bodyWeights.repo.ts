import type { BodyWeight } from '@/types/log.schema'
import { db as defaultDb, type GymDb } from './db'

/** All weigh-ins, oldest first. */
export async function listBodyWeights(db: GymDb = defaultDb): Promise<BodyWeight[]> {
  return db.bodyWeights.orderBy('date').toArray()
}

/** One weigh-in per calendar day: logging the same date again replaces the earlier reading. */
export async function upsertBodyWeight(
  input: { date: string; kg: number; note?: string },
  db: GymDb = defaultDb,
): Promise<BodyWeight> {
  return db.transaction('rw', db.bodyWeights, async () => {
    const existing = await db.bodyWeights.where('date').equals(input.date).first()
    const note = input.note?.trim()
    const entry: BodyWeight = {
      id: existing?.id ?? crypto.randomUUID(),
      date: input.date,
      kg: input.kg,
      ...(note ? { note } : {}),
    }
    await db.bodyWeights.put(entry)
    return entry
  })
}

export async function deleteBodyWeight(id: string, db: GymDb = defaultDb): Promise<void> {
  await db.bodyWeights.delete(id)
}
