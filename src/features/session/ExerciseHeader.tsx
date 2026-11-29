import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Banner } from '@/components/ui/Banner'
import { Collapsible } from '@/components/ui/Collapsible'
import type { PreviousSets } from '@/db/setLogs.repo'
import { formatRange, formatRest, formatSetsReps } from '@/lib/format'
import { previousSummary, type SlotView } from './slotView'
import { VideoLinkButton } from './VideoLinkButton'

type ExerciseHeaderProps = {
  view: SlotView
  /** "Bài 3" or "7A" */
  slotLabel: string
  previous: PreviousSets | null | undefined
  /** Progression badge, shown top-right. */
  badge?: ReactNode
}

/** Name, prescription chips, last-time summary, safety warning, technique cues and video link. */
export function ExerciseHeader({ view, slotLabel, previous, badge }: ExerciseHeaderProps) {
  const { exercise, slot, repRange, restSec, rir } = view

  return (
    <div className="flex flex-col gap-2">
      <div className="min-w-0">
        <p className="text-label-sm font-semibold text-on-surface-muted">{slotLabel}</p>
        <h2 className="text-title font-semibold">{exercise.nameEn}</h2>
        <p className="text-body-md text-on-surface-muted">{exercise.nameVi}</p>
      </div>

      {/* Own row: beside the title it squeezed long English names into 3 narrow lines at 375px. */}
      {badge ? <div className="flex flex-wrap gap-2">{badge}</div> : null}

      <div className="flex flex-wrap gap-2">
        <Badge>{formatSetsReps(slot.sets, repRange, slot.perSide ? exercise.unilateral : undefined)}</Badge>
        <Badge tone="timer">Nghỉ {formatRest(restSec)}</Badge>
        <Badge>RIR {formatRange(rir)}</Badge>
      </div>
      {slot.restNoteVi ? <p className="text-body-sm text-on-surface-muted">{slot.restNoteVi}</p> : null}

      {previous ? (
        <p className="text-body-sm text-on-surface-muted tabular-nums">Lần trước: {previousSummary(previous.sets)} (kg×reps)</p>
      ) : null}

      {exercise.warning ? <Banner role="note">{exercise.warning}</Banner> : null}

      {exercise.cues.length > 0 ? (
        <Collapsible title="Kỹ thuật">
          <ul className="list-disc pl-5">
            {exercise.cues.map((cue) => (
              <li key={cue}>{cue}</li>
            ))}
          </ul>
        </Collapsible>
      ) : null}

      <VideoLinkButton exerciseId={exercise.id} />
    </div>
  )
}
