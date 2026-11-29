/** Rest-timer math. State is a wall-clock `endsAt`, so screen locks and tab switches cannot desync it. */

export type RestTimerView = { status: 'running'; remainingSec: number } | { status: 'expired'; overdueSec: number }

/** A cue is only worth playing if we notice the expiry promptly; later than this we were backgrounded. */
export const CUE_GRACE_MS = 1500

export const REST_ADJUST_SEC = 15

export function viewRestTimer(endsAt: number, now: number): RestTimerView {
  if (now >= endsAt) return { status: 'expired', overdueSec: Math.floor((now - endsAt) / 1000) }
  return { status: 'running', remainingSec: Math.ceil((endsAt - now) / 1000) }
}

/**
 * Applies ±seconds. While running, shifts the end (never before now). Once expired, +seconds
 * restarts from now and −seconds leaves it expired.
 */
export function adjustEndsAt(endsAt: number, now: number, deltaSec: number): number {
  if (now >= endsAt) return deltaSec > 0 ? now + deltaSec * 1000 : endsAt
  return Math.max(now, endsAt + deltaSec * 1000)
}

/**
 * Whether to play the end-of-rest cue now. False when the page was hidden through the expiry
 * (e.g. returning from YouTube on iOS Safari): show "quá Xs" quietly instead of a stale beep.
 */
export function shouldFireCue(endsAt: number, now: number): boolean {
  return now >= endsAt && now - endsAt <= CUE_GRACE_MS
}
