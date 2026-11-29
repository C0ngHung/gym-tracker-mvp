import { describe, expect, it } from 'vitest'
import { getSessionTemplate } from '@/data/templates'
import type { SetLog } from '@/types/log.schema'
import { buildSetSequence, findLog, groupSlots, previousSummary, resolveSlot } from './slotView'

const upperB = getSessionTemplate('upper-b')
const lowerA = getSessionTemplate('lower-a')
const slotOf = (template: typeof upperB, id: string) => {
  const slot = template.slots.find((candidate) => candidate.slot === id)
  if (!slot) throw new Error(id)
  return slot
}

describe('resolveSlot', () => {
  it('uses the remembered variant', () => {
    const view = resolveSlot(slotOf(lowerA, '1'), { '1': 'hack-squat' })
    expect(view.exercise.id).toBe('hack-squat')
  })

  it('defaults to the recommended option, otherwise the first', () => {
    expect(resolveSlot(slotOf(upperB, '3'), {}).exercise.id).toBe('low-to-high-cable-fly')
    expect(resolveSlot(slotOf(lowerA, '1'), {}).exercise.id).toBe('barbell-back-squat')
  })

  it('ignores a stale choice that is not one of the options', () => {
    expect(resolveSlot(slotOf(lowerA, '1'), { '1': 'leg-press' }).exercise.id).toBe('barbell-back-squat')
  })

  it('applies option overrides (Dips 3 x 8–12) over the slot defaults', () => {
    const dips = resolveSlot(slotOf(upperB, '3'), { '3': 'weighted-dips' })
    expect(dips.repRange).toEqual({ min: 8, max: 12 })
    expect(dips.restSec).toEqual({ min: 90, max: 120 })
    expect(dips.exercise.warning).toBeTruthy()
    expect(resolveSlot(slotOf(upperB, '3'), {}).repRange).toEqual({ min: 12, max: 15 })
  })
})

describe('buildSetSequence', () => {
  it('lists plain sets in order', () => {
    expect(buildSetSequence(3, false, 'right')).toEqual([{ setIndex: 0 }, { setIndex: 1 }, { setIndex: 2 }])
  })

  it('does the weak side first for each set of a unilateral lift', () => {
    expect(buildSetSequence(2, true, 'right')).toEqual([
      { setIndex: 0, side: 'right' },
      { setIndex: 0, side: 'left' },
      { setIndex: 1, side: 'right' },
      { setIndex: 1, side: 'left' },
    ])
    expect(buildSetSequence(1, true, 'left')).toEqual([
      { setIndex: 0, side: 'left' },
      { setIndex: 0, side: 'right' },
    ])
  })
})

describe('groupSlots', () => {
  it('pairs 7A/7B into one superset group at the end of Upper sessions', () => {
    const groups = groupSlots(upperB.slots)
    expect(groups).toHaveLength(7)
    const last = groups[groups.length - 1]
    expect(last?.kind).toBe('superset')
    if (last?.kind === 'superset') expect([last.a.slot, last.b.slot]).toEqual(['7A', '7B'])
  })

  it('leaves lower sessions as single slots', () => {
    expect(groupSlots(lowerA.slots).every((group) => group.kind === 'single')).toBe(true)
  })
})

describe('findLog / previousSummary', () => {
  const logs: SetLog[] = [
    { id: '1', sessionId: 's', exerciseId: 'x', setIndex: 0, side: 'left', kg: 10, reps: 9, rir: 1, completedAt: '2026-11-30T10:00:00.000Z' },
    { id: '2', sessionId: 's', exerciseId: 'x', setIndex: 0, side: 'right', kg: 10, reps: 10, rir: 1, completedAt: '2026-11-30T10:01:00.000Z' },
  ]

  it('distinguishes sides', () => {
    expect(findLog(logs, 'x', 0, 'left')?.id).toBe('1')
    expect(findLog(logs, 'x', 0, 'right')?.id).toBe('2')
    expect(findLog(logs, 'x', 0)).toBeUndefined()
    expect(findLog(logs, 'y', 0, 'left')).toBeUndefined()
  })

  it('summarises last session compactly', () => {
    expect(previousSummary(logs)).toBe('T 10×9 · P 10×10')
    expect(previousSummary([{ setIndex: 1, kg: 25, reps: 8 }, { setIndex: 0, kg: 27.5, reps: 10 }])).toBe('27.5×10 · 25×8')
  })
})
