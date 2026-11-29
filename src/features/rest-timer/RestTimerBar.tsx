import { REST_ADJUST_SEC } from '@/domain/rest-timer'
import { cn } from '@/lib/cn'
import { formatClock } from '@/lib/format'
import { useRestTimer } from './restTimerContext'

const controlClassName =
  'h-12 min-w-12 shrink-0 rounded-md bg-on-timer px-3 text-label-md font-semibold text-timer touch-manipulation'

/** Sticky, non-blocking rest countdown that sits just above the tab bar. */
export function RestTimerBar() {
  const { timer, view, flash, adjust, skip } = useRestTimer()
  if (!timer || !view) return null

  const expired = view.status === 'expired'

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 px-3 pb-2">
      <div
        className={cn(
          'pointer-events-auto mx-auto flex h-16 max-w-md items-center gap-2 rounded-lg bg-timer px-3 text-on-timer transition-shadow',
          flash && 'ring-4 ring-on-surface',
        )}
      >
        <div className="min-w-0 flex-1" role="timer" aria-label={timer.label}>
          <p className="truncate text-label-sm font-semibold">{timer.label}</p>
          {expired ? (
            <p className="text-label-lg font-bold">Hết giờ nghỉ · quá {view.overdueSec}s</p>
          ) : (
            <p className="text-numeric-md font-bold tabular-nums">{formatClock(view.remainingSec)}</p>
          )}
        </div>
        <button type="button" className={controlClassName} onClick={() => adjust(-REST_ADJUST_SEC)}>
          −{REST_ADJUST_SEC}s
        </button>
        <button type="button" className={controlClassName} onClick={() => adjust(REST_ADJUST_SEC)}>
          +{REST_ADJUST_SEC}s
        </button>
        <button type="button" className={controlClassName} onClick={skip}>
          Bỏ qua
        </button>
      </div>
      {/* Announce the end once without reading out every second. */}
      <p className="sr-only" role="status">
        {expired ? 'Hết giờ nghỉ' : ''}
      </p>
    </div>
  )
}
