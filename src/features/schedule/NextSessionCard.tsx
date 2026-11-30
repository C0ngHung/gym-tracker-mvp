import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import { getSessionTemplate } from '@/data/templates'
import { formatDayMonth, isoWeekday, parseLocalDate, WEEKDAY_LABEL_VI } from '@/lib/date'
import type { SessionTemplateId } from '@/types/exercise.types'

type NextSessionCardProps = {
  templateId: SessionTemplateId
  /** YYYY-MM-DD of the next training day. */
  date: string
}

/** Opens the read-only preview of the next session. */
export function NextSessionCard({ templateId, date }: NextSessionCardProps) {
  const template = getSessionTemplate(templateId)
  const day = parseLocalDate(date)
  const label = `${WEEKDAY_LABEL_VI[isoWeekday(day)]} ${formatDayMonth(day)}`

  return (
    <Link to={`/preview/${templateId}`} className="block rounded-lg">
      <Card className="flex flex-col gap-1 transition-colors hover:border-border-strong">
        <p className="text-label-sm font-semibold text-on-surface-muted">Buổi tiếp theo</p>
        <p className="text-title font-semibold">{template.nameVi}</p>
        <p className="text-body-md text-on-surface-muted">
          {label} · {template.focusVi}
        </p>
        <p className="text-label-md font-semibold text-accent">Xem bài tập ›</p>
      </Card>
    </Link>
  )
}
