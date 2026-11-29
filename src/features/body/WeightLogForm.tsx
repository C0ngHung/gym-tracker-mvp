import { useId, useState } from 'react'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { NumberStepper } from '@/components/ui/NumberStepper'
import { upsertBodyWeight } from '@/db/bodyWeights.repo'
import { formatFullDate, toLocalDateString } from '@/lib/date'
import { formatDecimal } from '@/lib/number'

const MIN_KG = 30
const MAX_KG = 200
const inputClassName =
  'h-14 w-full rounded-md border border-border-strong bg-surface-raised px-3 text-body-lg text-on-surface'

type WeightLogFormProps = {
  /** Most recent reading (or the baseline). Must be known at mount: the stepper seeds from it once. */
  initialKg: number
}

/** Morning fasted weigh-in. One reading per day; saving the same date again replaces it. */
export function WeightLogForm({ initialKg }: WeightLogFormProps) {
  const dateId = useId()
  const noteId = useId()
  const [today] = useState(() => toLocalDateString(new Date()))
  const [date, setDate] = useState(today)
  const [kg, setKg] = useState<number | null>(initialKg)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  const canSave = kg !== null && kg >= MIN_KG && date !== '' && date <= today

  async function handleSave() {
    if (kg === null || !canSave) return
    setFailed(false)
    try {
      await upsertBodyWeight({ date, kg, note })
      setSaved(`Đã lưu ${formatDecimal(kg)} kg cho ngày ${formatFullDate(date)}.`)
      setNote('')
    } catch {
      setSaved(null)
      setFailed(true)
    }
  }

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">Cân sáng lúc đói</h2>
      <p className="text-body-sm text-on-surface-muted">Mục tiêu 3 lần/tuần, sau khi ngủ dậy, trước khi ăn uống.</p>

      <div className="flex flex-col gap-1">
        <label htmlFor={dateId} className="text-label-sm font-semibold text-on-surface-muted">
          Ngày cân
        </label>
        <input
          id={dateId}
          type="date"
          value={date}
          max={today}
          onChange={(event) => {
            setDate(event.target.value)
            setSaved(null)
          }}
          className={inputClassName}
        />
      </div>

      <NumberStepper label="Cân nặng" unit="kg" value={kg} step={0.1} min={MIN_KG} max={MAX_KG} onChange={setKg} />

      <div className="flex flex-col gap-1">
        <label htmlFor={noteId} className="text-label-sm font-semibold text-on-surface-muted">
          Ghi chú (không bắt buộc)
        </label>
        <input id={noteId} type="text" autoComplete="off" value={note} onChange={(event) => setNote(event.target.value)} className={inputClassName} />
      </div>

      <Button variant="primary" block disabled={!canSave} onClick={() => void handleSave()}>
        Lưu cân nặng
      </Button>

      {saved ? (
        <Banner tone="neutral" role="status">
          {saved}
        </Banner>
      ) : null}
      {failed ? <Banner role="alert">Không lưu được. Hãy thử lại.</Banner> : null}
    </Card>
  )
}
