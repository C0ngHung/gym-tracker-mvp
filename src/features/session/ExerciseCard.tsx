import { Card } from '@/components/ui/Card'
import { pickPrefill } from '@/domain/prefill'
import type { PrescriptionSlot, SessionTemplate } from '@/types/exercise.types'
import type { Session, SetLog, Settings } from '@/types/log.schema'
import { ExerciseHeader } from './ExerciseHeader'
import { ProgressionBadge } from './ProgressionBadge'
import { buildSetSequence, findLog, otherSide, resolveSlot } from './slotView'
import { SetRow } from './SetRow'
import { useCompleteSet } from './useCompleteSet'
import { usePreviousSets } from './usePreviousSets'
import { VariantSwitcher } from './VariantSwitcher'
import { WeakSideNotice } from './WeakSideNotice'

const SIDE_LABEL_VI = { left: 'Trái', right: 'Phải' } as const

type ExerciseCardProps = {
  session: Session
  template: SessionTemplate
  slot: PrescriptionSlot
  setLogs: readonly SetLog[]
  settings: Settings
}

export function ExerciseCard({ session, template, slot, setLogs, settings }: ExerciseCardProps) {
  const view = resolveSlot(slot, session.variantChoices)
  const { exercise, repRange, restSec, rir } = view
  const previous = usePreviousSets(exercise.id, session.id)
  const completeSet = useCompleteSet(session.id, template)

  const perSide = Boolean(slot.perSide)
  const weakSide = exercise.unilateral === 'leg' ? settings.weakLeg : settings.weakArm
  const sequence = buildSetSequence(slot.sets, perSide, weakSide)
  const logs = setLogs.filter((log) => log.exerciseId === exercise.id)
  const activeIndex = sequence.findIndex((ref) => !findLog(logs, exercise.id, ref.setIndex, ref.side))
  const completedSets = Array.from({ length: slot.sets }, (_, setIndex) => setIndex).filter((setIndex) =>
    sequence.filter((ref) => ref.setIndex === setIndex).every((ref) => findLog(logs, exercise.id, setIndex, ref.side)),
  ).length

  return (
    <Card className="flex flex-col gap-3" role="group" aria-label={exercise.nameEn}>
      <ExerciseHeader
        view={view}
        slotLabel={`Bài ${slot.slot} · ${completedSets}/${slot.sets} hiệp`}
        previous={previous}
        badge={<ProgressionBadge view={view} logs={logs} previous={previous} />}
      />

      {slot.options.length > 1 ? (
        <VariantSwitcher session={session} slot={slot} selectedExerciseId={exercise.id} />
      ) : null}

      {exercise.unilateral ? <WeakSideNotice kind={exercise.unilateral} weakSide={weakSide} /> : null}

      <div className="flex flex-col gap-2">
        {sequence.map((ref, index) => {
          const log = findLog(logs, exercise.id, ref.setIndex, ref.side)
          const label = `Hiệp ${ref.setIndex + 1}${ref.side ? ` · ${SIDE_LABEL_VI[ref.side]}` : ''}`
          return (
            <SetRow
              key={`${exercise.id}-${ref.setIndex}-${ref.side ?? 'both'}`}
              label={label}
              status={log ? 'done' : index === activeIndex ? 'active' : 'pending'}
              log={log}
              equipment={exercise.equipment}
              prefill={pickPrefill(previous?.sets ?? [], ref.setIndex, ref.side)}
              loading={previous === undefined}
              repRange={repRange}
              rirTarget={rir}
              onComplete={(values, isEdit) =>
                void completeSet({
                  slot,
                  exerciseId: exercise.id,
                  exerciseName: exercise.nameEn,
                  restSec,
                  setIndex: ref.setIndex,
                  side: ref.side,
                  values,
                  otherSideDone: ref.side ? Boolean(findLog(logs, exercise.id, ref.setIndex, otherSide(ref.side))) : false,
                  isEdit,
                })
              }
            />
          )
        })}
      </div>
    </Card>
  )
}
