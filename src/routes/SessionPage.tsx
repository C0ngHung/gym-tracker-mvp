import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { PageHeader } from '@/components/ui/PageHeader'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { getSessionTemplate } from '@/data/templates'
import { CardioBlock } from '@/features/session/CardioBlock'
import { LiftBlock } from '@/features/session/LiftBlock'
import { useSessionData } from '@/features/session/useSessionData'
import { useWakeLock } from '@/features/session/useWakeLock'
import { WarmupBlock } from '@/features/session/WarmupBlock'
import { useSettings } from '@/features/settings/useSettings'

type BlockId = '1' | '2' | '3'

const blockOptions: readonly { value: BlockId; label: string }[] = [
  { value: '1', label: 'Khởi động' },
  { value: '2', label: 'Tạ chính' },
  { value: '3', label: 'Cardio' },
]

export function SessionPage() {
  const { id = '' } = useParams()
  const data = useSessionData(id)
  const settings = useSettings()
  const [chosenBlock, setChosenBlock] = useState<BlockId | null>(null)

  // Keep the screen on while a workout is being logged.
  useWakeLock(data?.session.status === 'in_progress')

  if (data === undefined || settings === undefined) return null
  // Unknown id, discarded, or finished: back to Today.
  if (data === null || data.session.status === 'done') return <Navigate to="/" replace />

  const { session, setLogs } = data
  const template = getSessionTemplate(session.templateId)
  // Resume where the work is: straight to the lifts if any set was already logged.
  const block: BlockId = chosenBlock ?? (setLogs.length > 0 ? '2' : '1')

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <PageHeader title={template.nameVi} subtitle={template.focusVi} />
      <SegmentedControl label="Các khối của buổi tập" options={blockOptions} value={block} onChange={setChosenBlock} />

      {block === '1' ? <WarmupBlock session={session} template={template} onNext={() => setChosenBlock('2')} /> : null}
      {block === '2' ? (
        <LiftBlock session={session} template={template} setLogs={setLogs} settings={settings} onNext={() => setChosenBlock('3')} />
      ) : null}
      {block === '3' ? <CardioBlock session={session} template={template} /> : null}
    </div>
  )
}
