import { PageHeader } from '@/components/ui/PageHeader'
import { BackupReminder } from '@/features/backup/BackupReminder'
import { CheckInReminder } from '@/features/review/CheckInReminder'
import { ActiveSessionCard } from '@/features/schedule/ActiveSessionCard'
import { NextSessionCard } from '@/features/schedule/NextSessionCard'
import { ScheduleModeSwitch } from '@/features/schedule/ScheduleModeSwitch'
import { TodayCard } from '@/features/schedule/TodayCard'
import { useScheduleOverview } from '@/features/schedule/useScheduleOverview'
import { useStartSession } from '@/features/schedule/useStartSession'
import { WeekStrip } from '@/features/schedule/WeekStrip'
import { isoWeekday, WEEKDAY_LABEL_VI } from '@/lib/date'

export function TodayPage() {
  const overview = useScheduleOverview()
  const startSession = useStartSession()

  if (!overview) return null

  const { today, settings, activeSession, week, nextTemplate, nextDate } = overview
  const subtitle = `${WEEKDAY_LABEL_VI[isoWeekday(today)]}, ${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <PageHeader title="Hôm nay" subtitle={subtitle} />
      <BackupReminder />
      <CheckInReminder />

      {activeSession ? <ActiveSessionCard session={activeSession} /> : <TodayCard overview={overview} onStart={startSession} />}

      <NextSessionCard templateId={nextTemplate} date={nextDate} />
      <WeekStrip week={week} />
      <ScheduleModeSwitch mode={settings.scheduleMode} />
    </div>
  )
}
