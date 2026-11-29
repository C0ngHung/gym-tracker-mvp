import { useCallback, useEffect, useRef } from 'react'

const INITIAL_DELAY_MS = 400
const REPEAT_INTERVAL_MS = 110

/**
 * Press-and-hold auto-repeat for +/- buttons. Fires once on press, then repeats
 * after a short delay while the pointer stays down.
 */
export function useHoldRepeat(onTick: () => void) {
  const onTickRef = useRef(onTick)
  const timeoutRef = useRef<number | undefined>(undefined)
  const intervalRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    onTickRef.current = onTick
  })

  const stop = useCallback(() => {
    window.clearTimeout(timeoutRef.current)
    window.clearInterval(intervalRef.current)
  }, [])

  const start = useCallback(() => {
    stop()
    onTickRef.current()
    timeoutRef.current = window.setTimeout(() => {
      intervalRef.current = window.setInterval(() => onTickRef.current(), REPEAT_INTERVAL_MS)
    }, INITIAL_DELAY_MS)
  }, [stop])

  useEffect(() => stop, [stop])

  return { onPointerDown: start, onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop }
}
