import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { cardioModes } from '@/data/cardio'
import { finishSession } from '@/db/sessions.repo'
import { formatClock, formatRange } from '@/lib/format'
import type { CardioPlacement, SessionTemplate } from '@/types/exercise.types'
import type { Session } from '@/types/log.schema'
import { CooldownChecklist } from './CooldownChecklist'
import { FinishSessionPanel } from './FinishSessionPanel'
import { useStopwatch } from './useStopwatch'
import { Zone2Card } from './Zone2Card'

type CardioChoice = 'full' | 'rush10' | 'skipped'

const choiceOptions: readonly { value: CardioChoice; label: string }[] = [
  { value: 'full', label: '15–20 phút' },
  { value: 'rush10', label: 'Rút gọn 10p' },
  { value: 'skipped', label: 'Bỏ qua' },
]

const placementLabel: Record<CardioPlacement, { text: string; tone: 'accent' | 'muted' }> = {
  recommended: { text: 'Khuyến nghị buổi này', tone: 'accent' },
  optional: { text: 'Tùy chọn nếu còn sức', tone: 'muted' },
  none: { text: 'Không bắt buộc ở buổi này', tone: 'muted' },
}

type CardioBlockProps = {
  session: Session
  template: SessionTemplate
}

/** Block 3 — Zone 2 cardio, a short stretch cool-down, and finishing the session. */
export function CardioBlock({ session, template }: CardioBlockProps) {
  const [choice, setChoice] = useState<CardioChoice>(template.cardio === 'none' ? 'skipped' : 'full')
  const stopwatch = useStopwatch()
  const placement = placementLabel[template.cardio]

  async function handleFinish() {
    const minutes =
      choice === 'skipped'
        ? 0
        : stopwatch.elapsedSec > 0
          ? Math.round(stopwatch.elapsedSec / 60)
          : cardioModes[choice].minutes.min
    await finishSession(session.id, { mode: choice, minutes })
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title font-semibold">Cardio & giãn cơ</h2>
          <Badge tone={placement.tone}>{placement.text}</Badge>
        </div>
        <SegmentedControl label="Thời lượng cardio" options={choiceOptions} value={choice} onChange={setChoice} />

        {choice === 'skipped' ? (
          <Banner tone="neutral">Bận? Có thể đi bộ nhẹ 30 phút vào ngày nghỉ thay cho Block 3.</Banner>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <p className="text-clock font-bold tabular-nums" role="timer" aria-label="Thời gian cardio">
              {formatClock(stopwatch.elapsedSec)}
            </p>
            <p className="text-body-sm text-on-surface-muted">Mục tiêu {formatRange(cardioModes[choice].minutes)} phút</p>
            <div className="grid w-full grid-cols-2 gap-2">
              <Button variant={stopwatch.running ? 'secondary' : 'primary'} onClick={stopwatch.running ? stopwatch.pause : stopwatch.start}>
                {stopwatch.running ? 'Tạm dừng' : stopwatch.elapsedSec > 0 ? 'Tiếp tục' : 'Bắt đầu'}
              </Button>
              <Button onClick={stopwatch.reset} disabled={stopwatch.elapsedSec === 0}>
                Đặt lại
              </Button>
            </div>
          </div>
        )}
      </Card>

      {choice !== 'skipped' ? <Zone2Card /> : null}
      <CooldownChecklist />

      <FinishSessionPanel sessionId={session.id} onFinish={handleFinish} />
    </div>
  )
}
