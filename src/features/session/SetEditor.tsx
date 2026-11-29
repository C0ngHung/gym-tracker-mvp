import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { NumberStepper } from '@/components/ui/NumberStepper'
import type { SetValues } from '@/domain/prefill'
import { formatRange } from '@/lib/format'
import type { Equipment, Range } from '@/types/exercise.types'
import { defaultKgWithoutHistory, loadLabelVi, loadStepKg } from './loadInput'

type SetEditorProps = {
  label: string
  equipment: Equipment
  /** From the previous completed session (or the set being edited); muted until the user edits it. */
  prefill: SetValues | null
  repRange: Range
  rirTarget: Range
  onComplete: (values: SetValues) => void
  /** Present only when editing an already-completed set. */
  onCancel?: () => void
}

/**
 * The expanded, thumb-friendly editor for the set currently being done. Mount it with a `key`
 * per set so each set starts from its own prefill.
 * Layout rule (DESIGN.md): every stepper gets its own full-width row — side by side, the number
 * field is only ~33px wide at 375px once nested in the card + editor, and "10" gets clipped.
 */
export function SetEditor({ label, equipment, prefill, repRange, rirTarget, onComplete, onCancel }: SetEditorProps) {
  const [kg, setKg] = useState<number | null>(prefill ? prefill.kg : defaultKgWithoutHistory(equipment))
  const [reps, setReps] = useState<number | null>(prefill?.reps ?? null)
  const [rir, setRir] = useState<number | null>(prefill?.rir ?? rirTarget.max)
  const [kgEdited, setKgEdited] = useState(false)
  const [repsEdited, setRepsEdited] = useState(false)

  const loadInput = loadLabelVi(equipment)
  const canComplete = kg !== null && reps !== null && rir !== null

  return (
    <div className="flex flex-col gap-3 rounded-md border border-border-strong bg-surface-raised p-3" role="group" aria-label={label}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-label-lg font-semibold">{label}</p>
        <p className="text-body-sm text-on-surface-muted">
          Mục tiêu {formatRange(repRange)} reps · RIR {formatRange(rirTarget)}
        </p>
      </div>
      <NumberStepper
        label={loadInput.label}
        unit={loadInput.unit}
        value={kg}
        step={loadStepKg(equipment)}
        prefilled={prefill !== null && !kgEdited}
        onChange={(value) => {
          setKg(value)
          setKgEdited(true)
        }}
      />
      <NumberStepper
        label="Reps"
        value={reps}
        step={1}
        max={99}
        inputMode="numeric"
        prefilled={prefill !== null && !repsEdited}
        onChange={(value) => {
          setReps(value)
          setRepsEdited(true)
        }}
      />
      <NumberStepper label="RIR" value={rir} step={1} max={5} inputMode="numeric" onChange={setRir} />
      <Button
        variant="primary"
        block
        disabled={!canComplete}
        onClick={() => {
          if (kg !== null && reps !== null && rir !== null) onComplete({ kg, reps, rir })
        }}
      >
        {onCancel ? 'Lưu thay đổi' : 'Hoàn thành hiệp'}
      </Button>
      {onCancel ? (
        <Button variant="ghost" block onClick={onCancel}>
          Hủy
        </Button>
      ) : null}
    </div>
  )
}
