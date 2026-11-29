import { useCallback } from 'react'
import { upsertSetLog } from '@/db/setLogs.repo'
import { restAfterSet } from '@/domain/rest-policy'
import type { SetValues } from '@/domain/prefill'
import { unlockAudio } from '@/features/rest-timer/cues'
import { useRestTimer } from '@/features/rest-timer/restTimerContext'
import type { PrescriptionSlot, Range, SessionTemplate } from '@/types/exercise.types'
import type { Side } from '@/types/log.schema'

export type CompleteSetInput = {
  slot: PrescriptionSlot
  exerciseId: string
  exerciseName: string
  /** Effective rest range (option override or slot default). */
  restSec: Range
  setIndex: number
  side?: Side | undefined
  values: SetValues
  /** For per-side slots: the other side of this same set is already logged. */
  otherSideDone: boolean
  /** Correcting an already-completed set: save it but do not start a rest timer. */
  isEdit?: boolean
}

/** Persists a completed working set, then starts the rest timer when the policy says so. */
export function useCompleteSet(sessionId: string, template: SessionTemplate) {
  const { start } = useRestTimer()

  return useCallback(
    async ({ slot, exerciseId, exerciseName, restSec, setIndex, side, values, otherSideDone, isEdit }: CompleteSetInput) => {
      // Tap = user gesture: unlock audio now so the end-of-rest beep can play later.
      unlockAudio()
      await upsertSetLog({ sessionId, exerciseId, setIndex, side, ...values })
      if (isEdit) return

      const isLastSlotOfSession = template.slots[template.slots.length - 1] === slot
      const plan = restAfterSet({ slot, restSec, setIndex, otherSideDone, isLastSlotOfSession })
      if (plan) start(plan.durationSec, `Nghỉ · ${exerciseName}`)
    },
    [sessionId, template, start],
  )
}
