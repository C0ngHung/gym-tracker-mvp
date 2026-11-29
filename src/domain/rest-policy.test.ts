import { describe, expect, it } from 'vitest'
import { getSessionTemplate } from '@/data/templates'
import type { SessionTemplateId } from '@/types/exercise.types'
import { restAfterSet } from './rest-policy'

function slotOf(templateId: SessionTemplateId, slotId: string) {
  const template = getSessionTemplate(templateId)
  const slot = template.slots.find((candidate) => candidate.slot === slotId)
  if (!slot) throw new Error(`no slot ${slotId}`)
  return { slot, isLast: template.slots[template.slots.length - 1] === slot }
}

function rest(templateId: SessionTemplateId, slotId: string, setIndex: number, otherSideDone = false) {
  const { slot, isLast } = slotOf(templateId, slotId)
  return restAfterSet({ slot, restSec: slot.restSec, setIndex, otherSideDone, isLastSlotOfSession: isLast })
}

describe('restAfterSet — normal slots', () => {
  it('uses the lower bound of the rest range', () => {
    expect(rest('upper-a', '1', 0)).toEqual({ durationSec: 150 }) // 2.5–3p
    expect(rest('upper-a', '5', 1)).toEqual({ durationSec: 60 }) // 60–75s
    expect(rest('lower-a', '1', 3)).toEqual({ durationSec: 180 }) // between slots still rests
  })

  it('never starts a timer after the final set of the session', () => {
    expect(rest('lower-a', '6', 2)).toBeNull() // hanging leg raise, last slot
    expect(rest('lower-b', '6', 2)).toBeNull() // cable crunch, last slot
    expect(rest('lower-a', '6', 1)).toEqual({ durationSec: 60 }) // earlier sets of the last slot still rest
  })
})

describe('restAfterSet — unilateral (perSide) slots', () => {
  it.each([
    ['lower-a', '3', 90, 'Bulgarian Split Squat'],
    ['upper-b', '4', 75, 'Single-Arm DB Row'],
    ['lower-b', '3', 60, 'Single-Leg Leg Extension'],
  ] as const)('%s slot %s (%s): no timer after the first side, timer after both', (templateId, slotId, expected, _lift) => {
    expect(rest(templateId, slotId, 0, false)).toBeNull()
    expect(rest(templateId, slotId, 0, true)).toEqual({ durationSec: expected })
  })
})

describe('restAfterSet — superset 7A/7B', () => {
  it.each(['upper-a', 'upper-b'] as const)('%s: 45s after 7A, 75s after 7B, nothing after 7B set 3', (templateId) => {
    for (const setIndex of [0, 1, 2]) expect(rest(templateId, '7A', setIndex)).toEqual({ durationSec: 45 })
    expect(rest(templateId, '7B', 0)).toEqual({ durationSec: 75 })
    expect(rest(templateId, '7B', 1)).toEqual({ durationSec: 75 })
    expect(rest(templateId, '7B', 2)).toBeNull()
  })
})
