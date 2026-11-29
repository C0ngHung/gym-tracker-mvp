import type { PrescriptionSlot, Range, SessionTemplate, SessionTemplateId } from '@/types/exercise.types'

const range = (min: number, max: number = min): Range => ({ min, max })

const SUPERSET_REST_A_SEC = 45
const SUPERSET_REST_B_SEC = 75

const upperASlots: PrescriptionSlot[] = [
  { slot: '1', options: [{ exerciseId: 'incline-db-press' }], sets: 4, repRange: range(8, 10), restSec: range(150, 180), rir: range(1, 2) },
  { slot: '2', options: [{ exerciseId: 'chest-supported-machine-row' }], sets: 4, repRange: range(8, 12), restSec: range(120, 150), rir: range(1, 2) },
  {
    slot: '3',
    options: [{ exerciseId: 'pec-deck-fly' }, { exerciseId: 'seated-cable-fly' }],
    sets: 3,
    repRange: range(12, 15),
    restSec: range(90),
    rir: range(0, 1),
  },
  { slot: '4', options: [{ exerciseId: 'weighted-pull-up' }], sets: 3, repRange: range(6, 10), restSec: range(150), rir: range(1, 2) },
  { slot: '5', options: [{ exerciseId: 'cable-lateral-raise' }], sets: 3, repRange: range(12, 15), restSec: range(60, 75), rir: range(0, 1) },
  { slot: '6', options: [{ exerciseId: 'face-pull' }], sets: 3, repRange: range(15, 20), restSec: range(60, 75), rir: range(1) },
  {
    slot: '7A',
    options: [{ exerciseId: 'overhead-cable-tricep-extension' }],
    sets: 3,
    repRange: range(10, 12),
    restSec: range(SUPERSET_REST_A_SEC),
    rir: range(0, 1),
    supersetPair: '7',
    restNoteVi: 'Nghỉ 45s rồi sang 7B',
  },
  {
    slot: '7B',
    options: [{ exerciseId: 'hammer-curl' }],
    sets: 3,
    repRange: range(10, 12),
    restSec: range(SUPERSET_REST_B_SEC),
    rir: range(0, 1),
    supersetPair: '7',
    restNoteVi: 'Nghỉ 75s rồi lặp lại 7A',
  },
]

const lowerASlots: PrescriptionSlot[] = [
  {
    slot: '1',
    options: [{ exerciseId: 'barbell-back-squat' }, { exerciseId: 'hack-squat' }],
    sets: 4,
    repRange: range(6, 8),
    restSec: range(180),
    rir: range(2),
  },
  { slot: '2', options: [{ exerciseId: 'dumbbell-rdl' }], sets: 3, repRange: range(8, 10), restSec: range(150), rir: range(2) },
  {
    slot: '3',
    options: [{ exerciseId: 'bulgarian-split-squat' }],
    sets: 3,
    repRange: range(10),
    restSec: range(90),
    rir: range(1, 2),
    perSide: true,
    restNoteVi: 'Nghỉ 90s sau khi xong cả 2 chân',
  },
  { slot: '4', options: [{ exerciseId: 'seated-leg-curl' }], sets: 3, repRange: range(12, 15), restSec: range(75, 90), rir: range(0, 1) },
  { slot: '5', options: [{ exerciseId: 'standing-calf-raise' }], sets: 4, repRange: range(12, 15), restSec: range(60), rir: range(0, 1) },
  { slot: '6', options: [{ exerciseId: 'hanging-leg-raise' }], sets: 3, repRange: range(10, 15), restSec: range(60), rir: range(1) },
]

