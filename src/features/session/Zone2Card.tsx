import { Card } from '@/components/ui/Card'
import { cardioOptions, zone2 } from '@/data/cardio'
import { getExercise } from '@/data/catalog'
import { formatRange } from '@/lib/format'
import { VideoLinkButton } from './VideoLinkButton'

/** Zone 2 guidance: heart-rate band, talk test, and the two ways to do it. */
export function Zone2Card() {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">Zone 2 cardio</h2>
      <p className="text-body-md">{zone2.purposeVi}</p>
      <p className="text-numeric-md font-bold tabular-nums">
        {formatRange(zone2.heartRateBpm)} <span className="text-body-md font-normal text-on-surface-muted">nhịp/phút (tuổi {zone2.age})</span>
      </p>
      <ul className="list-disc pl-5 text-body-md">
        <li>Dấu hiệu đúng: {zone2.talkTestVi}</li>
        <li>{zone2.avoidVi}</li>
      </ul>
      <ul className="flex flex-col">
        {cardioOptions.map((option) => (
          <li key={option.exerciseId} className="flex flex-wrap items-center justify-between gap-x-3">
            <span className="text-body-md">
              <span className="font-semibold">{getExercise(option.exerciseId).nameEn}</span> — {option.detailVi}
            </span>
            <VideoLinkButton exerciseId={option.exerciseId} />
          </li>
        ))}
      </ul>
    </Card>
  )
}
