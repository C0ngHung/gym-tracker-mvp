import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { getExercise } from '@/data/catalog'
import { updateSession } from '@/db/sessions.repo'
import type { PrescriptionSlot } from '@/types/exercise.types'
import type { Session } from '@/types/log.schema'

type VariantSwitcherProps = {
  session: Session
  slot: PrescriptionSlot
  selectedExerciseId: string
}

/** "A hoặc B" picker. The choice is saved on the session and remembered for the next one. */
export function VariantSwitcher({ session, slot, selectedExerciseId }: VariantSwitcherProps) {
  const options = slot.options.map((option) => ({
    value: option.exerciseId,
    label: `${getExercise(option.exerciseId).nameEn}${option.recommended ? ' (khuyến nghị)' : ''}`,
  }))

  return (
    <SegmentedControl
      label={`Chọn biến thể cho bài ${slot.slot}`}
      options={options}
      value={selectedExerciseId}
      onChange={(exerciseId) =>
        void updateSession(session.id, { variantChoices: { ...session.variantChoices, [slot.slot]: exerciseId } })
      }
    />
  )
}
