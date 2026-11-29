import { describe, expect, it } from 'vitest'
import { adjustEndsAt, shouldFireCue, viewRestTimer } from './rest-timer'

const T0 = 1_000_000

describe('viewRestTimer', () => {
  it('counts down, rounding partial seconds up', () => {
    expect(viewRestTimer(T0 + 90_000, T0)).toEqual({ status: 'running', remainingSec: 90 })
    expect(viewRestTimer(T0 + 89_001, T0)).toEqual({ status: 'running', remainingSec: 90 })
    expect(viewRestTimer(T0 + 1, T0)).toEqual({ status: 'running', remainingSec: 1 })
  })

  it('reports expired with how long ago, never negative remaining', () => {
    expect(viewRestTimer(T0, T0)).toEqual({ status: 'expired', overdueSec: 0 })
    expect(viewRestTimer(T0, T0 + 42_900)).toEqual({ status: 'expired', overdueSec: 42 })
  })

  it('handles returning long after expiry (Date.now() > endsAt)', () => {
    const view = viewRestTimer(T0, T0 + 10 * 60_000)
    expect(view).toEqual({ status: 'expired', overdueSec: 600 })
  })
})

describe('adjustEndsAt', () => {
  it('shifts a running timer by ±15s', () => {
    expect(adjustEndsAt(T0 + 60_000, T0, 15)).toBe(T0 + 75_000)
    expect(adjustEndsAt(T0 + 60_000, T0, -15)).toBe(T0 + 45_000)
  })

  it('never moves the end into the past', () => {
    expect(adjustEndsAt(T0 + 10_000, T0, -15)).toBe(T0)
  })

  it('restarts from now when +15s is pressed after expiry', () => {
    expect(adjustEndsAt(T0, T0 + 30_000, 15)).toBe(T0 + 45_000)
  })

  it('keeps an expired timer expired on −15s', () => {
    expect(adjustEndsAt(T0, T0 + 30_000, -15)).toBe(T0)
  })
})

describe('shouldFireCue', () => {
  it('fires when expiry is noticed promptly', () => {
    expect(shouldFireCue(T0, T0)).toBe(true)
    expect(shouldFireCue(T0, T0 + 1_000)).toBe(true)
  })

  it('stays silent before expiry and after a long background gap', () => {
    expect(shouldFireCue(T0, T0 - 1)).toBe(false)
    expect(shouldFireCue(T0, T0 + 60_000)).toBe(false)
  })
})
