import { useState } from 'react'
import { countBackup, parseBackup, restoreBackup, type BackupCounts } from './backup'
import type { BackupFile } from './backup.schema'

const MAX_BACKUP_BYTES = 25 * 1024 * 1024

export type ImportState =
  | { step: 'idle' }
  | { step: 'error'; message: string }
  | { step: 'preview'; fileName: string; backup: BackupFile; counts: BackupCounts }
  | { step: 'restoring' }
  | { step: 'done'; counts: BackupCounts }

/** Import flow: pick file → validated preview → explicit confirm → atomic replace. */
export function useImportBackup() {
  const [state, setState] = useState<ImportState>({ step: 'idle' })

  async function selectFile(file: File) {
    if (file.size > MAX_BACKUP_BYTES) {
      setState({ step: 'error', message: 'Tệp quá lớn để là bản sao lưu của Gym Tracker.' })
      return
    }
    let text: string
    try {
      text = await file.text()
    } catch {
      setState({ step: 'error', message: 'Không đọc được tệp.' })
      return
    }
    const result = parseBackup(text)
    setState(
      result.ok
        ? { step: 'preview', fileName: file.name, backup: result.backup, counts: result.counts }
        : { step: 'error', message: result.error },
    )
  }

  async function confirm() {
    if (state.step !== 'preview') return
    const { backup } = state
    setState({ step: 'restoring' })
    try {
      await restoreBackup(backup)
      setState({ step: 'done', counts: countBackup(backup) })
    } catch {
      setState({ step: 'error', message: 'Khôi phục thất bại. Dữ liệu hiện tại được giữ nguyên.' })
    }
  }

  function reset() {
    setState({ step: 'idle' })
  }

  return { state, selectFile, confirm, reset }
}
