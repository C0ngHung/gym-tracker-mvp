import type { WarmupItem } from '@/types/exercise.types'

/** Block 1 target duration in minutes: 12–15, extended to 15 for morning sessions. */
export const WARMUP_MINUTES = { standard: { min: 12, max: 15 }, morning: { min: 15, max: 15 } } as const

export const upperWarmup: readonly WarmupItem[] = [
  {
    kind: 'exercise',
    id: 'upper-thoracic-extension',
    exerciseIds: ['thoracic-extension'],
    prescriptionVi: '2 x 8 nhịp thở chậm',
    purposeVi: 'Mở cột sống ngực, giúp lồng ngực đỡ bị khép/lõm về phía trước.',
  },
  {
    kind: 'exercise',
    id: 'upper-band-activation',
    exerciseIds: ['band-pull-apart', 'band-face-pull'],
    prescriptionVi: '2 x 15 reps (dây kháng lực nhẹ)',
    purposeVi: 'Kích hoạt vai sau và lưng giữa.',
  },
  {
    kind: 'exercise',
    id: 'upper-scapular',
    exerciseIds: ['scapular-push-up', 'wall-slide'],
    prescriptionVi: '2 x 10 reps',
    purposeVi: 'Bôi trơn xương bả vai.',
  },
  {
    kind: 'warmup-sets',
    id: 'upper-warmup-sets',
    textVi: '2–3 hiệp làm quen tạ, tăng dần mức tạ nhẹ → vừa cho bài ngực đầu buổi.',
  },
]

export const lowerWarmup: readonly WarmupItem[] = [
  {
    kind: 'exercise',
    id: 'lower-hip-mobility',
    exerciseIds: ['hip-switch-90-90', 'worlds-greatest-stretch'],
    prescriptionVi: '2 x 6 reps/bên',
    purposeVi: 'Giải tỏa cơ gập hông cho dân văn phòng.',
  },
  {
    kind: 'exercise',
    id: 'lower-glute-bridge',
    exerciseIds: ['glute-bridge'],
    prescriptionVi: '2 x 12 reps',
    purposeVi: 'Đánh thức cơ mông để không bị đau lưng dưới khi Squat/RDL.',
  },
  {
    kind: 'warmup-sets',
    id: 'lower-warmup-sets',
    textVi: '2–3 hiệp làm quen tạ cho bài Squat hoặc RDL đầu buổi.',
  },
]

export function getWarmup(kind: 'upper' | 'lower'): readonly WarmupItem[] {
  return kind === 'upper' ? upperWarmup : lowerWarmup
}
