import type { IncrementSuggestion } from '@/domain/progression'
import { formatDecimal, roundTo } from '@/lib/number'

/** e.g. "+2.5 kg → 30 kg", "+1–2 kg/bên → 28.5–29.5 kg", "Tăng reps hoặc độ khó". */
export function progressionLabelVi(workingKg: number, increment: IncrementSuggestion): string {
  if (increment.kind === 'reps') return 'Tăng reps hoặc độ khó'

  const { minKg, maxKg, perHand } = increment
  const amount = minKg === maxKg ? formatDecimal(minKg) : `${formatDecimal(minKg)}–${formatDecimal(maxKg)}`
  const unit = perHand ? 'kg/bên' : 'kg'
  const lowTarget = roundTo(workingKg + minKg)
  const highTarget = roundTo(workingKg + maxKg)
  const target = lowTarget === highTarget ? formatDecimal(lowTarget) : `${formatDecimal(lowTarget)}–${formatDecimal(highTarget)}`
  return `+${amount} ${unit} → ${target} kg`
}
