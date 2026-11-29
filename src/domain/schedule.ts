import { templateOrder } from '@/data/templates'
import { addDays, isoWeekday, startOfIsoWeek, toLocalDateString, type IsoWeekday } from '@/lib/date'
import type { SessionTemplateId } from '@/types/exercise.types'
import type { ScheduleMode } from '@/types/log.schema'

export type DayPlan = { kind: 'session'; templateId: SessionTemplateId } | { kind: 'rest'; walk: boolean }

/** Lịch chuẩn: Mon UA – Tue LA – Wed rest – Thu UB – Fri LB – Sat/Sun rest or light walk. */
const STANDARD_PLAN: Record<IsoWeekday, DayPlan> = {
  1: { kind: 'session', templateId: 'upper-a' },
  2: { kind: 'session', templateId: 'lower-a' },
  3: { kind: 'rest', walk: false },
  4: { kind: 'session', templateId: 'upper-b' },
  5: { kind: 'session', templateId: 'lower-b' },
  6: { kind: 'rest', walk: true },
  7: { kind: 'rest', walk: true },
}

/** Lịch linh hoạt: Mon – Wed – Fri – Sun, sessions follow the 4-session rotation. */
const FLEXIBLE_TRAINING_DAYS: ReadonlySet<IsoWeekday> = new Set<IsoWeekday>([1, 3, 5, 7])

export const MAX_CONSECUTIVE_TRAINING_DAYS = 2

export type HistoryEntry = {
  /** Local date the session was done, YYYY-MM-DD. */
  date: string
  templateId: SessionTemplateId
  startedAt: string
}

export function isTrainingDay(mode: ScheduleMode, weekday: IsoWeekday): boolean {
  return mode === 'standard' ? STANDARD_PLAN[weekday].kind === 'session' : FLEXIBLE_TRAINING_DAYS.has(weekday)
}

/** Next session in Upper A -> Lower A -> Upper B -> Lower B order (Upper A when there is no history). */
export function nextTemplateInRotation(last: SessionTemplateId | undefined): SessionTemplateId {
  if (!last) return templateOrder[0] as SessionTemplateId
  const index = templateOrder.indexOf(last)
  return templateOrder[(index + 1) % templateOrder.length] as SessionTemplateId
}

export function lastCompletedTemplate(history: readonly HistoryEntry[]): SessionTemplateId | undefined {
  let latest: HistoryEntry | undefined
  for (const entry of history) {
    if (!latest || entry.startedAt > latest.startedAt) latest = entry
  }
  return latest?.templateId
}

/** The session the plan assigns to a weekday (standard: fixed by weekday; flexible: next in rotation). */
export function plannedSessionForDay(
  mode: ScheduleMode,
  weekday: IsoWeekday,
  rotationNext: SessionTemplateId,
): SessionTemplateId | null {
  if (mode === 'standard') {
    const plan = STANDARD_PLAN[weekday]
    return plan.kind === 'session' ? plan.templateId : null
  }
  return FLEXIBLE_TRAINING_DAYS.has(weekday) ? rotationNext : null
}

/** True if training on `date` would be a 3rd training day in a row (rule: never more than 2 without rest). */
export function wouldExceedConsecutiveDays(
  trainedDates: readonly string[],
  date: string,
  maxConsecutive: number = MAX_CONSECUTIVE_TRAINING_DAYS,
): boolean {
  const trained = new Set(trainedDates)
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const target = new Date(year, month - 1, day)
  let streak = 0
  while (trained.has(toLocalDateString(addDays(target, -(streak + 1))))) streak++
  return streak >= maxConsecutive
}

export type TodaySuggestion = {
  rotationNext: SessionTemplateId
  /** What the schedule assigns to today, or null on a rest day. */
  planned: SessionTemplateId | null
  isTrainingDay: boolean
  walkDay: boolean
  /** Standard mode only: today's fixed session differs from the next one in rotation (a session was missed). */
  mismatch: boolean
  exceedsConsecutive: boolean
  alreadyTrainedToday: boolean
}

export function getTodaySuggestion(input: {
  mode: ScheduleMode
  today: Date
  history: readonly HistoryEntry[]
}): TodaySuggestion {
  const { mode, today, history } = input
  const weekday = isoWeekday(today)
  const todayKey = toLocalDateString(today)
  const rotationNext = nextTemplateInRotation(lastCompletedTemplate(history))
  const planned = plannedSessionForDay(mode, weekday, rotationNext)
  const trainedDates = history.map((entry) => entry.date)

  return {
    rotationNext,
    planned,
    isTrainingDay: isTrainingDay(mode, weekday),
    walkDay: mode === 'standard' && STANDARD_PLAN[weekday].kind === 'rest' && STANDARD_PLAN[weekday].walk,
    mismatch: mode === 'standard' && planned !== null && planned !== rotationNext,
    exceedsConsecutive: wouldExceedConsecutiveDays(trainedDates, todayKey),
    alreadyTrainedToday: trainedDates.includes(todayKey),
  }
}

/** First date after `today` that is a training day in this mode. */
export function nextTrainingDate(mode: ScheduleMode, today: Date): Date {
  for (let offset = 1; offset <= 7; offset++) {
    const candidate = addDays(today, offset)
    if (isTrainingDay(mode, isoWeekday(candidate))) return candidate
  }
  return addDays(today, 1)
}

export type WeekDayView = {
  date: string
  weekday: IsoWeekday
  isToday: boolean
  /** done: a session was logged · planned: still ahead · missed: a training day with no session · rest */
  kind: 'done' | 'planned' | 'missed' | 'rest'
  templateId?: SessionTemplateId
  walk: boolean
}

/** Mon–Sun strip for the current week. Flexible mode assigns remaining training days in rotation order. */
export function buildWeekPlan(input: {
  mode: ScheduleMode
  today: Date
  history: readonly HistoryEntry[]
}): WeekDayView[] {
  const { mode, today, history } = input
  const todayKey = toLocalDateString(today)
  const weekStart = startOfIsoWeek(today)
  let rotationPointer = nextTemplateInRotation(lastCompletedTemplate(history))

  return Array.from({ length: 7 }, (_, index): WeekDayView => {
    const day = addDays(weekStart, index)
    const date = toLocalDateString(day)
    const weekday = (index + 1) as IsoWeekday
    const isToday = date === todayKey
    const walk = mode === 'standard' && STANDARD_PLAN[weekday].kind === 'rest' && STANDARD_PLAN[weekday].walk

    const done = history.find((entry) => entry.date === date)
    if (done) return { date, weekday, isToday, kind: 'done', templateId: done.templateId, walk }

    if (!isTrainingDay(mode, weekday)) return { date, weekday, isToday, kind: 'rest', walk }
    if (date < todayKey) return { date, weekday, isToday, kind: 'missed', walk }

    let templateId: SessionTemplateId
    if (mode === 'standard') {
      const plan = STANDARD_PLAN[weekday]
      templateId = plan.kind === 'session' ? plan.templateId : rotationPointer
    } else {
      templateId = rotationPointer
      rotationPointer = nextTemplateInRotation(rotationPointer)
    }
    return { date, weekday, isToday, kind: 'planned', templateId, walk }
  })
}
