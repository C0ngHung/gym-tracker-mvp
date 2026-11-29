import type { UnilateralKind } from '@/types/exercise.types'

/** Weak-side reminder shown on single-limb movements (right side tested first per InBody). */
export const weakSideReminderVi: Record<UnilateralKind, string> = {
  leg: 'Bắt đầu bằng chân thực sự yếu hơn — thử chân phải trước (theo InBody).',
  arm: 'Bắt đầu bằng tay yếu hơn thực tế — kiểm tra tay phải trước.',
}

/** Notes for the 2–4 week review: which unilateral lifts to compare left vs right. */
export const unilateralExerciseIds = ['bulgarian-split-squat', 'single-arm-dumbbell-row', 'single-leg-leg-extension'] as const
