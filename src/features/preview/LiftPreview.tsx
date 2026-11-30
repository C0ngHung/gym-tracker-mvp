import { Card } from '@/components/ui/Card'
import { ExerciseHeader } from '@/features/session/ExerciseHeader'
import { groupSlots, resolveSlot } from '@/features/session/slotView'
import { formatRest } from '@/lib/format'
import type { PrescriptionSlot } from '@/types/exercise.types'

/** Each option resolved on its own, so a per-option rep/rest/RIR override is shown instead of the slot default. */
function SlotPreview({ slot }: { slot: PrescriptionSlot }) {
  const label = `Bài ${slot.slot}`

  if (slot.options.length === 1) {
    return (
      <Card>
        <ExerciseHeader view={resolveSlot(slot, {})} slotLabel={label} previous={undefined} />
      </Card>
    )
  }

  return (
    <Card className="flex flex-col gap-4">
      <p className="text-body-sm text-on-surface-muted">{label} — chọn 1 trong {slot.options.length} bài</p>
      {slot.options.map((option) => (
        <ExerciseHeader
          key={option.exerciseId}
          view={resolveSlot(slot, { [slot.slot]: option.exerciseId })}
          slotLabel={option.recommended ? 'Khuyến nghị' : 'Thay thế'}
          previous={undefined}
        />
      ))}
    </Card>
  )
}

function SupersetPreview({ a, b }: { a: PrescriptionSlot; b: PrescriptionSlot }) {
  const viewA = resolveSlot(a, {})
  const viewB = resolveSlot(b, {})

  return (
    <Card className="flex flex-col gap-4" role="group" aria-label="Superset 7A và 7B">
      <div className="flex flex-col gap-1">
        <h2 className="text-title font-semibold">Superset 7A ⇄ 7B</h2>
        <p className="text-body-md text-on-surface-muted">
          7A → nghỉ {formatRest(viewA.restSec)} → 7B → nghỉ {formatRest(viewB.restSec)} → lặp lại, {a.sets} vòng.
        </p>
      </div>
      <ExerciseHeader view={viewA} slotLabel="7A" previous={undefined} />
      <ExerciseHeader view={viewB} slotLabel="7B" previous={undefined} />
    </Card>
  )
}

/** Block 2 in program order, with 7A/7B paired as one superset card. */
export function LiftPreview({ slots }: { slots: readonly PrescriptionSlot[] }) {
  return (
    <div className="flex flex-col gap-4">
      {groupSlots(slots).map((group) =>
        group.kind === 'superset' ? (
          <SupersetPreview key="superset" a={group.a} b={group.b} />
        ) : (
          <SlotPreview key={group.slot.slot} slot={group.slot} />
        ),
      )}
    </div>
  )
}
