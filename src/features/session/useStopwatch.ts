import { useCallback, useEffect, useState } from 'react'

type StopwatchState = { running: boolean; startedAt: number | null; accumulatedMs: number }

const IDLE: StopwatchState = { running: false, startedAt: null, accumulatedMs: 0 }

/** Count-up timer based on timestamps, so it stays correct across screen locks and tab switches. */
export function useStopwatch() {
  const [state, setState] = useState<StopwatchState>(IDLE)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!state.running) return
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 500)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [state.running])

  const start = useCallback(() => {
    const startedAt = Date.now()
    setNow(startedAt)
    setState((current) => ({ ...current, running: true, startedAt }))
  }, [])

  const pause = useCallback(() => {
    setState((current) =>
      current.running && current.startedAt !== null
        ? { running: false, startedAt: null, accumulatedMs: current.accumulatedMs + (Date.now() - current.startedAt) }
        : current,
    )
  }, [])

  const reset = useCallback(() => setState(IDLE), [])

  const elapsedMs = state.accumulatedMs + (state.running && state.startedAt !== null ? now - state.startedAt : 0)
  return { elapsedSec: Math.max(0, Math.floor(elapsedMs / 1000)), running: state.running, start, pause, reset }
}
