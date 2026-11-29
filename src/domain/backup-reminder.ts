import { wholeDaysBetween } from '@/lib/date'

export const BACKUP_REMINDER_DAYS = 7

type BackupReminderInput = {
  /** Any session, weight or check-in exists — a fresh install has nothing to lose yet. */
  hasData: boolean
  lastExportAt: string | undefined
  now: Date
}

/** True when there is data worth protecting and no export in the last 7 days. */
export function isBackupOverdue({ hasData, lastExportAt, now }: BackupReminderInput): boolean {
  if (!hasData) return false
  if (!lastExportAt) return true
  return wholeDaysBetween(new Date(lastExportAt), now) >= BACKUP_REMINDER_DAYS
}
