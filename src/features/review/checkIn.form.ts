import { checkInSchema, type CheckIn, type LowerBackFatigue } from '@/types/log.schema'
import { z } from 'zod'

/** Validation for a check-in submission: everything except the generated id and date. */
export const checkInFormSchema = checkInSchema.omit({ id: true, date: true })
export type CheckInInput = z.infer<typeof checkInFormSchema>

export type FeelDraft = { rating: number | null; frontDeltPinch: boolean; note: string }

export type CheckInDraft = {
  periodWeeks: 2 | 3 | 4
  incline: FeelDraft
  cable: FeelDraft
  lowerA: LowerBackFatigue
  lowerB: LowerBackFatigue
  /** exercise id -> note */
  imbalance: Record<string, string>
  notes: string
}

export const EMPTY_FEEL: FeelDraft = { rating: null, frontDeltPinch: false, note: '' }

export const EMPTY_DRAFT: CheckInDraft = {
  periodWeeks: 2,
  incline: EMPTY_FEEL,
  cable: EMPTY_FEEL,
  lowerA: 'none',
  lowerB: 'none',
  imbalance: {},
  notes: '',
}

export type DraftResult = { ok: true; value: CheckInInput } | { ok: false; error: string }

function feelToInput(feel: FeelDraft): CheckIn['inclineDbChestFeel'] | null {
  if (feel.rating === null) return null
  const note = feel.note.trim()
  return { rating: feel.rating, frontDeltPinch: feel.frontDeltPinch, ...(note ? { note } : {}) }
}

/** Turns the form state into a validated check-in: ratings required, notes trimmed, empty notes dropped. */
export function draftToCheckInInput(draft: CheckInDraft): DraftResult {
  const incline = feelToInput(draft.incline)
  const cable = feelToInput(draft.cable)
  if (!incline || !cable) return { ok: false, error: 'Hãy chấm cảm nhận ngực cho cả hai bài (Incline DB và ép cáp).' }

  const imbalanceNotes = Object.fromEntries(
    Object.entries(draft.imbalance)
      .map(([exerciseId, note]) => [exerciseId, note.trim()] as const)
      .filter(([, note]) => note !== ''),
  )
  const notes = draft.notes.trim()

  const parsed = checkInFormSchema.safeParse({
    periodWeeks: draft.periodWeeks,
    inclineDbChestFeel: incline,
    cableFlyChestFeel: cable,
    lowerBackNextDay: { lowerA: draft.lowerA, lowerB: draft.lowerB },
    imbalanceNotes,
    ...(notes ? { notes } : {}),
  })
  return parsed.success ? { ok: true, value: parsed.data } : { ok: false, error: 'Dữ liệu check-in chưa hợp lệ.' }
}
