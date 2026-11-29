import { useLiveQuery } from 'dexie-react-hooks'
import { getActiveSession, getDoneHistory } from '@/db/sessions.repo'
import { getSettings } from '@/db/settings.repo'
import {
  buildWeekPlan,
  getTodaySuggestion,
  nextTemplateInRotation,
  nextTrainingDate,
  type TodaySuggestion,
  type WeekDayView,
} from '@/domain/schedule'
import { toLocalDateString } from '@/lib/date'
import type { SessionTemplateId } from '@/types/exercise.types'
import type { Session, Settings } from '@/types/log.schema'

export type ScheduleOverview = {
  settings: Settings
  today: Date
  suggestion: TodaySuggestion
  week: WeekDayView[]
  activeSession: Session | undefined
  /** The session after the one on offer today (or the next due one on rest days). */
  nextTemplate: SessionTemplateId
  nextDate: string
}

/**
 * Everything the Today screen needs. Computed inside the live query (so `new Date()` is not read
 * during render) and recomputed whenever sessions or settings change.
 */
export function useScheduleOverview(): ScheduleOverview | undefined {
  return useLiveQuery(async () => {
    const [settings, history, activeSession] = await Promise.all([getSettings(), getDoneHistory(), getActiveSession()])
    const today = new Date()
    const mode = settings.scheduleMode
    const suggestion = getTodaySuggestion({ mode, today, history })
    const week = buildWeekPlan({ mode, today, history })

    const todayPending = suggestion.planned !== null && !suggestion.alreadyTrainedToday
    const nextTemplate = todayPending && suggestion.planned ? nextTemplateInRotation(suggestion.planned) : suggestion.rotationNext

    return {
      settings,
      today,
      suggestion,
      week,
      activeSession,
      nextTemplate,
      nextDate: toLocalDateString(nextTrainingDate(mode, today)),
    }
  }, [])
}
