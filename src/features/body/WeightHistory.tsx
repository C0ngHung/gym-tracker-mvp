import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { deleteBodyWeight } from '@/db/bodyWeights.repo'
import { formatFullDate } from '@/lib/date'
import { formatDecimal } from '@/lib/number'
import type { BodyWeight } from '@/types/log.schema'

const ENTRIES_SHOWN = 10

function Row({ entry }: { entry: BodyWeight }) {
  const [confirming, setConfirming] = useState(false)
  const label = formatFullDate(entry.date)

  return (
    <li className="flex min-h-12 items-center justify-between gap-2">
      <span className="min-w-0">
        <span className="tabular-nums text-on-surface-muted">{label}</span>{' '}
        <strong className="tabular-nums">{formatDecimal(entry.kg)} kg</strong>
        {entry.note ? <span className="block truncate text-body-sm text-on-surface-muted">{entry.note}</span> : null}
      </span>
      {confirming ? (
        <span className="flex shrink-0 gap-1">
          <Button variant="ghost" className="px-3" onClick={() => setConfirming(false)}>
            Giữ
          </Button>
          <Button variant="danger" className="px-3" onClick={() => void deleteBodyWeight(entry.id)}>
            Xóa
          </Button>
        </span>
      ) : (
        <Button variant="ghost" className="px-3" aria-label={`Xóa lần cân ngày ${label}`} onClick={() => setConfirming(true)}>
          Xóa
        </Button>
      )}
    </li>
  )
}

/** Recent weigh-ins, newest first, with a two-step delete. */
export function WeightHistory({ entries }: { entries: readonly BodyWeight[] }) {
  if (entries.length === 0) return null
  const recent = [...entries].reverse().slice(0, ENTRIES_SHOWN)

  return (
    <Card className="flex flex-col gap-1">
      <h2 className="text-title font-semibold">Lần cân gần đây</h2>
      <ul>
        {recent.map((entry) => (
          <Row key={entry.id} entry={entry} />
        ))}
      </ul>
    </Card>
  )
}
