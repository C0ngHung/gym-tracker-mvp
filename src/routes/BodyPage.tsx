import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'

// Placeholder until Phase 5 (body weight + nutrition).
export function BodyPage() {
  return (
    <>
      <PageHeader title="Cân nặng & Dinh dưỡng" />
      <Card>
        <p className="text-on-surface-muted">Nhật ký cân sáng và gợi ý dinh dưỡng sẽ xuất hiện ở đây.</p>
      </Card>
    </>
  )
}
