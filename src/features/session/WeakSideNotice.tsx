import { Banner } from '@/components/ui/Banner'
import { weakSideReminderVi } from '@/data/weak-side'
import type { UnilateralKind } from '@/types/exercise.types'
import type { Side } from '@/types/log.schema'

const SIDE_LABEL_VI: Record<Side, string> = { left: 'Trái', right: 'Phải' }

type WeakSideNoticeProps = {
  kind: UnilateralKind
  /** The side configured as weaker in Settings (weakArm / weakLeg). */
  weakSide: Side
}

export function WeakSideNotice({ kind, weakSide }: WeakSideNoticeProps) {
  return (
    <Banner tone="neutral">
      <p>{weakSideReminderVi[kind]}</p>
      <p className="font-semibold">Bắt đầu bên: {SIDE_LABEL_VI[weakSide]}</p>
    </Banner>
  )
}
