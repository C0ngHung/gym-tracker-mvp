/** Local calendar date as YYYY-MM-DD (not UTC: a 23:30 workout belongs to that evening's date). */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Whole days elapsed from `from` to `to` (negative if `to` is earlier). */
export function wholeDaysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MS_PER_DAY)
}
