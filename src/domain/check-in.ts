import { parseLocalDate, wholeDaysBetween } from '@/lib/date'

/** Review every 2–4 weeks; prompt from the 14-day mark. */
export const CHECK_IN_DUE_AFTER_DAYS = 14

type CheckInDueInput = {
  /** Date of the latest check-in, YYYY-MM-DD. */
  lastCheckInDate: string | undefined
  /** Date of the earliest completed session, YYYY-MM-DD (the clock starts when training starts). */
  firstSessionDate: string | undefined
  now: Date
}

/** True when 14+ days have passed since the last check-in (or since training began, if none yet). */
export function isCheckInDue({ lastCheckInDate, firstSessionDate, now }: CheckInDueInput): boolean {
  const reference = lastCheckInDate ?? firstSessionDate
  if (!reference) return false
  return wholeDaysBetween(parseLocalDate(reference), now) >= CHECK_IN_DUE_AFTER_DAYS
}
