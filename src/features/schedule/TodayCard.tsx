import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { getSessionTemplate } from '@/data/templates'
import type { SessionTemplateId } from '@/types/exercise.types'
import type { TimeOfDay } from '@/types/log.schema'
import { CONSECUTIVE_DAYS_RULE_VI, templateShortName } from './scheduleCopy'
import type { ScheduleOverview } from './useScheduleOverview'

const timeOfDayOptions: readonly { value: TimeOfDay; label: string }[] = [
  { value: 'morning', label: 'Sáng sớm' },
  { value: 'evening', label: 'Tối' },
]

type TodayCardProps = {
  overview: ScheduleOverview
  onStart: (templateId: SessionTemplateId, timeOfDay: TimeOfDay) => Promise<void>
}

/** "Buổi hôm nay": what the schedule offers today, with the safeguards that matter. */
export function TodayCard({ overview, onStart }: TodayCardProps) {
  const { suggestion, settings } = overview
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(settings.defaultTimeOfDay)
  const [starting, setStarting] = useState(false)

  const start = (templateId: SessionTemplateId) => {
    setStarting(true)
    void onStart(templateId, timeOfDay).finally(() => setStarting(false))
  }

  if (suggestion.alreadyTrainedToday) {
    return (
      <Card className="flex flex-col gap-1">
        <Badge tone="accent" className="self-start">
          Buổi hôm nay
        </Badge>
        <p className="text-title font-semibold text-accent">✓ Đã tập xong hôm nay</p>
        <p className="text-body-md text-on-surface-muted">Nghỉ ngơi, ngủ đủ và ăn đủ đạm để cơ phục hồi.</p>
      </Card>
    )
  }

  const timeOfDayPicker = (
    <SegmentedControl label="Thời điểm tập" options={timeOfDayOptions} value={timeOfDay} onChange={setTimeOfDay} />
  )

  const consecutiveWarning = suggestion.exceedsConsecutive ? (
    <Banner role="alert">
      <p className="font-semibold">Hôm nay sẽ là ngày tập thứ 3 liên tiếp</p>
      <p>{CONSECUTIVE_DAYS_RULE_VI} Cân nhắc nghỉ hôm nay.</p>
    </Banner>
  ) : null

  if (suggestion.planned) {
    const template = getSessionTemplate(suggestion.planned)
    return (
      <Card className="flex flex-col gap-3">
        <Badge tone="accent" className="self-start">
          Buổi hôm nay
        </Badge>
        <div>
          <h2 className="text-headline-md font-bold">{template.nameVi}</h2>
          <p className="text-body-md text-on-surface-muted">{template.focusVi}</p>
          <p className="text-body-sm text-on-surface-muted">
            {template.totalWorkingSets} hiệp · Block 2 {template.durationVi} · tổng 90–110 phút
          </p>
        </div>
        {consecutiveWarning}
        {suggestion.mismatch ? (
          <Banner tone="neutral">
            <p>
              Theo thứ tự 4 buổi, buổi kế tiếp của bạn là <strong>{templateShortName[suggestion.rotationNext]}</strong>. Bạn có
              thể tập buổi này thay vì {templateShortName[suggestion.planned]}.
            </p>
            <Button className="mt-2" disabled={starting} onClick={() => start(suggestion.rotationNext)}>
              Tập {templateShortName[suggestion.rotationNext]} thay thế
            </Button>
          </Banner>
        ) : null}
        {timeOfDayPicker}
        <Button variant="primary" block disabled={starting} onClick={() => start(suggestion.planned as SessionTemplateId)}>
          Bắt đầu {templateShortName[suggestion.planned]}
        </Button>
      </Card>
    )
  }

  // Rest day.
  return (
    <Card className="flex flex-col gap-3">
      <Badge className="self-start">Hôm nay</Badge>
      <div>
        <h2 className="text-headline-md font-bold">Nghỉ</h2>
        <p className="text-body-md text-on-surface-muted">
          {suggestion.walkDay ? 'Đi bộ nhẹ khoảng 30 phút nếu muốn.' : 'Ngủ đủ, ăn đủ đạm để phục hồi.'}
        </p>
      </div>
      {consecutiveWarning}
      {timeOfDayPicker}
      <Button disabled={starting} onClick={() => start(suggestion.rotationNext)}>
        Tập bù: bắt đầu {templateShortName[suggestion.rotationNext]}
      </Button>
    </Card>
  )
}
