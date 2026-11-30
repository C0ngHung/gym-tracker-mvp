import { Card } from '@/components/ui/Card'
import { getExercise } from '@/data/catalog'
import { getWarmup, WARMUP_MINUTES } from '@/data/warmups'
import { formatRange } from '@/lib/format'
import type { SessionTemplate } from '@/types/exercise.types'
import { VideoLinkButton } from '@/features/session/VideoLinkButton'

/** Block 1 summary: the mobility items and their videos, without the session checklist. */
export function WarmupPreview({ template }: { template: SessionTemplate }) {
  const items = getWarmup(template.warmup)

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-title font-semibold">Block 1 — Khởi động & mở khớp</h2>
        <p className="text-label-md font-semibold text-timer">{formatRange(WARMUP_MINUTES.standard)} phút</p>
      </div>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col">
            {item.kind === 'exercise' ? (
              <>
                <p className="text-body-md font-semibold">
                  {item.exerciseIds.map((id) => getExercise(id).nameEn).join(' hoặc ')}
                </p>
                <p className="text-body-sm text-on-surface-muted">{item.prescriptionVi}</p>
                <ul className="flex flex-col">
                  {item.exerciseIds.map((id) => (
                    <li key={id} className="flex flex-wrap items-center justify-between gap-x-3">
                      <span className="text-body-sm text-on-surface-muted">{getExercise(id).nameVi}</span>
                      <VideoLinkButton exerciseId={id} />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-body-md">{item.textVi}</p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
