import { createContext, useContext } from 'react'
import type { RestTimerView } from '@/domain/rest-timer'

export type RestTimerState = { endsAt: number; durationSec: number; label: string }

export type RestTimerApi = {
  timer: RestTimerState | null
  /** Derived from `endsAt - Date.now()`; null when no timer is active. */
  view: RestTimerView | null
  /** True briefly when the rest has just ended while the app was in the foreground. */
  flash: boolean
  start: (durationSec: number, label: string) => void
  adjust: (deltaSec: number) => void
  skip: () => void
}

export const RestTimerContext = createContext<RestTimerApi | null>(null)

export function useRestTimer(): RestTimerApi {
  const api = useContext(RestTimerContext)
  if (!api) throw new Error('useRestTimer must be used inside <RestTimerProvider>')
  return api
}
