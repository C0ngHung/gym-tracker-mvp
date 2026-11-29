import type { ReactNode } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { useWeightTrend } from '@/features/body/useWeightTrend'
import { WeeklyTrendCard } from '@/features/body/WeeklyTrendCard'
import { CheckInForm } from '@/features/review/CheckInForm'
import { CheckInHistory } from '@/features/review/CheckInHistory'
import { CheckInReminder } from '@/features/review/CheckInReminder'
import { CoreLiftCard } from '@/features/review/CoreLiftCard'
import { ImbalanceCard } from '@/features/review/ImbalanceCard'
import { useReviewData } from '@/features/review/useReviewData'

/** Cards pack into two CSS columns on desktop (no row-height gaps); one column on a phone. */
function Tile({ children }: { children: ReactNode }) {
  return <div className="mb-4 break-inside-avoid">{children}</div>
}

/** The four checkpoints of the 2–4 week review: weight trend, core lifts, subjective check-in, left/right. */
export function ReviewPage() {
  const review = useReviewData()
  const weight = useWeightTrend()
  if (!review || !weight) return null

  return (
    <div>
      <PageHeader title="Đánh giá 2–4 tuần" subtitle="Cân nặng · mức tạ trụ cột · cảm nhận · trái/phải" />
      <CheckInReminder showLink={false} />

      <div className="md:columns-2 md:gap-4">
        <Tile>
          <WeeklyTrendCard data={weight} />
        </Tile>
        <Tile>
          <ImbalanceCard summaries={review.imbalance} latestCheckIn={review.checkIns[0]} />
        </Tile>
        {review.coreLifts.map(({ lift, series }) => (
          <Tile key={lift.id}>
            <CoreLiftCard lift={lift} series={series} />
          </Tile>
        ))}
        <Tile>
          <CheckInForm />
        </Tile>
        {review.checkIns.length > 0 ? (
          <Tile>
            <CheckInHistory checkIns={review.checkIns} />
          </Tile>
        ) : null}
      </div>
    </div>
  )
}
