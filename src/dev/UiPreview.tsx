import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Collapsible } from '@/components/ui/Collapsible'
import { NumberStepper } from '@/components/ui/NumberStepper'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

type TimeOfDay = 'morning' | 'evening'

const timeOfDayOptions = [
  { value: 'morning', label: 'Sáng sớm' },
  { value: 'evening', label: 'Tối' },
] as const

/** Scratch page to eyeball DESIGN.md tokens against the primitives. Not shipped in routes. */
export function UiPreview() {
  const [kg, setKg] = useState<number | null>(127.5)
  const [reps, setReps] = useState<number | null>(99)
  const [rir, setRir] = useState<number | null>(2)
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('evening')

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-headline-lg font-bold">Gym Floor — UI preview</h1>

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">Tăng tạ: +2.5 kg</Badge>
          <Badge>4 x 8–10</Badge>
          <Badge tone="timer">Nghỉ 2.5–3p</Badge>
          <Badge tone="danger">Cẩn thận vai</Badge>
        </div>
        <p className="text-title font-semibold">Incline Dumbbell Press</p>
        <p className="text-body-md text-on-surface-muted">Đẩy tạ đơn ghế nghiêng 25–30°</p>
        <Collapsible title="Kỹ thuật">
          <p>Khuỷu tay khép góc ~45° so với thân, hạ chậm 2–3 giây.</p>
        </Collapsible>
      </Card>

      <Card raised className="flex flex-col gap-3">
        {/* Weight gets a full row (values like 127.5); reps and RIR are short and share one. */}
        <NumberStepper label="Tạ" unit="kg" value={kg} onChange={setKg} step={2.5} prefilled />
        <div className="grid grid-cols-2 gap-3">
          <NumberStepper label="Reps" value={reps} onChange={setReps} step={1} inputMode="numeric" max={99} />
          <NumberStepper label="RIR" value={rir} onChange={setRir} step={1} inputMode="numeric" max={5} />
        </div>
        <Button variant="primary" block>
          Hoàn thành hiệp
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button>−15s</Button>
          <Button>+15s</Button>
        </div>
        <Button variant="danger" block>
          Thay thế toàn bộ dữ liệu
        </Button>
        <Button variant="ghost" block>
          Bỏ qua
        </Button>
      </Card>

      <SegmentedControl label="Thời điểm tập" options={timeOfDayOptions} value={timeOfDay} onChange={setTimeOfDay} />

      <div className="flex items-center justify-between rounded-lg bg-timer p-4 text-on-timer">
        <span className="text-numeric-md font-semibold">Nghỉ</span>
        <span className="text-clock font-bold tabular-nums">2:30</span>
      </div>
    </main>
  )
}
