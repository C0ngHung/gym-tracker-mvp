import { db as defaultDb, type GymDb } from '@/db/db'
import { updateSettings } from '@/db/settings.repo'
import { toLocalDateString } from '@/lib/date'
import { BACKUP_APP, BACKUP_SCHEMA_VERSION, backupSchema, type BackupFile } from './backup.schema'

export type BackupCounts = {
  sessions: number
  setLogs: number
  bodyWeights: number
  checkIns: number
}

export type ParseResult = { ok: true; backup: BackupFile; counts: BackupCounts } | { ok: false; error: string }

/** Upgrades a raw backup object from version N to N+1. Keyed by the version it upgrades *from*. */
export type BackupMigration = (raw: Record<string, unknown>) => Record<string, unknown>

/** No migrations yet (v1 is the first shape). Add `1: (raw) => ...` when the shape changes to v2. */
export const BACKUP_MIGRATIONS: Record<number, BackupMigration> = {}

type ParseOptions = {
  currentVersion?: number
  migrations?: Record<number, BackupMigration>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value)
    seen.add(value)
  }
  return [...duplicates]
}

/** Cross-record checks that the schema alone cannot express and that would otherwise abort the restore. */
function findIntegrityError(backup: BackupFile): string | null {
  const { sessions, setLogs, bodyWeights, checkIns } = backup.data

  const duplicateIds =
    findDuplicates(sessions.map((s) => s.id)).length +
    findDuplicates(setLogs.map((s) => s.id)).length +
    findDuplicates(bodyWeights.map((b) => b.id)).length +
    findDuplicates(checkIns.map((c) => c.id)).length
  if (duplicateIds > 0) return 'Bản sao lưu có bản ghi trùng mã (id).'

  const duplicateDates = findDuplicates(bodyWeights.map((b) => b.date))
  if (duplicateDates.length > 0) return `Bản sao lưu có nhiều lần cân trong cùng một ngày (${duplicateDates[0]}).`

  const sessionIds = new Set(sessions.map((s) => s.id))
  if (setLogs.some((log) => !sessionIds.has(log.sessionId))) {
    return 'Bản sao lưu có hiệp tập không thuộc buổi tập nào (dữ liệu bị thiếu).'
  }
  return null
}

export function countBackup(backup: BackupFile): BackupCounts {
  const { sessions, setLogs, bodyWeights, checkIns } = backup.data
  return { sessions: sessions.length, setLogs: setLogs.length, bodyWeights: bodyWeights.length, checkIns: checkIns.length }
}

/** Parse → migrate → validate a backup file's text. Never throws; errors are Vietnamese UI messages. */
export function parseBackup(text: string, options: ParseOptions = {}): ParseResult {
  const currentVersion = options.currentVersion ?? BACKUP_SCHEMA_VERSION
  const migrations = options.migrations ?? BACKUP_MIGRATIONS

  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'Tệp không phải JSON hợp lệ.' }
  }

  if (!isRecord(raw) || raw.app !== BACKUP_APP) {
    return { ok: false, error: 'Đây không phải tệp sao lưu của Gym Tracker.' }
  }

  const version = raw.schemaVersion
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'Tệp sao lưu thiếu hoặc sai số phiên bản.' }
  }
  if (version > currentVersion) {
    return {
      ok: false,
      error: `Bản sao lưu được tạo bởi phiên bản mới hơn của ứng dụng (v${version}). Hãy cập nhật ứng dụng rồi thử lại.`,
    }
  }

  let migrated: Record<string, unknown> = raw
  for (let from = version; from < currentVersion; from++) {
    const migrate = migrations[from]
    if (!migrate) return { ok: false, error: `Không hỗ trợ nâng cấp bản sao lưu từ phiên bản v${from}.` }
    migrated = { ...migrate(migrated), schemaVersion: from + 1 }
  }

  const parsed = backupSchema.safeParse(migrated)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const where = issue ? issue.path.join('.') : ''
    return { ok: false, error: `Dữ liệu sao lưu không hợp lệ${where ? ` tại "${where}"` : ''}.` }
  }

  const integrityError = findIntegrityError(parsed.data)
  if (integrityError) return { ok: false, error: integrityError }

  return { ok: true, backup: parsed.data, counts: countBackup(parsed.data) }
}

export async function buildBackup(db: GymDb = defaultDb, now: Date = new Date()): Promise<BackupFile> {
  const [settings, sessions, setLogs, bodyWeights, checkIns] = await Promise.all([
    db.settings.toArray(),
    db.sessions.toArray(),
    db.setLogs.toArray(),
    db.bodyWeights.toArray(),
    db.checkIns.toArray(),
  ])
  return {
    app: BACKUP_APP,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    data: { settings, sessions, setLogs, bodyWeights, checkIns },
  }
}

/** Replaces ALL local data with the backup in a single transaction (all-or-nothing). */
export async function restoreBackup(backup: BackupFile, db: GymDb = defaultDb): Promise<void> {
  const { settings, sessions, setLogs, bodyWeights, checkIns } = backup.data
  await db.transaction('rw', [db.settings, db.sessions, db.setLogs, db.bodyWeights, db.checkIns], async () => {
    await db.settings.clear()
    await db.sessions.clear()
    await db.setLogs.clear()
    await db.bodyWeights.clear()
    await db.checkIns.clear()
    await db.settings.bulkAdd(settings)
    await db.sessions.bulkAdd(sessions)
    await db.setLogs.bulkAdd(setLogs)
    await db.bodyWeights.bulkAdd(bodyWeights)
    await db.checkIns.bulkAdd(checkIns)
  })
}

export function backupFileName(now: Date = new Date()): string {
  return `gym-backup-${toLocalDateString(now)}.json`
}

/** Triggers a browser download of the backup, then records the export time. */
export async function downloadBackup(db: GymDb = defaultDb): Promise<void> {
  const now = new Date()
  const backup = await buildBackup(db, now)
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = backupFileName(now)
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  // Revoke on the next tick so the download has started.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  await updateSettings({ lastExportAt: now.toISOString() }, db)
}
