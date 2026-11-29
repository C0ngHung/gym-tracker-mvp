import { Link } from 'react-router'
import { Banner } from '@/components/ui/Banner'
import { CHECK_IN_DUE_AFTER_DAYS } from '@/domain/check-in'
import { useCheckInDue } from './useReviewData'

/** Nudges for the 2–4 week review once 14 days have passed. */
export function CheckInReminder({ showLink = true }: { showLink?: boolean }) {
  const due = useCheckInDue()
  if (!due) return null

  return (
    <Banner tone="neutral" role="status" className="mb-4">
      <p className="font-semibold">Đến lúc check-in {CHECK_IN_DUE_AFTER_DAYS} ngày</p>
      <p>Ghi lại cảm nhận ngực/vai và lưng dưới, rồi xem xu hướng cân nặng và mức tạ.</p>
      {showLink ? (
        <Link to="/review" className="mt-1 inline-flex min-h-12 items-center font-semibold text-accent underline">
          Mở Đánh giá
        </Link>
      ) : null}
    </Banner>
  )
}
