import { Banner } from '@/components/ui/Banner'
import { useBackupOverdue } from './useBackupOverdue'

/** Shown on Today and Settings when a backup is overdue. */
export function BackupReminder() {
  const overdue = useBackupOverdue()
  if (!overdue) return null

  return (
    <Banner role="status" className="mb-4">
      <p className="font-semibold">Chưa sao lưu dữ liệu trong 7 ngày qua</p>
      <p>
        Dữ liệu chỉ nằm trên máy này. Hãy xuất tệp JSON trong Cài đặt — và thêm ứng dụng vào Màn hình chính để trình
        duyệt ít khi xóa dữ liệu.
      </p>
    </Banner>
  )
}
