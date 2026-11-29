import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { BackupReminder } from '@/features/backup/BackupReminder'

// Placeholder until Phase 4 (schedule + session runner).
export function TodayPage() {
  return (
    <>
      <PageHeader title="Hôm nay" />
      <BackupReminder />
      <Card>
        <p className="text-on-surface-muted">Lịch tập và trình ghi buổi tập sẽ xuất hiện ở đây.</p>
      </Card>
    </>
  )
}
