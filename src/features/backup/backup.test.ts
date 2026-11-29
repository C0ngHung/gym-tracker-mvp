import { afterEach, describe, expect, it } from 'vitest'
import { GymDb } from '@/db/db'
import { getSettings, updateSettings } from '@/db/settings.repo'
import type { BodyWeight, CheckIn, Session, SetLog } from '@/types/log.schema'
import { BACKUP_SCHEMA_VERSION, type BackupFile } from './backup.schema'
import { backupFileName, buildBackup, parseBackup, restoreBackup } from './backup'

const openDbs: GymDb[] = []
let counter = 0

function makeDb(): GymDb {
  const db = new GymDb(`backup-test-${++counter}`)
  openDbs.push(db)
  return db
}

afterEach(async () => {
  await Promise.all(openDbs.splice(0).map((db) => db.delete()))
})

const session: Session = {
  id: 's1',
  templateId: 'upper-a',
  date: '2026-11-30',
  startedAt: '2026-11-30T11:00:00.000Z',
  finishedAt: '2026-11-30T12:40:00.000Z',
  status: 'done',
  timeOfDay: 'evening',
  warmupChecked: ['upper-thoracic-extension'],
  variantChoices: { '3': 'pec-deck-fly' },
  cardio: { mode: 'full', minutes: 18 },
}

const setLogs: SetLog[] = [
  { id: 'l1', sessionId: 's1', exerciseId: 'incline-db-press', setIndex: 0, kg: 27.5, reps: 9, rir: 2, completedAt: '2026-11-30T11:20:00.000Z' },
  { id: 'l2', sessionId: 's1', exerciseId: 'bulgarian-split-squat', setIndex: 0, side: 'right', kg: 10, reps: 10, rir: 1, completedAt: '2026-11-30T11:30:00.000Z' },
  // Bodyweight lift: added load of 0 kg is valid.
  { id: 'l3', sessionId: 's1', exerciseId: 'weighted-pull-up', setIndex: 0, kg: 0, reps: 8, rir: 2, completedAt: '2026-11-30T11:40:00.000Z' },
]

const bodyWeights: BodyWeight[] = [
  { id: 'w1', date: '2026-11-24', kg: 59.8 },
  { id: 'w2', date: '2026-11-26', kg: 60.1, note: 'sau khi ngủ dậy' },
]

const checkIn: CheckIn = {
  id: 'c1',
  date: '2026-11-30',
  periodWeeks: 2,
  inclineDbChestFeel: { rating: 4, frontDeltPinch: false },
  cableFlyChestFeel: { rating: 3, frontDeltPinch: true, note: 'hơi cấn vai trước' },
  lowerBackNextDay: { lowerA: 'none', lowerB: 'mild' },
  imbalanceNotes: { 'bulgarian-split-squat': 'chân trái yếu hơn ~1 rep' },
}

async function seed(db: GymDb) {
  await updateSettings({ weakArm: 'left', scheduleMode: 'flexible' }, db)
  await db.sessions.add(session)
  await db.setLogs.bulkAdd(setLogs)
  await db.bodyWeights.bulkAdd(bodyWeights)
  await db.checkIns.add(checkIn)
}

function stripExportedAt(backup: BackupFile) {
  return backup.data
}

function validBackupJson(overrides: Partial<BackupFile['data']> = {}): string {
  const backup: BackupFile = {
    app: 'gym-tracker',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: '2026-11-30T12:00:00.000Z',
    data: { settings: [], sessions: [session], setLogs, bodyWeights, checkIns: [checkIn], ...overrides },
  }
  return JSON.stringify(backup)
}

describe('export → import round trip', () => {
  it('restores identical data after a wipe', async () => {
    const db = makeDb()
    await seed(db)
    const exported = await buildBackup(db)

    const parsed = parseBackup(JSON.stringify(exported))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.counts).toEqual({ sessions: 1, setLogs: 3, bodyWeights: 2, checkIns: 1 })

    const freshDb = makeDb()
    await restoreBackup(parsed.backup, freshDb)
    const restored = await buildBackup(freshDb)

    expect(stripExportedAt(restored)).toEqual(stripExportedAt(exported))
    expect((await getSettings(freshDb)).weakArm).toBe('left')
  })

  it('replaces existing data instead of merging', async () => {
    const db = makeDb()
    await db.bodyWeights.add({ id: 'old', date: '2026-01-01', kg: 55 })
    await db.sessions.add({ ...session, id: 'old-session' })

    const parsed = parseBackup(validBackupJson())
    if (!parsed.ok) throw new Error(parsed.error)
    await restoreBackup(parsed.backup, db)

    expect((await db.bodyWeights.toArray()).map((w) => w.id).sort()).toEqual(['w1', 'w2'])
    expect((await db.sessions.toArray()).map((s) => s.id)).toEqual(['s1'])
  })

  it('rolls back completely when the restore fails midway', async () => {
    const db = makeDb()
    await seed(db)
    const before = await buildBackup(db)

    // Bypasses parseBackup on purpose: duplicate weigh-in dates violate the unique index.
    const broken: BackupFile = {
      ...before,
      data: {
        ...before.data,
        sessions: [],
        setLogs: [],
        bodyWeights: [
          { id: 'x1', date: '2026-12-01', kg: 60 },
          { id: 'x2', date: '2026-12-01', kg: 61 },
        ],
      },
    }
    await expect(restoreBackup(broken, db)).rejects.toThrow()

    expect(stripExportedAt(await buildBackup(db))).toEqual(stripExportedAt(before))
  })

  it('keeps kg = 0 for bodyweight lifts', async () => {
    const parsed = parseBackup(validBackupJson())
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.backup.data.setLogs.find((log) => log.id === 'l3')?.kg).toBe(0)
  })
})

