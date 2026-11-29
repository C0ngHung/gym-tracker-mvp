import { z } from 'zod'
import { bodyWeightSchema, checkInSchema, sessionSchema, setLogSchema, settingsSchema } from '@/types/log.schema'

export const BACKUP_APP = 'gym-tracker'

/**
 * Version of the exported JSON shape (independent of the IndexedDB version in db/db.ts).
 * Bump it whenever the shape changes and add a migration in backup.ts.
 */
export const BACKUP_SCHEMA_VERSION = 1

export const backupSchema = z.object({
  app: z.literal(BACKUP_APP),
  schemaVersion: z.number().int().min(1),
  exportedAt: z.iso.datetime(),
  data: z.object({
    settings: z.array(settingsSchema).max(1),
    sessions: z.array(sessionSchema),
    setLogs: z.array(setLogSchema),
    bodyWeights: z.array(bodyWeightSchema),
    checkIns: z.array(checkInSchema),
  }),
})

export type BackupFile = z.infer<typeof backupSchema>
export type BackupData = BackupFile['data']
