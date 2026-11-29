/** ISO weekday: Monday = 1 … Sunday = 7. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7

export const WEEKDAY_LABEL_VI: Record<IsoWeekday, string> = {
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
  7: 'Chủ nhật',
}

/** Local calendar date as YYYY-MM-DD (not UTC: a 23:30 workout belongs to that evening's date). */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Parses YYYY-MM-DD as local midnight. */
export function parseLocalDate(value: string): Date {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const dayMonthFormat = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric' })
const fullDateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

/** Locale-formatted day/month for display, e.g. "30/11" or "5/1". */
export function formatDayMonth(date: Date): string {
  return dayMonthFormat.format(date)
}

/** Locale-formatted full date from a YYYY-MM-DD string, e.g. "30/11/2026". */
export function formatFullDate(localDate: string): string {
  return fullDateFormat.format(parseLocalDate(localDate))
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function isoWeekday(date: Date): IsoWeekday {
  const day = date.getDay()
  return (day === 0 ? 7 : day) as IsoWeekday
}

/** Monday 00:00 (local) of the week containing `date`. */
export function startOfIsoWeek(date: Date): Date {
  return addDays(new Date(date.getFullYear(), date.getMonth(), date.getDate()), 1 - isoWeekday(date))
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Whole days elapsed from `from` to `to` (negative if `to` is earlier). */
export function wholeDaysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MS_PER_DAY)
}
