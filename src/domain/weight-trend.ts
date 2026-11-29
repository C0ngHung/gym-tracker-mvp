import { weightRules } from '@/data/nutrition'
import { addDays, parseLocalDate, startOfIsoWeek, toLocalDateString } from '@/lib/date'
import { roundTo } from '@/lib/number'

export type WeightEntry = { date: string; kg: number }

export type WeekSummary = {
  /** Monday of the ISO week, YYYY-MM-DD. */
  weekStart: string
  entries: number
  averageKg: number
  /** At least 3 morning weigh-ins: only then does the average count for recommendations. */
  enough: boolean
}

export type TrendVerdict =
  /** Not enough data to judge. Never produces a calorie recommendation. */
  | { kind: 'insufficient'; reason: 'no-qualified-week' | 'no-previous-week' }
  | { kind: 'too-fast'; rateKgPerWeek: number; adjustKcalPerDay: number }
  | { kind: 'flat'; gainKg: number; adjustKcalPerDay: { min: number; max: number } }
  | { kind: 'on-target' | 'slightly-fast' | 'slow' | 'losing'; rateKgPerWeek: number }

export type TrendEvaluation = {
  verdict: TrendVerdict
  /** The week the verdict is based on: the latest one with enough weigh-ins. */
  basis: WeekSummary | null
  previous: WeekSummary | null
  /** The current (possibly partial) week, for "cân thêm X lần" hints. */
  currentWeek: { weekStart: string; entries: number; needed: number }
}

const WEEK_DAYS = 7

export function weekStartOf(date: string): string {
  return toLocalDateString(startOfIsoWeek(parseLocalDate(date)))
}

function previousWeekStart(weekStart: string): string {
  return toLocalDateString(addDays(parseLocalDate(weekStart), -WEEK_DAYS))
}

/** Weekly (Mon–Sun) averages, oldest first. Weeks without any weigh-in are absent. */
export function summarizeWeeks(entries: readonly WeightEntry[]): WeekSummary[] {
  const byWeek = new Map<string, number[]>()
  for (const entry of entries) {
    const key = weekStartOf(entry.date)
    byWeek.set(key, [...(byWeek.get(key) ?? []), entry.kg])
  }
  return [...byWeek.entries()]
    .map(([weekStart, values]) => ({
      weekStart,
      entries: values.length,
      averageKg: roundTo(values.reduce((sum, kg) => sum + kg, 0) / values.length),
      enough: values.length >= weightRules.minWeighInsPerWeek,
    }))
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart))
}

/**
 * Judges the gaining rate (target 0.2–0.3 kg/week) from weekly averages and applies the program's rules:
 * flat after 2 weeks -> +150–200 kcal/day; above 0.5 kg/week -> -150 kcal/day.
 * Guardrail: a week with fewer than 3 weigh-ins can never drive a calorie adjustment.
 */
export function evaluateWeightTrend(entries: readonly WeightEntry[], today: Date): TrendEvaluation {
  const weeks = summarizeWeeks(entries)
  const byStart = new Map(weeks.map((week) => [week.weekStart, week]))
  const currentStart = toLocalDateString(startOfIsoWeek(today))
  const current = byStart.get(currentStart)
  const currentWeek = {
    weekStart: currentStart,
    entries: current?.entries ?? 0,
    needed: Math.max(0, weightRules.minWeighInsPerWeek - (current?.entries ?? 0)),
  }

  const basis = [...weeks].reverse().find((week) => week.enough) ?? null
  if (!basis) {
    return { verdict: { kind: 'insufficient', reason: 'no-qualified-week' }, basis: null, previous: null, currentWeek }
  }

  const previousCandidate = byStart.get(previousWeekStart(basis.weekStart))
  const previous = previousCandidate?.enough ? previousCandidate : null
  if (!previous) {
    return { verdict: { kind: 'insufficient', reason: 'no-previous-week' }, basis, previous: null, currentWeek }
  }

  const rate = roundTo(basis.averageKg - previous.averageKg)
  if (rate > weightRules.tooFastKgPerWeek) {
    return {
      verdict: { kind: 'too-fast', rateKgPerWeek: rate, adjustKcalPerDay: -weightRules.decreaseKcalPerDay },
      basis,
      previous,
      currentWeek,
    }
  }

  // Flat over 2 weeks needs three consecutive qualified weeks (start, middle, end).
  const middle = previous
  const start = byStart.get(previousWeekStart(middle.weekStart))
  if (start?.enough) {
    const gain = roundTo(basis.averageKg - start.averageKg)
    if (gain < 0.1) {
      return {
        verdict: { kind: 'flat', gainKg: gain, adjustKcalPerDay: weightRules.increaseKcalPerDay },
        basis,
        previous,
        currentWeek,
      }
    }
  }

  const { min, max } = weightRules.targetKgPerWeek
  let kind: 'on-target' | 'slightly-fast' | 'slow' | 'losing'
  if (rate < 0) kind = 'losing'
  else if (rate < min) kind = 'slow'
  else if (rate <= max) kind = 'on-target'
  else kind = 'slightly-fast'
  return { verdict: { kind, rateKgPerWeek: rate }, basis, previous, currentWeek }
}
