import { useId, useState } from 'react'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { getExercise } from '@/data/catalog'
import { unilateralExerciseIds } from '@/data/weak-side'
import { addCheckIn } from '@/db/checkIns.repo'
import { toLocalDateString } from '@/lib/date'
import type { LowerBackFatigue } from '@/types/log.schema'
import { draftToCheckInInput, EMPTY_DRAFT, type CheckInDraft } from './checkIn.form'
import { FeelFields } from './FeelFields'

const periodOptions = [
  { value: '2', label: '2 tuần' },
  { value: '3', label: '3 tuần' },
  { value: '4', label: '4 tuần' },
] as const

const lowerBackOptions: readonly { value: LowerBackFatigue; label: string }[] = [
  { value: 'none', label: 'Không' },
  { value: 'mild', label: 'Hơi mỏi' },
  { value: 'lasting', label: 'Mỏi kéo dài' },
]

const textInputClassName = 'h-12 rounded-md border border-border-strong bg-surface-raised px-3 text-body-md'

/** The 2–4 week subjective check-in: chest vs front-delt feel, next-day lower back, left/right notes. */
export function CheckInForm() {
  const notesId = useId()
  const [draft, setDraft] = useState<CheckInDraft>(EMPTY_DRAFT)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  async function handleSubmit() {
    const result = draftToCheckInInput(draft)
    if (!result.ok) {
      setSaved(false)
      setError(result.error)
      return
    }
    setError(null)
    await addCheckIn({ ...result.value, date: toLocalDateString(new Date()) })
    setDraft(EMPTY_DRAFT)
    setSaved(true)
  }

  return (
    <Card className="flex flex-col gap-4" role="group" aria-label="Check-in">
      <h2 className="text-title font-semibold">Check-in 2–4 tuần</h2>

      <SegmentedControl
        label="Kỳ đánh giá"
        options={periodOptions}
        value={String(draft.periodWeeks) as '2' | '3' | '4'}
        onChange={(value) => setDraft({ ...draft, periodWeeks: Number(value) as 2 | 3 | 4 })}
      />

      <FeelFields title="Incline DB Press" value={draft.incline} onChange={(incline) => setDraft({ ...draft, incline })} />
      <FeelFields title="Ép cáp (Cable Fly)" value={draft.cable} onChange={(cable) => setDraft({ ...draft, cable })} />

      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="text-label-lg font-semibold">Lưng dưới mỏi sang hôm sau?</legend>
        <p className="text-body-sm text-on-surface-muted">Sau Lower A / Lower B có bị mỏi kéo dài sang hôm sau không?</p>
        <p className="text-label-sm font-semibold text-on-surface-muted">Lower A</p>
        <SegmentedControl label="Lưng dưới sau Lower A" options={lowerBackOptions} value={draft.lowerA} onChange={(lowerA) => setDraft({ ...draft, lowerA })} />
        <p className="text-label-sm font-semibold text-on-surface-muted">Lower B</p>
        <SegmentedControl label="Lưng dưới sau Lower B" options={lowerBackOptions} value={draft.lowerB} onChange={(lowerB) => setDraft({ ...draft, lowerB })} />
      </fieldset>

      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="text-label-lg font-semibold">Chênh lệch trái / phải</legend>
        {unilateralExerciseIds.map((exerciseId) => {
          const name = getExercise(exerciseId).nameEn
          return (
            <label key={exerciseId} className="flex flex-col gap-1">
              <span className="text-label-sm font-semibold text-on-surface-muted">{name}</span>
              <input
                type="text"
        autoComplete="off"
                value={draft.imbalance[exerciseId] ?? ''}
                onChange={(event) => setDraft({ ...draft, imbalance: { ...draft.imbalance, [exerciseId]: event.target.value } })}
                className={textInputClassName}
              />
            </label>
          )
        })}
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor={notesId} className="text-label-sm font-semibold text-on-surface-muted">
          Ghi chú chung (không bắt buộc)
        </label>
        <input
          id={notesId}
          type="text"
        autoComplete="off"
          value={draft.notes}
          onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
          className={textInputClassName}
        />
      </div>

      {error ? <Banner role="alert">{error}</Banner> : null}
      {saved ? (
        <Banner tone="neutral" role="status">
          Đã lưu check-in.
        </Banner>
      ) : null}
      <Button variant="primary" block onClick={() => void handleSubmit()}>
        Lưu check-in
      </Button>
    </Card>
  )
}
