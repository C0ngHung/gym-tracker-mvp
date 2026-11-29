import { Banner } from '@/components/ui/Banner'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { updateSettings } from '@/db/settings.repo'
import type { ScheduleMode } from '@/types/log.schema'
import { CONSECUTIVE_DAYS_RULE_VI, scheduleModeOptions } from './scheduleCopy'

/** Quick switch between Lịch chuẩn and Lịch linh hoạt; flexible mode always shows the rest rule. */
export function ScheduleModeSwitch({ mode }: { mode: ScheduleMode }) {
  return (
    <div className="flex flex-col gap-2">
      <SegmentedControl
        label="Chế độ lịch tập"
        options={scheduleModeOptions}
        value={mode}
        onChange={(scheduleMode) => void updateSettings({ scheduleMode })}
      />
      {mode === 'flexible' ? <Banner tone="neutral">{CONSECUTIVE_DAYS_RULE_VI}</Banner> : null}
    </div>
  )
}
