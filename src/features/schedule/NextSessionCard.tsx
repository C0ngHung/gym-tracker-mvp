import { Card } from '@/components/ui/Card'
import { getSessionTemplate } from '@/data/templates'
import { isoWeekday, parseLocalDate, WEEKDAY_LABEL_VI } from '@/lib/date'
import type { SessionTemplateId } from '@/types/exercise.types'

type NextSessionCardProps = {
  templateId: SessionTemplateId
  /** YYYY-MM-DD of the next training day. */
  date: string
}

export function NextSessionCard({ templateId, date }: NextSessionCardProps) {
  const template = getSessionTemplate(templateId)
  const day = parseLocalDate(date)
  const label = `${WEEKDAY_LABEL_VI[isoWeekday(day)]} ${String(day.getDate()).padStart(2, '0')}/${String(day.getMonth() + 1).padStart(2, '0')}`

  return (
    <Card className="flex flex-col gap-1">
      <p className="text-label-sm font-semibold text-on-surface-muted">Buổi tiếp theo</p>
      <p className="text-title font-semibold">{template.nameVi}</p>
      <p className="text-body-md text-on-surface-muted">
        {label} · {template.focusVi}
      </p>
    </Card>
  )
}
