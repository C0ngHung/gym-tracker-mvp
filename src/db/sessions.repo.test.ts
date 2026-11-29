import { afterEach, describe, expect, it } from 'vitest'
import { GymDb } from './db'
import {
  discardSession,
  finishSession,
  getActiveSession,
  getDoneHistory,
  getLastVariantChoices,
  startSession,
  updateSession,
} from './sessions.repo'
import { deleteSetLog, getPreviousSessionSets, getSessionSetLogs, upsertSetLog } from './setLogs.repo'

const openDbs: GymDb[] = []
let counter = 0

function makeDb(): GymDb {
  const db = new GymDb(`repo-test-${++counter}`)
  openDbs.push(db)
  return db
}

afterEach(async () => {
  await Promise.all(openDbs.splice(0).map((db) => db.delete()))
})

const at = (day: number, hour = 18) => new Date(2026, 10, day, hour, 0)

async function doneSession(db: GymDb, day: number, templateId: 'upper-a' | 'lower-a' = 'upper-a') {
  const session = await startSession({ templateId, timeOfDay: 'evening', now: at(day) }, db)
  await finishSession(session.id, undefined, at(day, 20), db)
  return session
}

const logSet = (db: GymDb, sessionId: string, setIndex: number, kg: number, reps: number, exerciseId = 'incline-db-press') =>
  upsertSetLog({ sessionId, exerciseId, setIndex, kg, reps, rir: 2 }, db)

describe('sessions', () => {
  it('starts a session with local date and refuses a second active one', async () => {
    const db = makeDb()
    const session = await startSession({ templateId: 'upper-a', timeOfDay: 'morning', now: new Date(2026, 10, 30, 23, 30) }, db)
    expect(session).toMatchObject({ date: '2026-11-30', status: 'in_progress', timeOfDay: 'morning', warmupChecked: [] })
    expect((await getActiveSession(db))?.id).toBe(session.id)
    await expect(startSession({ templateId: 'lower-a', timeOfDay: 'evening' }, db)).rejects.toThrow()
  })

  it('remembers variant choices for the next session of the same template', async () => {
    const db = makeDb()
    const first = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(23) }, db)
    await updateSession(first.id, { variantChoices: { '3': 'seated-cable-fly' } }, db)
    await finishSession(first.id, undefined, at(23, 20), db)

    expect(await getLastVariantChoices('upper-a', db)).toEqual({ '3': 'seated-cable-fly' })
    expect(await getLastVariantChoices('lower-a', db)).toEqual({})
    const next = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(30) }, db)
    expect(next.variantChoices).toEqual({ '3': 'seated-cable-fly' })
  })

  it('finishes with cardio and reports done history only', async () => {
    const db = makeDb()
    const session = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(25) }, db)
    expect(await getDoneHistory(db)).toEqual([])
    await finishSession(session.id, { mode: 'full', minutes: 18 }, at(25, 20), db)
    expect(await getDoneHistory(db)).toEqual([{ date: '2026-11-25', templateId: 'upper-a', startedAt: session.startedAt }])
    expect(await getActiveSession(db)).toBeUndefined()
  })

  it('discarding a session removes its sets too', async () => {
    const db = makeDb()
    const session = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(26) }, db)
    await logSet(db, session.id, 0, 27.5, 9)
    await discardSession(session.id, db)
    expect(await db.sessions.count()).toBe(0)
    expect(await db.setLogs.count()).toBe(0)
  })
})

describe('set logs', () => {
  it('replaces a re-completed set instead of duplicating it, and supports undo', async () => {
    const db = makeDb()
    const session = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(26) }, db)
    await logSet(db, session.id, 0, 27.5, 9)
    const replaced = await logSet(db, session.id, 0, 27.5, 10)
    const logs = await getSessionSetLogs(session.id, db)
    expect(logs).toHaveLength(1)
    expect(logs[0]).toMatchObject({ reps: 10 })

    await deleteSetLog(replaced.id, db)
    expect(await getSessionSetLogs(session.id, db)).toEqual([])
  })

  it('keeps left and right of the same set number apart', async () => {
    const db = makeDb()
    const session = await startSession({ templateId: 'lower-a', timeOfDay: 'evening', now: at(26) }, db)
    const base = { sessionId: session.id, exerciseId: 'bulgarian-split-squat', setIndex: 0, kg: 10, reps: 10, rir: 1 }
    await upsertSetLog({ ...base, side: 'right' }, db)
    await upsertSetLog({ ...base, side: 'left' }, db)
    expect(await getSessionSetLogs(session.id, db)).toHaveLength(2)
  })

  it('stores kg = 0 (bodyweight) as a real value', async () => {
    const db = makeDb()
    const session = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(26) }, db)
    const log = await logSet(db, session.id, 0, 0, 8, 'weighted-pull-up')
    expect(log.kg).toBe(0)
  })
})

describe('getPreviousSessionSets (usePreviousSets source)', () => {
  it('returns the latest prior completed session, ordered by set number', async () => {
    const db = makeDb()
    const older = await doneSession(db, 16)
    const last = await doneSession(db, 23)
    for (const [i, reps] of [9, 8, 8, 7].entries()) await logSet(db, last.id, 3 - i, 27.5, reps) // inserted out of order
    await logSet(db, older.id, 0, 25, 10)

    const previous = await getPreviousSessionSets('incline-db-press', 'whatever', db)
    expect(previous?.session.id).toBe(last.id)
    expect(previous?.sets.map((set) => set.setIndex)).toEqual([0, 1, 2, 3])
  })

  it("excludes the session being logged, so set 2–4 never prefill from today's set 1", async () => {
    const db = makeDb()
    const last = await doneSession(db, 23)
    for (let setIndex = 0; setIndex < 4; setIndex++) await logSet(db, last.id, setIndex, 27.5, 9)

    const today = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(30) }, db)
    await logSet(db, today.id, 0, 30, 8) // today's first set is heavier

    const previous = await getPreviousSessionSets('incline-db-press', today.id, db)
    expect(previous?.session.id).toBe(last.id)
    expect(previous?.sets.every((set) => set.kg === 27.5)).toBe(true)
  })

  it('ignores unfinished sessions and other exercises', async () => {
    const db = makeDb()
    const abandoned = await startSession({ templateId: 'upper-a', timeOfDay: 'evening', now: at(20) }, db)
    await logSet(db, abandoned.id, 0, 99, 1)
    expect(await getPreviousSessionSets('incline-db-press', 'x', db)).toBeNull()

    await finishSession(abandoned.id, undefined, at(20, 21), db)
    expect((await getPreviousSessionSets('incline-db-press', 'x', db))?.sets[0]?.kg).toBe(99)
    expect(await getPreviousSessionSets('hammer-curl', 'x', db)).toBeNull()
  })

  it('returns null with no history', async () => {
    const db = makeDb()
    expect(await getPreviousSessionSets('incline-db-press', 'x', db)).toBeNull()
  })
})
