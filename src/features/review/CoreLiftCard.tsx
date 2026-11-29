import { Card } from '@/components/ui/Card'
import { LineChart, type ChartMarker, type ChartSeries } from '@/components/ui/LineChart'
import { getExercise } from '@/data/catalog'
import { chartMetric } from '@/domain/core-lifts'
import { formatDayMonth, parseLocalDate } from '@/lib/date'
import { formatDecimal } from '@/lib/number'
import type { CoreLiftSeries } from './useReviewData'
import type { CoreLift } from '@/domain/core-lifts'

const MARKERS: readonly ChartMarker[] = ['circle', 'square', 'triangle']
const RECENT_SHOWN = 3

type CoreLiftCardProps = {
  lift: CoreLift
  series: CoreLiftSeries[]
}

/** Top set of each completed session for one pillar lift; variants (e.g. Squat vs Hack) are separate series. */
export function CoreLiftCard({ lift, series }: CoreLiftCardProps) {
  const metric = chartMetric(series.flatMap((item) => item.points))
  const unit = metric === 'kg' ? 'kg' : 'reps'

  const chartSeries: ChartSeries[] = series.map((item, index) => ({
    id: item.exerciseId,
    label: getExercise(item.exerciseId).nameEn,
    points: item.points.map((point) => ({ x: parseLocalDate(point.date).getTime(), y: metric === 'kg' ? point.kg : point.reps })),
    marker: MARKERS[index % MARKERS.length] ?? 'circle',
    tone: index === 0 ? 'accent' : 'muted',
  }))

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">{lift.labelVi}</h2>

      {series.length === 0 ? (
        <p className="text-body-md text-on-surface-muted">Chưa có buổi tập hoàn thành nào với bài này.</p>
      ) : (
        <>
          <LineChart
            series={chartSeries}
            unit={unit}
            ariaLabel={`Biểu đồ ${lift.labelVi}: ${metric === 'kg' ? 'mức tạ' : 'số reps'} của hiệp tốt nhất mỗi buổi`}
            formatX={(ms) => formatDayMonth(new Date(ms))}
            minSpan={metric === 'kg' ? 5 : 2}
          />
          <ul className="flex flex-col gap-1 text-body-md" aria-label={`Các buổi gần đây của ${lift.labelVi}`}>
            {series.flatMap((item) =>
              item.points.slice(-RECENT_SHOWN).reverse().map((point) => (
                <li key={`${item.exerciseId}-${point.sessionId}`} className="flex items-baseline justify-between gap-2">
                  <span className="text-on-surface-muted">
                    {formatDayMonth(parseLocalDate(point.date))}
                    {series.length > 1 ? ` · ${getExercise(item.exerciseId).nameEn}` : ''}
                  </span>
                  <strong className="tabular-nums">
                    {formatDecimal(point.kg)} kg × {point.reps}
                  </strong>
                </li>
              )),
            )}
          </ul>
        </>
      )}
    </Card>
  )
}
