import { Card } from '@/components/ui/Card'
import { getExercise } from '@/data/catalog'
import type { ImbalanceSummary } from '@/domain/imbalance'
import { formatDayMonth, parseLocalDate } from '@/lib/date'
import { formatDecimal } from '@/lib/number'
import type { CheckIn } from '@/types/log.schema'

function summaryLine(summary: ImbalanceSummary): string {
  if (summary.meanDiffReps === null) {
    return summary.skippedDifferentLoad > 0
      ? 'Hai bên dùng mức tạ khác nhau nên chưa so sánh được.'
      : 'Chưa đủ dữ liệu cả hai bên.'
  }
  if (summary.weakerSide === null) return 'Hai bên cân bằng.'
  const side = summary.weakerSide === 'left' ? 'trái' : 'phải'
  return `Bên ${side} yếu hơn ~${formatDecimal(Math.abs(summary.meanDiffReps))} rep (${summary.percent}%).`
}

type ImbalanceCardProps = {
  summaries: ImbalanceSummary[]
  /** Latest check-in, for the manual left/right notes. */
  latestCheckIn: CheckIn | undefined
}

/** Left vs right on the unilateral lifts, compared at the same load. */
export function ImbalanceCard({ summaries, latestCheckIn }: ImbalanceCardProps) {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">Chênh lệch trái / phải</h2>
      <ul className="flex flex-col gap-4">
        {summaries.map((summary) => {
          const note = latestCheckIn?.imbalanceNotes[summary.exerciseId]
          return (
            <li key={summary.exerciseId} className="flex flex-col gap-1">
              <p className="text-label-lg font-semibold">{getExercise(summary.exerciseId).nameEn}</p>
              <p className="text-body-md">{summaryLine(summary)}</p>
              {summary.rows.length > 0 ? (
                <ul className="text-body-sm text-on-surface-muted tabular-nums" aria-label="Các buổi gần đây">
                  {summary.rows.map((row) => (
                    <li key={row.sessionId}>
                      {formatDayMonth(parseLocalDate(row.date))} · Trái {formatDecimal(row.leftAvgReps)} · Phải{' '}
                      {formatDecimal(row.rightAvgReps)} reps
                    </li>
                  ))}
                </ul>
              ) : null}
              {note ? <p className="text-body-sm">Ghi chú: {note}</p> : null}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
