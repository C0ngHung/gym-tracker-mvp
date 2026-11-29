import type { Session, SetLog } from '@/types/log.schema'
import { db as defaultDb, type GymDb } from './db'

export type NewSetLog = Omit<SetLog, 'id' | 'completedAt'> & { completedAt?: string }

export async function getSessionSetLogs(sessionId: string, db: GymDb = defaultDb): Promise<SetLog[]> {
  return db.setLogs.where('sessionId').equals(sessionId).toArray()
}

/**
 * Records a completed working set. Re-completing the same set (same session, exercise, set number
 * and side) replaces the earlier entry instead of duplicating it.
 */
export async function upsertSetLog(input: NewSetLog, db: GymDb = defaultDb): Promise<SetLog> {
  return db.transaction('rw', db.setLogs, async () => {
    const existing = await db.setLogs.where('sessionId').equals(input.sessionId).toArray()
    const duplicates = existing.filter(
      (log) => log.exerciseId === input.exerciseId && log.setIndex === input.setIndex && log.side === input.side,
    )
    await db.setLogs.bulkDelete(duplicates.map((log) => log.id))
    const log: SetLog = { ...input, id: crypto.randomUUID(), completedAt: input.completedAt ?? new Date().toISOString() }
    await db.setLogs.add(log)
    return log
  })
}

export async function deleteSetLog(id: string, db: GymDb = defaultDb): Promise<void> {
  await db.setLogs.delete(id)
}

export type PreviousSets = { session: Session; sets: SetLog[] }

/**
 * Sets of this exercise from the latest PRIOR COMPLETED session. The session being logged right
 * now (`currentSessionId`) and any other unfinished session are excluded, so set 2–4 keep
 * pre-filling from last time rather than from today's set 1.
 */
export async function getPreviousSessionSets(
  exerciseId: string,
  currentSessionId: string,
  db: GymDb = defaultDb,
): Promise<PreviousSets | null> {
  const logs = await db.setLogs.where('exerciseId').equals(exerciseId).toArray()
  const sessionIds = [...new Set(logs.map((log) => log.sessionId))].filter((id) => id !== currentSessionId)
  if (sessionIds.length === 0) return null

  const sessions = (await db.sessions.bulkGet(sessionIds)).filter(
    (session): session is Session => session !== undefined && session.status === 'done',
  )
  const latest = sessions.reduce<Session | undefined>(
    (best, session) => (!best || session.startedAt > best.startedAt ? session : best),
    undefined,
  )
  if (!latest) return null

  const sets = logs.filter((log) => log.sessionId === latest.id).sort((a, b) => a.setIndex - b.setIndex)
  return { session: latest, sets }
}
