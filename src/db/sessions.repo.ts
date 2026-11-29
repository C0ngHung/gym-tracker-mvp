import type { HistoryEntry } from '@/domain/schedule'
import { toLocalDateString } from '@/lib/date'
import type { SessionTemplateId } from '@/types/exercise.types'
import type { Session, TimeOfDay } from '@/types/log.schema'
import { db as defaultDb, type GymDb } from './db'

export async function getSession(id: string, db: GymDb = defaultDb): Promise<Session | undefined> {
  return db.sessions.get(id)
}

/** The workout currently being logged, if any (at most one). */
export async function getActiveSession(db: GymDb = defaultDb): Promise<Session | undefined> {
  return db.sessions.where('status').equals('in_progress').first()
}

/** Variant picks ("A hoặc B") from the most recent session of this template, so they are remembered. */
export async function getLastVariantChoices(
  templateId: SessionTemplateId,
  db: GymDb = defaultDb,
): Promise<Record<string, string>> {
  const sessions = await db.sessions.where('templateId').equals(templateId).toArray()
  const latest = sessions.reduce<Session | undefined>(
    (best, session) => (!best || session.startedAt > best.startedAt ? session : best),
    undefined,
  )
  return latest ? { ...latest.variantChoices } : {}
}

export async function startSession(
  input: { templateId: SessionTemplateId; timeOfDay: TimeOfDay; now?: Date },
  db: GymDb = defaultDb,
): Promise<Session> {
  const now = input.now ?? new Date()
  return db.transaction('rw', db.sessions, async () => {
    if (await getActiveSession(db)) throw new Error('Đang có một buổi tập chưa kết thúc.')
    const session: Session = {
      id: crypto.randomUUID(),
      templateId: input.templateId,
      date: toLocalDateString(now),
      startedAt: now.toISOString(),
      status: 'in_progress',
      timeOfDay: input.timeOfDay,
      warmupChecked: [],
      variantChoices: await getLastVariantChoices(input.templateId, db),
    }
    await db.sessions.add(session)
    return session
  })
}

export async function updateSession(
  id: string,
  patch: Partial<Omit<Session, 'id'>>,
  db: GymDb = defaultDb,
): Promise<void> {
  await db.sessions.update(id, patch)
}

export async function finishSession(
  id: string,
  cardio: Session['cardio'],
  now: Date = new Date(),
  db: GymDb = defaultDb,
): Promise<void> {
  await db.sessions.update(id, { status: 'done', finishedAt: now.toISOString(), ...(cardio ? { cardio } : {}) })
}

/** Abandons a session and everything logged in it. */
export async function discardSession(id: string, db: GymDb = defaultDb): Promise<void> {
  await db.transaction('rw', db.sessions, db.setLogs, async () => {
    await db.setLogs.where('sessionId').equals(id).delete()
    await db.sessions.delete(id)
  })
}

/** Completed sessions as lightweight history entries for scheduling. */
export async function getDoneHistory(db: GymDb = defaultDb): Promise<HistoryEntry[]> {
  const sessions = await db.sessions.where('status').equals('done').toArray()
  return sessions.map(({ date, templateId, startedAt }) => ({ date, templateId, startedAt }))
}
