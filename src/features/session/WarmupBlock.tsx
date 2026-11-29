import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { getExercise } from '@/data/catalog'
import { getWarmup } from '@/data/warmups'
import { updateSession } from '@/db/sessions.repo'
import { timeOfDayCues, warmupTargetMinutes } from '@/domain/time-of-day'
import { formatRange } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { SessionTemplate } from '@/types/exercise.types'
import type { Session, TimeOfDay } from '@/types/log.schema'
import { VideoLinkButton } from './VideoLinkButton'

const timeOfDayOptions: readonly { value: TimeOfDay; label: string }[] = [
  { value: 'morning', label: 'Sáng sớm' },
  { value: 'evening', label: 'Tối' },
]

type WarmupBlockProps = {
  session: Session
  template: SessionTemplate
  onNext: () => void
}

/** Block 1 — office-mobility checklist. Warm-up sets are a reminder only: they are never logged. */
export function WarmupBlock({ session, template, onNext }: WarmupBlockProps) {
  const items = getWarmup(template.warmup)
  const target = warmupTargetMinutes(session.timeOfDay)
  const checked = new Set(session.warmupChecked)

  const toggle = (id: string) => {
    const next = new Set(checked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    void updateSession(session.id, { warmupChecked: [...next] })
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-title font-semibold">Khởi động & mở khớp</h2>
          <p className="text-label-md font-semibold text-timer">{formatRange(target)} phút</p>
        </div>
        <SegmentedControl
          label="Thời điểm tập"
          options={timeOfDayOptions}
          value={session.timeOfDay}
          onChange={(timeOfDay) => void updateSession(session.id, { timeOfDay })}
        />
        <Banner tone="neutral">
          <ul className="list-disc pl-4">
            {timeOfDayCues(session.timeOfDay).map((cue) => (
              <li key={cue}>{cue}</li>
            ))}
          </ul>
        </Banner>
      </Card>

      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const done = checked.has(item.id)
          const title =
            item.kind === 'exercise'
              ? item.exerciseIds.map((id) => getExercise(id).nameEn).join(' hoặc ')
              : 'Hiệp làm quen tạ'
          return (
            <li key={item.id}>
              <Card className="flex flex-col gap-2">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggle(item.id)}
                  className="flex min-h-14 w-full items-center gap-3 text-left"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-sm border-2 text-label-lg font-bold',
                      done ? 'border-accent bg-accent text-on-accent' : 'border-border-strong text-transparent',
                    )}
                  >
                    ✓
                  </span>
                  <span className="min-w-0">
                    <span className={cn('block text-label-lg font-semibold', done && 'text-on-surface-muted')}>{title}</span>
                    {item.kind === 'exercise' ? (
                      <span className="block text-body-sm text-on-surface-muted">{item.prescriptionVi}</span>
                    ) : null}
                  </span>
                </button>

                {item.kind === 'exercise' ? (
                  <>
                    <p className="text-body-md">{item.purposeVi}</p>
                    <ul className="flex flex-col">
                      {item.exerciseIds.map((id) => {
                        const exercise = getExercise(id)
                        return (
                          <li key={id} className="flex flex-wrap items-center justify-between gap-x-3">
                            <span className="text-body-sm text-on-surface-muted">
                              {exercise.nameEn} — {exercise.nameVi}
                            </span>
                            <VideoLinkButton exerciseId={id} />
                          </li>
                        )
                      })}
                    </ul>
                  </>
                ) : (
                  <p className="text-body-md">{item.textVi}</p>
                )}
              </Card>
            </li>
          )
        })}
      </ul>

      <Button variant="primary" block onClick={onNext}>
        Sang Block 2 — Tạ chính
      </Button>
    </div>
  )
}
