import { describe, expect, it } from 'vitest'
import { timeOfDayCues, warmupTargetMinutes } from './time-of-day'

describe('time of day', () => {
  it('extends Block 1 to 15 minutes in the morning, 12–15 otherwise', () => {
    expect(warmupTargetMinutes('morning')).toEqual({ min: 15, max: 15 })
    expect(warmupTargetMinutes('evening')).toEqual({ min: 12, max: 15 })
  })

  it('morning reminds to eat 30–45 minutes before; evening warns about late caffeine', () => {
    expect(timeOfDayCues('morning').join(' ')).toContain('30–45 phút')
    expect(timeOfDayCues('evening').join(' ')).toContain('caffeine')
  })
})
