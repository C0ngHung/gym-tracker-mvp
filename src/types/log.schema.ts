import { z } from 'zod'

/** Local calendar date, YYYY-MM-DD. */
const localDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const idSchema = z.string().min(1)
const isoTimestampSchema = z.iso.datetime()

export const scheduleModeSchema = z.enum(['standard', 'flexible'])
export const timeOfDaySchema = z.enum(['morning', 'evening'])
export const sideSchema = z.enum(['left', 'right'])
export const templateIdSchema = z.enum(['upper-a', 'lower-a', 'upper-b', 'lower-b'])
export const cardioModeSchema = z.enum(['full', 'rush10', 'walk30', 'skipped'])

export const settingsSchema = z.object({
  id: z.literal('app'),
  scheduleMode: scheduleModeSchema,
  defaultTimeOfDay: timeOfDaySchema,
  weakArm: sideSchema,
  weakLeg: sideSchema,
  lastExportAt: isoTimestampSchema.optional(),
})

export const sessionSchema = z.object({
  id: idSchema,
  templateId: templateIdSchema,
  date: localDateSchema,
  startedAt: isoTimestampSchema,
  finishedAt: isoTimestampSchema.optional(),
  status: z.enum(['in_progress', 'done']),
  timeOfDay: timeOfDaySchema,
  /** Block 1 checklist item ids. Warm-up sets are checklist-only and never become SetLogs. */
  warmupChecked: z.array(z.string()),
  /** slot id -> chosen exercise id. */
  variantChoices: z.record(z.string(), z.string()),
  cardio: z.object({ mode: cardioModeSchema, minutes: z.number().min(0) }).optional(),
})

/** Working sets only. kg >= 0 (0 is valid for bodyweight / weighted-bodyweight lifts). */
export const setLogSchema = z.object({
  id: idSchema,
  sessionId: idSchema,
  exerciseId: idSchema,
  setIndex: z.number().int().min(0),
  side: sideSchema.optional(),
  kg: z.number().min(0),
  reps: z.number().int().min(0),
  rir: z.number().int().min(0),
  completedAt: isoTimestampSchema,
})

export const bodyWeightSchema = z.object({
  id: idSchema,
  date: localDateSchema,
  kg: z.number().positive(),
  note: z.string().optional(),
})

const feelSchema = z.object({
  rating: z.number().int().min(1).max(5),
  frontDeltPinch: z.boolean(),
  note: z.string().optional(),
})

export const lowerBackSchema = z.enum(['none', 'mild', 'lasting'])

export const checkInSchema = z.object({
  id: idSchema,
  date: localDateSchema,
  periodWeeks: z.number().int().min(2).max(4),
  inclineDbChestFeel: feelSchema,
  cableFlyChestFeel: feelSchema,
  lowerBackNextDay: z.object({ lowerA: lowerBackSchema, lowerB: lowerBackSchema }),
  /** exercise id -> left/right imbalance note. */
  imbalanceNotes: z.record(z.string(), z.string()),
  notes: z.string().optional(),
})

export type ScheduleMode = z.infer<typeof scheduleModeSchema>
export type TimeOfDay = z.infer<typeof timeOfDaySchema>
export type Side = z.infer<typeof sideSchema>
export type Settings = z.infer<typeof settingsSchema>
export type Session = z.infer<typeof sessionSchema>
export type SetLog = z.infer<typeof setLogSchema>
export type BodyWeight = z.infer<typeof bodyWeightSchema>
export type CheckIn = z.infer<typeof checkInSchema>
export type LowerBackFatigue = z.infer<typeof lowerBackSchema>