const upperBSlots: PrescriptionSlot[] = [
  {
    slot: '1',
    options: [{ exerciseId: 'flat-machine-chest-press' }, { exerciseId: 'smith-press-15' }],
    sets: 4,
    repRange: range(8, 10),
    restSec: range(150),
    rir: range(1, 2),
  },
  { slot: '2', options: [{ exerciseId: 'neutral-grip-lat-pulldown' }], sets: 4, repRange: range(10, 12), restSec: range(120), rir: range(1, 2) },
  {
    slot: '3',
    options: [
      { exerciseId: 'low-to-high-cable-fly', recommended: true },
      { exerciseId: 'weighted-dips', repRange: range(8, 12) },
    ],
    sets: 3,
    repRange: range(12, 15),
    restSec: range(90, 120),
    rir: range(1),
  },
  {
    slot: '4',
    options: [{ exerciseId: 'single-arm-dumbbell-row' }],
    sets: 3,
    repRange: range(10, 12),
    restSec: range(75, 90),
    rir: range(1, 2),
    perSide: true,
    restNoteVi: 'Nghỉ 75–90s sau khi xong cả 2 tay',
  },
  { slot: '5', options: [{ exerciseId: 'dumbbell-lateral-raise' }], sets: 4, repRange: range(12, 15), restSec: range(60), rir: range(0, 1) },
  { slot: '6', options: [{ exerciseId: 'reverse-pec-deck' }], sets: 3, repRange: range(15, 20), restSec: range(60), rir: range(0, 1) },
  {
    slot: '7A',
    options: [{ exerciseId: 'cable-tricep-pushdown' }],
    sets: 3,
    repRange: range(10, 12),
    restSec: range(SUPERSET_REST_A_SEC),
    rir: range(0, 1),
    supersetPair: '7',
    restNoteVi: 'Nghỉ 45s rồi sang 7B',
  },
  {
    slot: '7B',
    options: [{ exerciseId: 'incline-dumbbell-curl' }],
    sets: 3,
    repRange: range(10, 12),
    restSec: range(SUPERSET_REST_B_SEC),
    rir: range(0, 1),
    supersetPair: '7',
    restNoteVi: 'Nghỉ 75s rồi lặp lại 7A',
  },
]

const lowerBSlots: PrescriptionSlot[] = [
  { slot: '1', options: [{ exerciseId: 'barbell-rdl' }], sets: 4, repRange: range(8, 10), restSec: range(150, 180), rir: range(2) },
  { slot: '2', options: [{ exerciseId: 'leg-press' }], sets: 4, repRange: range(10, 12), restSec: range(120, 150), rir: range(1, 2) },
  {
    slot: '3',
    options: [{ exerciseId: 'single-leg-leg-extension' }],
    sets: 3,
    repRange: range(12, 15),
    restSec: range(60, 75),
    rir: range(0, 1),
    perSide: true,
    restNoteVi: 'Nghỉ 60–75s sau khi xong cả 2 chân',
  },
  { slot: '4', options: [{ exerciseId: 'lying-leg-curl' }], sets: 3, repRange: range(12, 15), restSec: range(75), rir: range(0, 1) },
  { slot: '5', options: [{ exerciseId: 'seated-calf-raise' }], sets: 4, repRange: range(12, 15), restSec: range(60), rir: range(0, 1) },
  { slot: '6', options: [{ exerciseId: 'cable-crunch' }], sets: 3, repRange: range(12, 15), restSec: range(60), rir: range(1) },
]

/** Program order: Upper A -> Lower A -> Upper B -> Lower B. */
export const sessionTemplates: readonly SessionTemplate[] = [
  {
    id: 'upper-a',
    nameVi: 'Buổi 1 — Upper A',
    focusVi: 'Ngực trên, Lưng dày, Vai rộng & Tay',
    warmup: 'upper',
    slots: upperASlots,
    cardio: 'recommended',
    totalWorkingSets: 26,
    durationVi: '~60–65 phút gồm cả 6 hiệp cuối chạy superset',
  },
  {
    id: 'lower-a',
    nameVi: 'Buổi 2 — Lower A',
    focusVi: 'Đùi trước, Mông, Đùi sau phụ & Core',
    warmup: 'lower',
    slots: lowerASlots,
    cardio: 'none',
    totalWorkingSets: 20,
    durationVi: '~55–65 phút',
  },
  {
    id: 'upper-b',
    nameVi: 'Buổi 3 — Upper B',
    focusVi: 'Ngực giữa/toàn phần, Lưng rộng, Vai sau & Tay',
    warmup: 'upper',
    slots: upperBSlots,
    cardio: 'recommended',
    totalWorkingSets: 27,
    durationVi: '~60–65 phút gồm cả 6 hiệp cuối chạy superset',
  },
  {
    id: 'lower-b',
    nameVi: 'Buổi 4 — Lower B',
    focusVi: 'Chuỗi cơ sau, Đùi trước bổ trợ, Bắp chân & Core chống loe sườn',
    warmup: 'lower',
    slots: lowerBSlots,
    cardio: 'optional',
    totalWorkingSets: 21,
    durationVi: '~55–65 phút',
  },
]

export const templateOrder: readonly SessionTemplateId[] = sessionTemplates.map((template) => template.id)

export function getSessionTemplate(id: SessionTemplateId): SessionTemplate {
  const template = sessionTemplates.find((candidate) => candidate.id === id)
  if (!template) throw new Error(`Unknown session template: ${id}`)
  return template
}
