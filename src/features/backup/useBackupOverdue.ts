import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/db'
import { getSettings } from '@/db/settings.repo'
import { isBackupOverdue } from '@/domain/backup-reminder'

/**
 * True when the user has data but has not exported a backup in the last 7 days.
 * Evaluated inside the live query (not during render) and re-evaluated whenever the data changes.
 */
export function useBackupOverdue(): boolean {
  return useLiveQuery(
    async () => {
      const [settings, sessions, weights, checkIns] = await Promise.all([
        getSettings(),
        db.sessions.count(),
        db.bodyWeights.count(),
        db.checkIns.count(),
      ])
      return isBackupOverdue({
        lastExportAt: settings.lastExportAt,
        hasData: sessions + weights + checkIns > 0,
        now: new Date(),
      })
    },
    [],
    false,
  )
}