describe('parseBackup rejects bad input with a Vietnamese message', () => {
  it('not JSON', () => {
    expect(parseBackup('{oops')).toEqual({ ok: false, error: 'Tệp không phải JSON hợp lệ.' })
  })

  it('another app / non-object', () => {
    expect(parseBackup('[]')).toMatchObject({ ok: false, error: expect.stringContaining('không phải tệp sao lưu') })
    expect(parseBackup(JSON.stringify({ app: 'other', schemaVersion: 1 }))).toMatchObject({ ok: false })
  })

  it('missing or invalid schemaVersion', () => {
    expect(parseBackup(JSON.stringify({ app: 'gym-tracker' }))).toMatchObject({ ok: false, error: expect.stringContaining('phiên bản') })
    expect(parseBackup(JSON.stringify({ app: 'gym-tracker', schemaVersion: 0 }))).toMatchObject({ ok: false })
  })

  it('newer version than the app supports', () => {
    const result = parseBackup(JSON.stringify({ app: 'gym-tracker', schemaVersion: BACKUP_SCHEMA_VERSION + 1 }))
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('phiên bản mới hơn') })
  })

  it('schema violations, naming where', () => {
    const negative = validBackupJson({ setLogs: [{ ...setLogs[0]!, kg: -5 }] })
    const result = parseBackup(negative)
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('data.setLogs.0.kg') })
  })

  it('orphan set logs', () => {
    const result = parseBackup(validBackupJson({ sessions: [] }))
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('không thuộc buổi tập nào') })
  })

  it('two weigh-ins on the same date', () => {
    const result = parseBackup(validBackupJson({ bodyWeights: [bodyWeights[0]!, { ...bodyWeights[1]!, date: bodyWeights[0]!.date }] }))
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('cùng một ngày') })
  })

  it('duplicate ids', () => {
    const result = parseBackup(validBackupJson({ bodyWeights: [bodyWeights[0]!, { ...bodyWeights[1]!, id: bodyWeights[0]!.id }] }))
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('trùng mã') })
  })
})

describe('backup migrations', () => {
  const legacy = JSON.stringify({
    app: 'gym-tracker',
    schemaVersion: 1,
    exportedAt: '2026-11-30T12:00:00.000Z',
    data: { settings: [], sessions: [], setLogs: [], weights: bodyWeights, checkIns: [] },
  })

  it('upgrades older files step by step', () => {
    const result = parseBackup(legacy, {
      currentVersion: 2,
      migrations: {
        1: (raw) => {
          const { weights, ...rest } = raw.data as Record<string, unknown>
          return { ...raw, data: { ...rest, bodyWeights: weights } }
        },
      },
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.backup.schemaVersion).toBe(2)
      expect(result.counts.bodyWeights).toBe(2)
    }
  })

  it('refuses when a migration step is missing', () => {
    const result = parseBackup(legacy, { currentVersion: 2, migrations: {} })
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('nâng cấp') })
  })
})

describe('settings & file name', () => {
  it('defaults both weak sides to right and persists updates', async () => {
    const db = makeDb()
    const defaults = await getSettings(db)
    expect(defaults).toMatchObject({ scheduleMode: 'standard', defaultTimeOfDay: 'evening', weakArm: 'right', weakLeg: 'right' })

    await updateSettings({ weakLeg: 'left' }, db)
    expect(await getSettings(db)).toMatchObject({ weakArm: 'right', weakLeg: 'left' })
  })

  it('names the file by local date', () => {
    expect(backupFileName(new Date(2026, 10, 30, 23, 45))).toBe('gym-backup-2026-11-30.json')
  })
})
