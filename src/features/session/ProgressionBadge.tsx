import { Badge } from '@/components/ui/Badge'
import type { PreviousSets } from '@/db/setLogs.repo'
import { evaluateProgression } from '@/domain/progression'
import type { SetLog } from '@/types/log.schema'
import { progressionLabelVi } from './progressionText'
import type { SlotView } from './slotView'

type ProgressionBadgeProps = {
  view: SlotView
  /** This session's logged sets for the exercise. */
  logs: readonly SetLog[]
  previous: PreviousSets | null | undefined
}

/**
 * Double-progression hint. Live: this session just hit the top of the range → "increase next time".
 * Start-of-session: last session qualified → "try +X today".
 */
export function ProgressionBadge({ view, logs, previous }: ProgressionBadgeProps) {
  const { slot, exercise, repRange } = view
  const input = {
    plannedSets: slot.sets,
    repMax: repRange.max,
    perSide: Boolean(slot.perSide),
    equipment: exercise.equipment,
  }

  const live = evaluateProgression({ ...input, sets: logs })
  if (live.eligible) return <Badge tone="accent">Đạt đỉnh — buổi sau tăng tạ</Badge>

  const fromLastSession = previous ? evaluateProgression({ ...input, sets: previous.sets }) : null
  if (fromLastSession?.eligible) {
    return <Badge tone="accent">Thử: {progressionLabelVi(fromLastSession.workingKg, fromLastSession.increment)}</Badge>
  }
  return null
}
