import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { COOLDOWN_MINUTES, cooldownStretches } from '@/data/cardio'
import { getExercise } from '@/data/catalog'
import { cn } from '@/lib/cn'
import { VideoLinkButton } from './VideoLinkButton'

/** Last 5 minutes of Block 3: Doorway Pec Stretch and a hip-flexor stretch, 30s per side each. */
export function CooldownChecklist() {
  const [done, setDone] = useState<ReadonlySet<string>>(new Set())

  const toggle = (id: string) =>
    setDone((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">Giãn cơ · {COOLDOWN_MINUTES} phút cuối</h2>
      <ul className="flex flex-col gap-3">
        {cooldownStretches.map((stretch) => {
          const checked = done.has(stretch.id)
          const title = stretch.exerciseIds.map((id) => getExercise(id).nameEn).join(' / ')
          return (
            <li key={stretch.id} className="flex flex-col gap-1">
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggle(stretch.id)}
                className="flex min-h-14 w-full items-center gap-3 text-left"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-sm border-2 text-label-lg font-bold',
                    checked ? 'border-accent bg-accent text-on-accent' : 'border-border-strong text-transparent',
                  )}
                >
                  ✓
                </span>
                <span>
                  <span className="block text-label-lg font-semibold">{title}</span>
                  <span className="block text-body-sm text-on-surface-muted">
                    {stretch.seconds} giây{stretch.perSide ? '/bên' : ''}
                  </span>
                </span>
              </button>
              <div className="flex flex-wrap gap-x-4">
                {stretch.exerciseIds.map((id) => (
                  <VideoLinkButton key={id} exerciseId={id} />
                ))}
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
