import { useId } from 'react'
import { CheckboxRow } from '@/components/ui/CheckboxRow'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import type { FeelDraft } from './checkIn.form'

const ratingOptions = (['1', '2', '3', '4', '5'] as const).map((value) => ({ value, label: value }))

type FeelFieldsProps = {
  /** e.g. "Incline DB Press" */
  title: string
  value: FeelDraft
  onChange: (next: FeelDraft) => void
}

/** Chest-feel rating (1–5), front-delt pinch and a note for one lift. */
export function FeelFields({ title, value, onChange }: FeelFieldsProps) {
  const noteId = useId()

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="text-label-lg font-semibold">{title}</legend>
      <p className="text-body-sm text-on-surface-muted">Cảm nhận rõ ngực? 1 = không rõ · 5 = rất rõ</p>
      <SegmentedControl
        label={`Cảm nhận ngực — ${title}`}
        options={ratingOptions}
        value={value.rating === null ? null : (String(value.rating) as (typeof ratingOptions)[number]['value'])}
        onChange={(rating) => onChange({ ...value, rating: Number(rating) })}
      />
      <CheckboxRow checked={value.frontDeltPinch} onChange={(frontDeltPinch) => onChange({ ...value, frontDeltPinch })}>
        Bị cấn vai trước
      </CheckboxRow>
      <label htmlFor={noteId} className="text-label-sm font-semibold text-on-surface-muted">
        Ghi chú (không bắt buộc)
      </label>
      <input
        id={noteId}
        type="text"
        autoComplete="off"
        value={value.note}
        onChange={(event) => onChange({ ...value, note: event.target.value })}
        className="h-12 rounded-md border border-border-strong bg-surface-raised px-3 text-body-md"
      />
    </fieldset>
  )
}
