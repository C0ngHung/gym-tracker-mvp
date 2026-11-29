/** Inclusive numeric range. `min === max` means a fixed value. */
export type Range = { min: number; max: number }

export type Equipment =
  | 'dumbbell'
  | 'barbell'
  | 'smith'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'weighted_bodyweight'
  | 'band'
  | 'cardio'
  | 'mobility'

export type UnilateralKind = 'leg' | 'arm'

export type Exercise = {
  id: string
  nameEn: string
  /** Vietnamese descriptor shown next to the English name. */
  nameVi: string
  equipment: Equipment
  unilateral?: UnilateralKind
  /** Scannable Vietnamese technique cues. */
  cues: string[]
  /** Vietnamese safety warning, shown prominently when this exercise is selected. */
  warning?: string
}

export type SlotId = '1' | '2' | '3' | '4' | '5' | '6' | '7A' | '7B'

/** One selectable variant of a slot ("A hoặc B"). Fields override the slot defaults. */
export type ExerciseOption = {
  exerciseId: string
  recommended?: boolean
  repRange?: Range
  restSec?: Range
  rir?: Range
}

export type PrescriptionSlot = {
  slot: SlotId
  options: ExerciseOption[]
  /** Working sets (per side for `perSide` slots). */
  sets: number
  repRange: Range
  restSec: Range
  rir: Range
  /** Each set is done on both sides; rest starts after both sides are complete. */
  perSide?: boolean
  /** 7A/7B alternate: 7A -> rest 45s -> 7B -> rest 75s -> repeat. */
  supersetPair?: '7'
  /** Vietnamese rest hint when rest timing needs context (e.g. "sau khi xong cả 2 chân"). */
  restNoteVi?: string
}

export type SessionTemplateId = 'upper-a' | 'lower-a' | 'upper-b' | 'lower-b'

export type CardioPlacement = 'recommended' | 'optional' | 'none'

export type SessionTemplate = {
  id: SessionTemplateId
  nameVi: string
  focusVi: string
  warmup: 'upper' | 'lower'
  slots: PrescriptionSlot[]
  cardio: CardioPlacement
  /** Expected total working sets (26/20/27/21); asserted by a data test. */
  totalWorkingSets: number
  durationVi: string
}

export type WarmupItem =
  | {
      kind: 'exercise'
      id: string
      /** Alternatives ("A hoặc B"); the checklist item is done when either is performed. */
      exerciseIds: string[]
      prescriptionVi: string
      purposeVi: string
    }
  | {
      kind: 'warmup-sets'
      id: string
      textVi: string
    }
