import { afterEach, describe, expect, it } from 'vitest'
import type { CheckIn } from '@/types/log.schema'
import { deleteBodyWeight, listBodyWeights, upsertBodyWeight } from './bodyWeights.repo'
import { addCheckIn, deleteCheckIn, listCheckIns } from './checkIns.repo'
import { GymDb } from './db'

const openDbs: GymDb[] = []
let counter = 0
const makeDb = () => {
  const db = new GymDb(`body-test-${++counter}`)
  openDbs.push(db)
  return db
}

afterEach(async () => {
  await Promise.all(openDbs.splice(0).map((db) => db.delete()))
})

describe('body weights', () => {
  it('lists oldest first', async () => {
    const db = makeDb()
    await upsertBodyWeight({ date: '2026-11-26', kg: 60.1 }, db)
    await upsertBodyWeight({ date: '2026-11-24', kg: 59.8 }, db)
    expect((await listBodyWeights(db)).map((entry) => entry.date)).toEqual(['2026-11-24', '2026-11-26'])
  })

  it('replaces a reading logged again for the same date (one per day)', async () => {
    const db = makeDb()
    const first = await upsertBodyWeight({ date: '2026-11-24', kg: 59.8 }, db)
    const second = await upsertBodyWeight({ date: '2026-11-24', kg: 60.0, note: ' sau khi ngủ dậy ' }, db)
    expect(second.id).toBe(first.id)
    const all = await listBodyWeights(db)
    expect(all).toHaveLength(1)
    expect(all[0]).toMatchObject({ kg: 60, note: 'sau khi ngủ dậy' })
  })

  it('drops a blank note and supports delete', async () => {
    const db = makeDb()
    const entry = await upsertBodyWeight({ date: '2026-11-24', kg: 59.8, note: '   ' }, db)
    expect('note' in entry).toBe(false)
    await deleteBodyWeight(entry.id, db)
    expect(await listBodyWeights(db)).toEqual([])
  })
})

describe('check-ins', () => {
  const base: Omit<CheckIn, 'id'> = {
    date: '2026-11-30',
    periodWeeks: 2,
    inclineDbChestFeel: { rating: 4, frontDeltPinch: false },
    cableFlyChestFeel: { rating: 3, frontDeltPinch: true },
    lowerBackNextDay: { lowerA: 'none', lowerB: 'mild' },
    imbalanceNotes: {},
  }

  it('lists newest first and deletes', async () => {
    const db = makeDb()
    const older = await addCheckIn({ ...base, date: '2026-11-02' }, db)
    await addCheckIn({ ...base, date: '2026-11-30' }, db)
    expect((await listCheckIns(db)).map((c) => c.date)).toEqual(['2026-11-30', '2026-11-02'])
    await deleteCheckIn(older.id, db)
    expect(await listCheckIns(db)).toHaveLength(1)
  })
})
