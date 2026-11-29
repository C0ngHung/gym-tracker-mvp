import { describe, expect, it } from 'vitest'
import { nextSupersetStep, supersetRestAfter, supersetTimeline } from './superset'

describe('supersetTimeline', () => {
  it('alternates 7A -> 45s -> 7B -> 75s, and ends after 7B set 3 with no final timer', () => {
    expect(supersetTimeline(3, 45, 75)).toEqual([
      { slot: '7A', setIndex: 0, restAfterSec: 45 },
      { slot: '7B', setIndex: 0, restAfterSec: 75 },
      { slot: '7A', setIndex: 1, restAfterSec: 45 },
      { slot: '7B', setIndex: 1, restAfterSec: 75 },
      { slot: '7A', setIndex: 2, restAfterSec: 45 },
      { slot: '7B', setIndex: 2, restAfterSec: null },
    ])
  })
})

describe('supersetRestAfter', () => {
  it('never rests after the final 7B set', () => {
    expect(supersetRestAfter('7B', 2, 3, 45, 75)).toBeNull()
    expect(supersetRestAfter('7B', 1, 3, 45, 75)).toBe(75)
  })

  it('still rests after the final 7A set (7B is still to come)', () => {
    expect(supersetRestAfter('7A', 2, 3, 45, 75)).toBe(45)
  })
})

describe('nextSupersetStep', () => {
  it('walks the cycle in order', () => {
    const steps: string[] = []
    let aDone = 0
    let bDone = 0
    for (let guard = 0; guard < 10; guard++) {
      const step = nextSupersetStep({ aDone, bDone, sets: 3 })
      if (step.kind === 'done') {
        steps.push('done')
        break
      }
      steps.push(`${step.slot}#${step.setIndex + 1}`)
      if (step.slot === '7A') aDone++
      else bDone++
    }
    expect(steps).toEqual(['7A#1', '7B#1', '7A#2', '7B#2', '7A#3', '7B#3', 'done'])
  })

  it('catches up whichever exercise is behind when logged out of order', () => {
    expect(nextSupersetStep({ aDone: 0, bDone: 1, sets: 3 })).toEqual({ kind: 'set', slot: '7A', setIndex: 0 })
    expect(nextSupersetStep({ aDone: 3, bDone: 1, sets: 3 })).toEqual({ kind: 'set', slot: '7B', setIndex: 1 })
    expect(nextSupersetStep({ aDone: 2, bDone: 3, sets: 3 })).toEqual({ kind: 'set', slot: '7A', setIndex: 2 })
  })
})
