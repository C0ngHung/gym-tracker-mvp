import { describe, expect, it } from 'vitest'
import { draftToCheckInInput, EMPTY_DRAFT, type CheckInDraft } from './checkIn.form'

const filled: CheckInDraft = {
  ...EMPTY_DRAFT,
  periodWeeks: 3,
  incline: { rating: 4, frontDeltPinch: false, note: '  ngực căng tốt  ' },
  cable: { rating: 3, frontDeltPinch: true, note: '' },
  lowerA: 'none',
  lowerB: 'lasting',
  imbalance: { 'bulgarian-split-squat': ' chân trái yếu hơn ', 'single-arm-dumbbell-row': '   ' },
  notes: '  ổn  ',
}

describe('draftToCheckInInput', () => {
  it('requires a chest-feel rating for BOTH lifts', () => {
    const missing = draftToCheckInInput({ ...filled, cable: { ...filled.cable, rating: null } })
    expect(missing.ok).toBe(false)
    expect(draftToCheckInInput(EMPTY_DRAFT).ok).toBe(false)
  })

  it('builds a valid check-in, trimming text and dropping empty notes', () => {
    const result = draftToCheckInInput(filled)
    expect(result).toEqual({
      ok: true,
      value: {
        periodWeeks: 3,
        inclineDbChestFeel: { rating: 4, frontDeltPinch: false, note: 'ngực căng tốt' },
        cableFlyChestFeel: { rating: 3, frontDeltPinch: true },
        lowerBackNextDay: { lowerA: 'none', lowerB: 'lasting' },
        imbalanceNotes: { 'bulgarian-split-squat': 'chân trái yếu hơn' },
        notes: 'ổn',
      },
    })
  })

  it('omits the free-text notes entirely when blank', () => {
    const result = draftToCheckInInput({ ...filled, notes: '   ' })
    expect(result.ok && 'notes' in result.value).toBe(false)
  })

  it('rejects an out-of-range rating via the schema', () => {
    const result = draftToCheckInInput({ ...filled, incline: { ...filled.incline, rating: 9 } })
    expect(result.ok).toBe(false)
  })
})
