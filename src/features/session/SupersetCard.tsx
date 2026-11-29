import { Banner } from '@/components/ui/Banner'
import { Card } from '@/components/ui/Card'
import { pickPrefill } from '@/domain/prefill'
import { nextSupersetStep, type SupersetSlot } from '@/domain/superset'
import { formatRest } from '@/lib/format'
import type { PrescriptionSlot, SessionTemplate } from '@/types/exercise.types'
import type { Session, SetLog } from '@/types/log.schema'
import { ExerciseHeader } from './ExerciseHeader'
import { ProgressionBadge } from './ProgressionBadge'
import { findLog, resolveSlot, type SlotView } from './slotView'
import { SetRow } from './SetRow'
import { useCompleteSet } from './useCompleteSet'
import { usePreviousSets } from './usePreviousSets'

type SupersetCardProps = {
  session: Session
  template: SessionTemplate
  a: PrescriptionSlot
  b: PrescriptionSlot
  setLogs: readonly SetLog[]
}

/** 7A -> rest 45s -> 7B -> rest 75s -> repeat, for 3 rounds. The cycle ends after 7B set 3. */
export function SupersetCard({ session, template, a, b, setLogs }: SupersetCardProps) {
  const views: Record<SupersetSlot, SlotView> = {
    '7A': resolveSlot(a, session.variantChoices),
    '7B': resolveSlot(b, session.variantChoices),
  }
  const previous = {
    '7A': usePreviousSets(views['7A'].exercise.id, session.id),
    '7B': usePreviousSets(views['7B'].exercise.id, session.id),
  }
  const completeSet = useCompleteSet(session.id, template)

  const logsOf = (slot: SupersetSlot) => setLogs.filter((log) => log.exerciseId === views[slot].exercise.id)
  const sets = a.sets
  const step = nextSupersetStep({ aDone: logsOf('7A').length, bDone: logsOf('7B').length, sets })

  const renderRow = (slot: SupersetSlot, setIndex: number) => {
    const view = views[slot]
    const logs = logsOf(slot)
    const log = findLog(logs, view.exercise.id, setIndex)
    const isNext = step.kind === 'set' && step.slot === slot && step.setIndex === setIndex
    return (
      <SetRow
        key={`${slot}-${setIndex}`}
        label={`${slot} · Hiệp ${setIndex + 1}`}
        status={log ? 'done' : isNext ? 'active' : 'pending'}
        log={log}
        equipment={view.exercise.equipment}
        prefill={pickPrefill(previous[slot]?.sets ?? [], setIndex)}
        loading={previous[slot] === undefined}
        repRange={view.repRange}
        rirTarget={view.rir}
        onComplete={(values, isEdit) =>
          void completeSet({
            slot: view.slot,
            exerciseId: view.exercise.id,
            exerciseName: view.exercise.nameEn,
            restSec: view.restSec,
            setIndex,
            values,
            otherSideDone: false,
            isEdit,
          })
        }
      />
    )
  }

  return (
    <Card className="flex flex-col gap-4" role="group" aria-label="Superset 7A và 7B">
      <div className="flex flex-col gap-1">
        <h2 className="text-title font-semibold">Superset 7A ⇄ 7B</h2>
        <p className="text-body-md text-on-surface-muted">
          7A → nghỉ {formatRest(views['7A'].restSec)} → 7B → nghỉ {formatRest(views['7B'].restSec)} → lặp lại, {sets} vòng.
        </p>
      </div>

      <Banner tone="neutral" role="status">
        {step.kind === 'done'
          ? 'Hoàn thành superset — không cần nghỉ thêm.'
          : `Tiếp theo: ${step.slot} · hiệp ${step.setIndex + 1}`}
      </Banner>

      {(['7A', '7B'] as const).map((slot) => (
        <ExerciseHeader
          key={slot}
          view={views[slot]}
          slotLabel={slot}
          previous={previous[slot]}
          badge={<ProgressionBadge view={views[slot]} logs={logsOf(slot)} previous={previous[slot]} />}
        />
      ))}

      <div className="flex flex-col gap-3">
        {Array.from({ length: sets }, (_, setIndex) => (
          <div key={setIndex} className="flex flex-col gap-2">
            <p className="text-label-sm font-semibold text-on-surface-muted">Vòng {setIndex + 1}</p>
            {renderRow('7A', setIndex)}
            {renderRow('7B', setIndex)}
          </div>
        ))}
      </div>
    </Card>
  )
}
