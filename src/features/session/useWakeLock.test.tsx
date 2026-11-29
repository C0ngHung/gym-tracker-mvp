import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWakeLock } from './useWakeLock'

type FakeSentinel = EventTarget & { release: ReturnType<typeof vi.fn> }

function makeSentinel(): FakeSentinel {
  const target = new EventTarget() as FakeSentinel
  target.release = vi.fn().mockResolvedValue(undefined)
  return target
}

let visibility: DocumentVisibilityState = 'visible'
let request: ReturnType<typeof vi.fn>
let sentinels: FakeSentinel[]

function setVisibility(state: DocumentVisibilityState) {
  visibility = state
  document.dispatchEvent(new Event('visibilitychange'))
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

beforeEach(() => {
  visibility = 'visible'
  sentinels = []
  request = vi.fn().mockImplementation(async () => {
    const sentinel = makeSentinel()
    sentinels.push(sentinel)
    return sentinel
  })
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility })
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } })
})

afterEach(() => {
  Reflect.deleteProperty(navigator, 'wakeLock')
})

describe('useWakeLock', () => {
  it('requests a screen wake lock while active', async () => {
    renderHook(() => useWakeLock(true))
    await flush()
    expect(request).toHaveBeenCalledWith('screen')
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('does nothing when inactive', async () => {
    renderHook(() => useWakeLock(false))
    await flush()
    expect(request).not.toHaveBeenCalled()
  })

  it('re-acquires after the browser releases it and the page becomes visible again', async () => {
    renderHook(() => useWakeLock(true))
    await flush()
    expect(request).toHaveBeenCalledTimes(1)

    // Switching to YouTube: the browser drops the lock when the page is hidden.
    setVisibility('hidden')
    sentinels[0]?.dispatchEvent(new Event('release'))
    await flush()
    expect(request).toHaveBeenCalledTimes(1) // never requests while hidden

    setVisibility('visible')
    await flush()
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('does not stack a second lock if one is still held when the page becomes visible', async () => {
    renderHook(() => useWakeLock(true))
    await flush()
    setVisibility('visible')
    await flush()
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('releases on unmount and stops listening', async () => {
    const { unmount } = renderHook(() => useWakeLock(true))
    await flush()
    unmount()
    expect(sentinels[0]?.release).toHaveBeenCalled()

    setVisibility('visible')
    await flush()
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('fails silently when the request is denied', async () => {
    request.mockRejectedValueOnce(new DOMException('denied', 'NotAllowedError'))
    expect(() => renderHook(() => useWakeLock(true))).not.toThrow()
    await flush()
  })
})
