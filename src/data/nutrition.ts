import type { Range } from '@/types/exercise.types'

/** Reference numbers from the program (59.8 kg, 9.4% BF, InBody mineral 3.45 kg). */
export const bodyBaseline = {
  weightKg: 59.8,
  bodyFatPct: 9.4,
  bmrKcal: 1541,
  mineralKg: 3.45,
} as const

export const nutritionTargets = {
  maintenanceKcal: { min: 2100, max: 2300 } satisfies Range,
  leanBulkStartKcal: { min: 2400, max: 2600 } satisfies Range,
  proteinGramsPerDay: { min: 110, max: 130 } satisfies Range,
  proteinGramsPerKg: { min: 1.8, max: 2.1 } satisfies Range,
} as const

export const weightRules = {
  /** Target lean-gain rate (~0.8–1.2 kg/tháng). */
  targetKgPerWeek: { min: 0.2, max: 0.3 } satisfies Range,
  /** Above this weekly gain, trim calories. */
  tooFastKgPerWeek: 0.5,
  /** Weigh-ins per week needed for a week's average to count (morning, fasted). */
  minWeighInsPerWeek: 3,
  /** Flat for this many weeks -> raise calories. */
  flatWeeksBeforeIncrease: 2,
  increaseKcalPerDay: { min: 150, max: 200 } satisfies Range,
  decreaseKcalPerDay: 150,
} as const

export const mineralTipsVi: readonly string[] = [
  'Không cắt sữa/chế phẩm từ sữa.',
  'Cá nhỏ, trứng.',
  'Rau xanh đậm.',
  'Đón nắng sáng hoặc kiểm tra Vitamin D nếu làm văn phòng kín.',
]

export const timeOfDayGuide = {
  evening: {
    labelVi: 'Tối (~17h30–19h30)',
    notesVi: [
      'Lực đẩy/gánh khỏe hơn ~5–10% (đã nạp 2–3 bữa, nhiệt độ cơ khớp đạt đỉnh).',
      'Tránh caffeine quá trễ.',
    ],
  },
  morning: {
    labelVi: 'Sáng sớm',
    notesVi: [
      'Ăn nhẹ dễ tiêu trước tập 30–45 phút (vd 1–2 quả chuối + 1 muỗng whey hoặc sữa chua Hy Lạp).',
      'Kéo dài Block 1 lên 15 phút để bôi trơn cột sống trước Squat/RDL.',
    ],
  },
} as const
