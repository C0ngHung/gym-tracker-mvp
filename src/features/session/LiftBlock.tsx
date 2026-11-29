import { Button } from '@/components/ui/Button'
import type { SessionTemplate } from '@/types/exercise.types'
import type { Session, SetLog, Settings } from '@/types/log.schema'
import { ExerciseCard } from './ExerciseCard'
import { groupSlots } from './slotView'
import { SupersetCard } from './SupersetCard'

type LiftBlockProps = {
  session: Session
  template: SessionTemplate
  setLogs: readonly SetLog[]
  settings: Settings
  onNext: () => void
}

/** Block 2 — the main lifts, in program order, with 7A/7B paired as one superset card. */
export function LiftBlock({ session, template, setLogs, settings, onNext }: LiftBlockProps) {
  const groups = groupSlots(template.slots)

  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-md text-on-surface-muted">
        {template.totalWorkingSets} hiệp làm việc · {template.durationVi}
      </p>
      {groups.map((group) =>
        group.kind === 'superset' ? (
          <SupersetCard key="superset" session={session} template={template} a={group.a} b={group.b} setLogs={setLogs} />
        ) : (
          <ExerciseCard
            key={group.slot.slot}
            session={session}
            template={template}
            slot={group.slot}
            setLogs={setLogs}
            settings={settings}
          />
        ),
      )}
      <Button variant="primary" block onClick={onNext}>
        Sang Block 3 — Cardio & giãn cơ
      </Button>
    </div>
  )
}
