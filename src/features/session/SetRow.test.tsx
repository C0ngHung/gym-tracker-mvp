import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SetRow } from './SetRow'

const base = {
  label: 'Hiệp 1',
  status: 'active' as const,
  log: undefined,
  equipment: 'dumbbell' as const,
  repRange: { min: 8, max: 10 },
  rirTarget: { min: 1, max: 2 },
  onComplete: vi.fn(),
}

const weightInput = () => screen.getByLabelText('Tạ mỗi bên (kg)', { exact: true }) as HTMLInputElement

describe('SetRow — previous-session prefill', () => {
  it('does not mount the editor while the previous-session lookup is loading', () => {
    render(<SetRow {...base} prefill={null} loading />)
    expect(screen.queryByLabelText('Tạ mỗi bên (kg)', { exact: true })).toBeNull()
    expect(screen.getByLabelText('Hiệp 1 đang tải')).toBeTruthy()
  })

  it('seeds the fields from the prefill that arrives once loading finishes (regression)', () => {
    // Before the fix the editor mounted with prefill = null and ignored the later value.
    const { rerender } = render(<SetRow {...base} prefill={null} loading />)
    rerender(<SetRow {...base} prefill={{ kg: 27.5, reps: 10, rir: 2 }} loading={false} />)

    expect(weightInput().value).toBe('27.5')
    expect((screen.getByLabelText('Reps', { exact: true }) as HTMLInputElement).value).toBe('10')
  })

  it('starts empty when there is genuinely no history (loaded, null)', () => {
    render(<SetRow {...base} prefill={null} loading={false} />)
    expect(weightInput().value).toBe('')
  })

  it('defaults bodyweight lifts to 0 kg added when there is no history', () => {
    render(<SetRow {...base} equipment="weighted_bodyweight" prefill={null} loading={false} />)
    expect((screen.getByLabelText('Tạ thêm (kg)', { exact: true }) as HTMLInputElement).value).toBe('0')
  })
})
