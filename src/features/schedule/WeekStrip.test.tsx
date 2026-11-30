import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { WeekDayView } from '@/domain/schedule'
import { WeekStrip } from './WeekStrip'

const week: WeekDayView[] = [
  { date: '2026-11-30', weekday: 1, isToday: false, kind: 'done', templateId: 'upper-a', walk: false },
  { date: '2026-12-01', weekday: 2, isToday: true, kind: 'planned', templateId: 'lower-a', walk: false },
  { date: '2026-12-02', weekday: 3, isToday: false, kind: 'rest', walk: false },
  { date: '2026-12-03', weekday: 4, isToday: false, kind: 'missed', walk: false },
  { date: '2026-12-04', weekday: 5, isToday: false, kind: 'planned', templateId: 'lower-b', walk: false },
  { date: '2026-12-05', weekday: 6, isToday: false, kind: 'rest', walk: true },
  { date: '2026-12-06', weekday: 7, isToday: false, kind: 'rest', walk: true },
]

describe('WeekStrip', () => {
  it('links done and planned days to their session preview', () => {
    render(
      <MemoryRouter>
        <WeekStrip week={week} />
      </MemoryRouter>,
    )

    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefs).toEqual(['/preview/upper-a', '/preview/lower-a', '/preview/lower-b'])
  })

  it('leaves rest and missed days as plain cells', () => {
    render(
      <MemoryRouter>
        <WeekStrip week={week} />
      </MemoryRouter>,
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(7)
    expect(screen.getAllByRole('link')).toHaveLength(3)
  })
})
