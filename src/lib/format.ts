import type { Range, UnilateralKind } from '@/types/exercise.types'
import { formatDecimal } from './number'

/** `min === max` collapses to a single value: 10 -> "10", 8–10 -> "8–10". */
export function formatRange(range: Range, unit = ''): string {
  return range.min === range.max ? `${range.min}${unit}` : `${range.min}–${range.max}${unit}`
}

const SECONDS_PER_MINUTE = 60
/** Rest below 2 minutes reads naturally in seconds, from 2 minutes up in minutes. */
const MINUTES_THRESHOLD_SEC = 120

function restPart(seconds: number): { value: string; unit: 's' | 'p' } {
  return seconds < MINUTES_THRESHOLD_SEC
    ? { value: formatDecimal(seconds), unit: 's' }
    : { value: formatDecimal(seconds / SECONDS_PER_MINUTE), unit: 'p' }
}

/** Rest in the program's notation: 90 -> "90s", 150–180 -> "2.5–3p", 90–120 -> "90s–2p". */
export function formatRest(range: Range): string {
  const low = restPart(range.min)
  if (range.min === range.max) return `${low.value}${low.unit}`
  const high = restPart(range.max)
  return low.unit === high.unit ? `${low.value}–${high.value}${low.unit}` : `${low.value}${low.unit}–${high.value}${high.unit}`
}

const SIDE_UNIT_VI: Record<UnilateralKind, string> = { leg: 'chân', arm: 'tay' }

/** "4 x 8–10", or per side: "3 x 10/chân", "3 x 10–12/tay". */
export function formatSetsReps(sets: number, repRange: Range, unilateral?: UnilateralKind): string {
  const suffix = unilateral ? `/${SIDE_UNIT_VI[unilateral]}` : ''
  return `${sets} x ${formatRange(repRange)}${suffix}`
}

/** m:ss for a whole number of seconds. */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / SECONDS_PER_MINUTE)
  const seconds = String(safe % SECONDS_PER_MINUTE).padStart(2, '0')
  return `${minutes}:${seconds}`
}

export function formatKg(kg: number): string {
  return `${formatDecimal(kg)} kg`
}
