import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { getExercise } from '@/data/catalog'
import { getSessionTemplate } from '@/data/templates'
import { PreviewPage } from './PreviewPage'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>Hôm nay</p>} />
        <Route path="preview/:templateId" element={<PreviewPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PreviewPage', () => {
  it('shows the three blocks with English and Vietnamese exercise names', () => {
    renderAt('/preview/upper-a')

    expect(screen.getByRole('heading', { level: 1, name: 'Buổi 1 — Upper A' })).toBeTruthy()
    expect(screen.getByText('Block 1 — Khởi động & mở khớp')).toBeTruthy()
    expect(screen.getByText('Block 2 — Tạ chính')).toBeTruthy()
    expect(screen.getByText('Block 3 — Cardio & giãn cơ')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Incline Dumbbell Press' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Superset 7A và 7B' })).toBeTruthy()
  })

  it('shows every slot of the template', () => {
    renderAt('/preview/lower-a')

    for (const slot of getSessionTemplate('lower-a').slots) {
      for (const option of slot.options) {
        expect(screen.getAllByRole('heading', { name: getExercise(option.exerciseId).nameEn }).length).toBeGreaterThan(0)
      }
    }
  })

  it('uses the option rep range instead of the slot default (Weighted Dips)', () => {
    renderAt('/preview/upper-b')

    expect(screen.getByText('3 x 8–12')).toBeTruthy()
    expect(screen.getByText('3 x 12–15')).toBeTruthy()
  })

  it('redirects an unknown template to Today', () => {
    renderAt('/preview/nope')

    expect(screen.getByText('Hôm nay')).toBeTruthy()
  })
})
