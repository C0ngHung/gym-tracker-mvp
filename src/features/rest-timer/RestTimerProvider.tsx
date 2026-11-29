import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { adjustEndsAt, shouldFireCue, viewRestTimer } from '@/domain/rest-timer'
import { playRestEndCue } from './cues'
import { RestTimerContext, type RestTimerApi, type RestTimerState } from './restTimerContext'

const STORAGE_KEY = 'gym-tracker:rest-timer'
const TICK_MS = 250
const FLASH_MS = 700
/** A stored timer that ended longer ago than this is stale (new app session) and is dropped. */
const STALE_AFTER_MS = 10 * 60 * 1000

function loadStoredTimer(): RestTimerState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<RestTimerState>
    if (
      typeof parsed.endsAt !== 'number' ||
      typeof parsed.durationSec !== 'number' ||
      typeof parsed.label !== 'string' ||
      parsed.endsAt < Date.now() - STALE_AFTER_MS
    ) {
      return null
    }
    return { endsAt: parsed.endsAt, durationSec: parsed.durationSec, label: parsed.label }
  } catch {
    return null
  }
}

function storeTimer(timer: RestTimerState | null): void {
  try {
    if (timer) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(timer))
    else sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage unavailable: the timer simply will not survive a reload.
  }
}

export function RestTimerProvider({ children }: { children: ReactNode }) {
  const [timer, setTimer] = useState<RestTimerState | null>(loadStoredTimer)
  const [now, setNow] = useState(() => Date.now())
  /** The `endsAt` we have already handled the expiry of (cue played or deliberately skipped). */
  const handledEndsAt = useRef<number | null>(null)

  // Mirror to sessionStorage so a reload mid-rest restores the countdown.
  useEffect(() => {
    storeTimer(timer)
  }, [timer])

  // Tick while a timer exists; recompute immediately when the page becomes visible again
  // (setInterval is throttled or frozen in the background, especially on iOS Safari).
  useEffect(() => {
    if (!timer) return
    const tick = () => setNow(Date.now())
    tick()
    const interval = window.setInterval(tick, TICK_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', tick)
    }
  }, [timer])

  // Expiry: play the audio/vibration cue once, and only if we noticed it promptly. Coming back
  // long after the end shows "quá Xs" quietly instead of replaying a stale beep.
  useEffect(() => {
    if (!timer || now < timer.endsAt || handledEndsAt.current === timer.endsAt) return
    handledEndsAt.current = timer.endsAt
    if (shouldFireCue(timer.endsAt, now)) playRestEndCue()
  }, [timer, now])

  // The visual flash is derived, not stored: the first moments after a promptly-noticed expiry.
  const flash = timer !== null && shouldFireCue(timer.endsAt, now) && now - timer.endsAt < FLASH_MS

  const start = useCallback((durationSec: number, label: string) => {
    setTimer({ endsAt: Date.now() + durationSec * 1000, durationSec, label })
  }, [])

  const adjust = useCallback((deltaSec: number) => {
    setTimer((current) => (current ? { ...current, endsAt: adjustEndsAt(current.endsAt, Date.now(), deltaSec) } : current))
  }, [])

  const skip = useCallback(() => setTimer(null), [])

  const value = useMemo<RestTimerApi>(
    () => ({ timer, view: timer ? viewRestTimer(timer.endsAt, now) : null, flash, start, adjust, skip }),
    [timer, now, flash, start, adjust, skip],
  )

  return <RestTimerContext.Provider value={value}>{children}</RestTimerContext.Provider>
}
