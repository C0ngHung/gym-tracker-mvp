import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { getExercise } from '@/data/catalog'
import { deleteCheckIn } from '@/db/checkIns.repo'
import { formatFullDate } from '@/lib/date'
import type { CheckIn, LowerBackFatigue } from '@/types/log.schema'

const LOWER_BACK_VI: Record<LowerBackFatigue, string> = { none: 'không', mild: 'hơi mỏi', lasting: 'mỏi kéo dài' }

function Entry({ checkIn }: { checkIn: CheckIn }) {
  const [confirming, setConfirming] = useState(false)
  const label = formatFullDate(checkIn.date)
  const imbalance = Object.entries(checkIn.imbalanceNotes)

  return (
    <li className="flex flex-col gap-1 border-t border-border pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-label-lg font-semibold">
          {label} <span className="font-normal text-on-surface-muted">· kỳ {checkIn.periodWeeks} tuần</span>
        </p>
        {confirming ? (
          <span className="flex gap-1">
            <Button variant="ghost" className="px-3" onClick={() => setConfirming(false)}>
              Giữ
            </Button>
            <Button variant="danger" className="px-3" onClick={() => void deleteCheckIn(checkIn.id)}>
              Xóa
            </Button>
          </span>
        ) : (
          <Button variant="ghost" className="px-3" aria-label={`Xóa check-in ngày ${label}`} onClick={() => setConfirming(true)}>
            Xóa
          </Button>
        )}
      </div>
      <p className="text-body-md">
        Incline DB: {checkIn.inclineDbChestFeel.rating}/5{checkIn.inclineDbChestFeel.frontDeltPinch ? ', cấn vai trước' : ''}
        {checkIn.inclineDbChestFeel.note ? ` — ${checkIn.inclineDbChestFeel.note}` : ''}
      </p>
      <p className="text-body-md">
        Ép cáp: {checkIn.cableFlyChestFeel.rating}/5{checkIn.cableFlyChestFeel.frontDeltPinch ? ', cấn vai trước' : ''}
        {checkIn.cableFlyChestFeel.note ? ` — ${checkIn.cableFlyChestFeel.note}` : ''}
      </p>
      <p className="text-body-md">
        Lưng dưới hôm sau: Lower A {LOWER_BACK_VI[checkIn.lowerBackNextDay.lowerA]} · Lower B {LOWER_BACK_VI[checkIn.lowerBackNextDay.lowerB]}
      </p>
      {imbalance.map(([exerciseId, note]) => (
        <p key={exerciseId} className="text-body-sm text-on-surface-muted">
          {getExercise(exerciseId).nameEn}: {note}
        </p>
      ))}
      {checkIn.notes ? <p className="text-body-sm text-on-surface-muted">{checkIn.notes}</p> : null}
    </li>
  )
}

export function CheckInHistory({ checkIns }: { checkIns: readonly CheckIn[] }) {
  if (checkIns.length === 0) return null
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">Lịch sử check-in</h2>
      <ul className="flex flex-col gap-3">
        {checkIns.map((checkIn) => (
          <Entry key={checkIn.id} checkIn={checkIn} />
        ))}
      </ul>
    </Card>
  )
}
