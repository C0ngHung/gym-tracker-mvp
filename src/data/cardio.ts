import type { Range } from '@/types/exercise.types'

export type CardioMode = 'full' | 'rush10' | 'walk30'

export type CardioModeInfo = {
  labelVi: string
  minutes: Range
  descriptionVi: string
}

export const cardioModes: Record<CardioMode, CardioModeInfo> = {
  full: {
    labelVi: 'Zone 2 đầy đủ',
    minutes: { min: 15, max: 20 },
    descriptionVi: 'Cuối buổi Upper A, Upper B (và có thể thêm nhẹ cuối Lower B nếu còn sức).',
  },
  rush10: {
    labelVi: 'Rút gọn 10 phút',
    minutes: { min: 10, max: 10 },
    descriptionVi: 'Khi chỉ còn đúng 1h30 cả thay đồ.',
  },
  walk30: {
    labelVi: 'Đi bộ 30 phút',
    minutes: { min: 30, max: 30 },
    descriptionVi: 'Thay thế vào ngày nghỉ.',
  },
}

export const zone2 = {
  heartRateBpm: { min: 120, max: 138 } satisfies Range,
  age: 28,
  purposeVi:
    'Tăng sức bền tim mạch, cải thiện khả năng hồi phục giữa các hiệp tạ mà không đốt quá nhiều calo gây hụt cân.',
  talkTestVi: 'Vẫn nói chuyện được thành câu bình thường, không thở dốc.',
  avoidVi: 'Không chạy tốc độ cao để tránh đốt hụt năng lượng tăng cơ.',
} as const

export type CardioOption = {
  exerciseId: string
  detailVi: string
}

/** Pick one of these for the Zone 2 work. */
export const cardioOptions: readonly CardioOption[] = [
  { exerciseId: 'incline-treadmill-walk', detailVi: 'Độ dốc 4–7%, tốc độ ~4.5–5.5 km/h.' },
  { exerciseId: 'stationary-bike-zone2', detailVi: 'Đạp xe cố định, giữ nhịp tim trong vùng Zone 2.' },
]

export type CooldownStretch = {
  id: string
  /** Alternatives ("A / B"); either satisfies the checklist item. */
  exerciseIds: string[]
  seconds: number
  perSide: boolean
}

/** Last 5 minutes of Block 3. */
export const COOLDOWN_MINUTES = 5

export const cooldownStretches: readonly CooldownStretch[] = [
  { id: 'cooldown-doorway-pec', exerciseIds: ['doorway-pec-stretch'], seconds: 30, perSide: true },
  { id: 'cooldown-hip-flexor', exerciseIds: ['couch-stretch', 'kneeling-hip-flexor-stretch'], seconds: 30, perSide: true },
]
