import { describe, expect, it } from 'vitest'
import { cardioOptions, cooldownStretches } from './cardio'
import { exercises, getExercise, getVideoLink } from './catalog'
import rawVideoLinks from './video-links.json'
import { sessionTemplates } from './templates'
import { videoLinksSchema } from './video-links.schema'
import { lowerWarmup, upperWarmup } from './warmups'
import { unilateralExerciseIds } from './weak-side'

const allSlots = sessionTemplates.flatMap((template) => template.slots)

function referencedExerciseIds(): Set<string> {
  const ids = new Set<string>()
  for (const slot of allSlots) slot.options.forEach((option) => ids.add(option.exerciseId))
  for (const item of [...upperWarmup, ...lowerWarmup]) {
    if (item.kind === 'exercise') item.exerciseIds.forEach((id) => ids.add(id))
  }
  cardioOptions.forEach((option) => ids.add(option.exerciseId))
  cooldownStretches.forEach((stretch) => stretch.exerciseIds.forEach((id) => ids.add(id)))
  return ids
}

describe('exercise catalog', () => {
  it('has unique ids', () => {
    const ids = exercises.map((exercise) => exercise.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('resolves every referenced exercise id', () => {
    for (const id of referencedExerciseIds()) expect(() => getExercise(id)).not.toThrow()
  })

  it('has no orphan exercises (everything is used by Block 1, 2 or 3)', () => {
    const referenced = referencedExerciseIds()
    const orphans = exercises.filter((exercise) => !referenced.has(exercise.id)).map((exercise) => exercise.id)
    expect(orphans).toEqual([])
  })
})

describe('session templates', () => {
  it.each([
    ['upper-a', 26],
    ['lower-a', 20],
    ['upper-b', 27],
    ['lower-b', 21],
  ] as const)('%s totals %i working sets', (id, expected) => {
    const template = sessionTemplates.find((candidate) => candidate.id === id)
    expect(template?.totalWorkingSets).toBe(expected)
    expect(template?.slots.reduce((sum, slot) => sum + slot.sets, 0)).toBe(expected)
  })

  it('follows the program order Upper A, Lower A, Upper B, Lower B', () => {
    expect(sessionTemplates.map((template) => template.id)).toEqual(['upper-a', 'lower-a', 'upper-b', 'lower-b'])
  })

  it('offers both options of every "hoặc" slot', () => {
    const optionIds = (templateId: string, slot: string) =>
      sessionTemplates
        .find((template) => template.id === templateId)
        ?.slots.find((candidate) => candidate.slot === slot)
        ?.options.map((option) => option.exerciseId)

    expect(optionIds('upper-a', '3')).toEqual(['pec-deck-fly', 'seated-cable-fly'])
    expect(optionIds('lower-a', '1')).toEqual(['barbell-back-squat', 'hack-squat'])
    expect(optionIds('upper-b', '1')).toEqual(['flat-machine-chest-press', 'smith-press-15'])
    expect(optionIds('upper-b', '3')).toEqual(['low-to-high-cable-fly', 'weighted-dips'])
  })

  it('keeps Dips at 3 x 8–12 with a warning and recommends the cable fly', () => {
    const slot = sessionTemplates.find((template) => template.id === 'upper-b')?.slots.find((s) => s.slot === '3')
    const dips = slot?.options.find((option) => option.exerciseId === 'weighted-dips')
    expect(dips?.repRange).toEqual({ min: 8, max: 12 })
    expect(slot?.repRange).toEqual({ min: 12, max: 15 })
    expect(getExercise('weighted-dips').warning).toBeTruthy()
    expect(slot?.options.find((option) => option.recommended)?.exerciseId).toBe('low-to-high-cable-fly')
  })

  it('pairs 7A/7B supersets in Upper A and Upper B with 45s then 75s rest', () => {
    for (const id of ['upper-a', 'upper-b'] as const) {
      const slots = sessionTemplates.find((template) => template.id === id)?.slots ?? []
      const a = slots.find((slot) => slot.slot === '7A')
      const b = slots.find((slot) => slot.slot === '7B')
      expect(a?.supersetPair).toBe('7')
      expect(b?.supersetPair).toBe('7')
      expect(a?.restSec).toEqual({ min: 45, max: 45 })
      expect(b?.restSec).toEqual({ min: 75, max: 75 })
      expect(a?.sets).toBe(b?.sets)
    }
    const lowerSlots = sessionTemplates.filter((t) => t.id.startsWith('lower')).flatMap((t) => t.slots)
    expect(lowerSlots.some((slot) => slot.supersetPair)).toBe(false)
  })

  it('marks exactly the unilateral lifts as perSide', () => {
    const perSideIds = allSlots.filter((slot) => slot.perSide).flatMap((slot) => slot.options.map((o) => o.exerciseId))
    expect(perSideIds.sort()).toEqual([...unilateralExerciseIds].sort())
    for (const id of perSideIds) expect(getExercise(id).unilateral).toBeDefined()
  })

  it('has valid ranges everywhere', () => {
    for (const slot of allSlots) {
      for (const range of [slot.repRange, slot.restSec, slot.rir]) expect(range.min).toBeLessThanOrEqual(range.max)
      expect(slot.sets).toBeGreaterThan(0)
    }
  })

  it('places Block 3 cardio on Upper A/B (recommended) and Lower B (optional)', () => {
    const placement = Object.fromEntries(sessionTemplates.map((template) => [template.id, template.cardio]))
    expect(placement).toEqual({ 'upper-a': 'recommended', 'lower-a': 'none', 'upper-b': 'recommended', 'lower-b': 'optional' })
  })
})

describe('video links', () => {
  it('validates against the schema', () => {
    expect(() => videoLinksSchema.parse(rawVideoLinks)).not.toThrow()
  })

  it('covers every exercise and nothing stale', () => {
    expect(Object.keys(rawVideoLinks).sort()).toEqual(exercises.map((exercise) => exercise.id).sort())
    for (const exercise of exercises) expect(getVideoLink(exercise.id)).toBeDefined()
  })

  it('only uses canonical YouTube URLs, with oEmbed metadata on every direct link', () => {
    for (const exercise of exercises) {
      const link = getVideoLink(exercise.id)
      if (link.linkType === 'direct') {
        expect(link.url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/)
        expect(link.oembedTitle.length).toBeGreaterThan(0)
        expect(link.oembedAuthor.length).toBeGreaterThan(0)
      } else {
        expect(link.url).toBe(`https://www.youtube.com/results?search_query=${encodeURIComponent(link.query)}`)
      }
    }
  })
})
