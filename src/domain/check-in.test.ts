import { describe, expect, it } from 'vitest'
import { isCheckInDue } from './check-in'

const now = new Date(2026, 11, 14, 9, 0) // 14 Dec 2026

describe('isCheckInDue', () => {
  it('is quiet before any training', () => {
    expect(isCheckInDue({ lastCheckInDate: undefined, firstSessionDate: undefined, now })).toBe(false)
  })

  it('counts from the first session when there is no check-in yet', () => {
    expect(isCheckInDue({ lastCheckInDate: undefined, firstSessionDate: '2026-12-01', now })).toBe(false) // 13 days
    expect(isCheckInDue({ lastCheckInDate: undefined, firstSessionDate: '2026-11-30', now })).toBe(true) // 14 days
  })

  it('counts from the latest check-in once there is one', () => {
    expect(isCheckInDue({ lastCheckInDate: '2026-12-05', firstSessionDate: '2026-09-01', now })).toBe(false)
    expect(isCheckInDue({ lastCheckInDate: '2026-11-30', firstSessionDate: '2026-09-01', now })).toBe(true)
  })
})
