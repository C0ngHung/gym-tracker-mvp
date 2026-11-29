import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { SetValues } from '@/domain/prefill'
import { formatKg, formatRange } from '@/lib/format'
import type { Equipment, Range } from '@/types/exercise.types'
import type { SetLog } from '@/types/log.schema'
import { SetEditor } from './SetEditor'

type SetRowProps = {
  label: string
  status: 'done' | 'active' | 'pending'
  log: SetLog | undefined
  equipment: Equipment
  prefill: SetValues | null
  /**
   * The previous-session lookup is still in flight. The editor seeds its fields from `prefill`
   * once, on mount, so it must not mount until the lookup has resolved (null = no history).
   */
  loading?: boolean
  repRange: Range
  rirTarget: Range
  /** `isEdit` is true when an already-completed set was corrected (no rest timer then). */
  onComplete: (values: SetValues, isEdit: boolean) => void
}

/** One set: a compact ✓ summary when done, the full editor when it is next, a quiet line otherwise. */
export function SetRow({ label, status, log, equipment, prefill, loading = false, repRange, rirTarget, onComplete }: SetRowProps) {
  const [editing, setEditing] = useState(false)

  if (status === 'active' && loading) {
    return <div aria-busy="true" aria-label={`${label} đang tải`} className="min-h-64 rounded-md bg-surface-raised" />
  }

  if (status === 'active') {
    return (
      <SetEditor
        label={label}
        equipment={equipment}
        prefill={prefill}
        repRange={repRange}
        rirTarget={rirTarget}
        onComplete={(values) => onComplete(values, false)}
      />
    )
  }

  if (status === 'done' && log) {
    if (editing) {
      return (
        <SetEditor
          label={`Sửa ${label}`}
          equipment={equipment}
          prefill={{ kg: log.kg, reps: log.reps, rir: log.rir }}
          repRange={repRange}
          rirTarget={rirTarget}
          onComplete={(values) => {
            setEditing(false)
            onComplete(values, true)
          }}
          onCancel={() => setEditing(false)}
        />
      )
    }
    return (
      <div className="flex min-h-12 items-center justify-between gap-2 rounded-md bg-surface-raised px-3">
        <p className="min-w-0 text-body-md text-accent">
          <span aria-hidden="true">✓ </span>
          <span className="font-semibold">{label}</span>
          <span className="tabular-nums">
            {' '}
            · {formatKg(log.kg)} × {log.reps} · RIR {log.rir}
          </span>
        </p>
        <Button variant="ghost" className="h-12 px-2 text-label-md" onClick={() => setEditing(true)} aria-label={`Sửa ${label}`}>
          Sửa
        </Button>
      </div>
    )
  }

  return (
    <div className="flex min-h-12 items-center rounded-md px-3 text-body-md text-on-surface-muted">
      {label} · {formatRange(repRange)} reps
    </div>
  )
}
