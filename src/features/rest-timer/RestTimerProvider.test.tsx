import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const playRestEndCue = vi.fn()
vi.mock('./cues', () => ({ playRestEndCue: () => playRestEndCue(), unlockAudio: vi.fn() }))

import { RestTimerProvider } from './RestTimerProvider'
import { useRestTimer } from './restTimerContext'

function Probe() {
  const { timer, view, flash, start, adjust, skip } = useRestTimer()
  return (
    <div>
      <button onClick={() => start(2, 'Nghỉ · test')}>start</button>
      <button onClick={() => adjust(15)}>plus</button>
      <button onClick={skip}>skip</button>
      <output data-testid="state">
        {timer ? `${view?.status}:${view?.status === 'running' ? view.remainingSec : view?.overdueSec}:${flash}` : 'idle'}
      </output>
    </div>
  )
}

const state = () => screen.getByTestId('state').textContent

function press(name: string) {
  act(() => {
    screen.getByText(name).click()
  })
}

function setVisibility(value: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value })
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-11-30T18:00:00.000Z'))
  sessionStorage.clear()
  playRestEndCue.mockClear()
  render(
    <RestTimerProvider>
      <Probe />
    </RestTimerProvider>,
  )
})

afterEach(() => {
  vi.useRealTimers()
  setVisibility('visible')
})

describe('RestTimerProvider', () => {
  it('counts down from wall-clock time and plays the cue once when it ends in the foreground', () => {
    press('start')
    expect(state()).toBe('running:2:false')

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(state()).toBe('running:1:false')

    act(() => {
      vi.advanceTimersByTime(1100) // crosses the end, noticed within the grace window
    })
    expect(state()).toMatch(/^expired:0:true$/) // flash shows right after a prompt expiry
    expect(playRestEndCue).toHaveBeenCalledTimes(1)

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(playRestEndCue).toHaveBeenCalledTimes(1) // not replayed
  })

  it('returning long after the end (Date.now() > endsAt) shows "overdue" quietly — no cue, no flash', () => {
    press('start')
    // Page hidden (YouTube): timers are frozen, only the clock moves.
    setVisibility('hidden')
    vi.setSystemTime(new Date('2026-11-30T18:10:00.000Z'))
    setVisibility('visible') // recompute on return

    expect(state()).toBe('expired:598:false')
    expect(playRestEndCue).not.toHaveBeenCalled()
  })

  it('+15s after expiry restarts the countdown from now', () => {
    press('start')
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(state()).toMatch(/^expired/)
    press('plus')
    expect(state()).toMatch(/^running:1[45]:false$/)
  })

  it('skip clears the timer and its stored copy', () => {
    press('start')
    expect(sessionStorage.getItem('gym-tracker:rest-timer')).not.toBeNull()
    press('skip')
    expect(state()).toBe('idle')
    expect(sessionStorage.getItem('gym-tracker:rest-timer')).toBeNull()
  })
})
