/** Rounds away float noise from repeated +/- 2.5 steps (e.g. 7.500000000000001). */
export function roundTo(value: number, places = 2): number {
  const factor = 10 ** places
  return Math.round(value * factor) / factor
}

/** Parses user input; accepts both "2.5" and "2,5" (Vietnamese decimal keyboards). */
export function parseDecimal(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (normalized === '' || !/^\d*\.?\d*$/.test(normalized) || normalized === '.') return null
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

/** Display without trailing zeros: 60 -> "60", 62.5 -> "62.5". */
export function formatDecimal(value: number): string {
  return String(roundTo(value))
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
