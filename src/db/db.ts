import Dexie, { type Table } from 'dexie'
import type { BodyWeight, CheckIn, Session, Settings, SetLog } from '@/types/log.schema'

export const DB_NAME = 'gym-tracker'

/**
 * Schema versions: Dexie `version(n)` tracks the IndexedDB structure; the backup file has its
 * own `schemaVersion` (see features/backup). Add a new `this.version(n+1)` block for structural
 * changes — never edit an already-shipped one.
 */
export class GymDb extends Dexie {
  // `declare` keeps these as type-only: a real class field would overwrite Dexie's table getters.
  declare settings: Table<Settings, 'app'>
  declare sessions: Table<Session, string>
  declare setLogs: Table<SetLog, string>
  declare bodyWeights: Table<BodyWeight, string>
  declare checkIns: Table<CheckIn, string>

  constructor(name: string = DB_NAME) {
    super(name)
    this.version(1).stores({
      settings: 'id',
      sessions: 'id, date, templateId, status',
      setLogs: 'id, sessionId, exerciseId, [exerciseId+completedAt]',
      bodyWeights: 'id, &date',
      checkIns: 'id, date',
    })
  }
}

export const db = new GymDb()
