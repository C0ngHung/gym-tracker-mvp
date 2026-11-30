import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { NextSessionCard } from './NextSessionCard'

describe('NextSessionCard', () => {
  it('links to the read-only preview of the next session', () => {
    render(
      <MemoryRouter>
        <NextSessionCard templateId="upper-b" date="2026-12-03" />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link').getAttribute('href')).toBe('/preview/upper-b')
    expect(screen.getByText('Buổi 3 — Upper B')).toBeTruthy()
  })
})
