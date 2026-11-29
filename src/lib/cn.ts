type ClassValue = string | false | null | undefined

/** Joins truthy class names; keeps conditional styling out of JSX strings. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ')
}
