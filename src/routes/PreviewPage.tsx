import { Link, Navigate, useParams } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { buttonClassName } from '@/components/ui/buttonStyles'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { cardioModes } from '@/data/cardio'
import { getSessionTemplate, templateOrder } from '@/data/templates'
import { LiftPreview } from '@/features/preview/LiftPreview'
import { WarmupPreview } from '@/features/preview/WarmupPreview'
import { placementLabel } from '@/features/session/cardioPlacement'
import { formatRange } from '@/lib/format'
import type { SessionTemplateId } from '@/types/exercise.types'

function isTemplateId(value: string | undefined): value is SessionTemplateId {
  return templateOrder.some((id) => id === value)
}

/** Read-only look at a session's three blocks. Starting a session stays on the Today screen. */
export function PreviewPage() {
  const { templateId } = useParams()
  if (!isTemplateId(templateId)) return <Navigate to="/" replace />

  const template = getSessionTemplate(templateId)
  const placement = placementLabel[template.cardio]

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <PageHeader title={template.nameVi} subtitle={template.focusVi} />
      <p className="text-body-md text-on-surface-muted">
        Xem trước — chưa bắt đầu buổi tập. {template.totalWorkingSets} hiệp · Block 2 {template.durationVi}
      </p>

      <WarmupPreview template={template} />

      <h2 className="text-title font-semibold">Block 2 — Tạ chính</h2>
      <LiftPreview slots={template.slots} />

      <Card className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title font-semibold">Block 3 — Cardio & giãn cơ</h2>
          <Badge tone={placement.tone}>{placement.text}</Badge>
        </div>
        <p className="text-body-md text-on-surface-muted">
          Zone 2 {formatRange(cardioModes.full.minutes)} phút (rút gọn {formatRange(cardioModes.rush10.minutes)} phút nếu thiếu
          giờ), rồi giãn cơ.
        </p>
      </Card>

      <Link to="/" className={buttonClassName('secondary', true)}>
        Quay lại
      </Link>
    </div>
  )
}
