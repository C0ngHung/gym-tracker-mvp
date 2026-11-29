import type { Page } from '@playwright/test'
import { putRows } from './helpers'

type SeedSet = { exerciseId: string; kg: number[]; reps: number[]; rir: number }

/** A finished session plus its logged working sets, written straight into IndexedDB. */
export async function seedDoneSession(
  page: Page,
  options: { id: string; templateId: string; date: string; sets: SeedSet[] },
): Promise<void> {
  const startedAt = `${options.date}T11:00:00.000Z`
  await putRows(page, 'sessions', [
    {
      id: options.id,
      templateId: options.templateId,
      date: options.date,
      startedAt,
      finishedAt: `${options.date}T12:40:00.000Z`,
      status: 'done',
      timeOfDay: 'evening',
      warmupChecked: [],
      variantChoices: {},
    },
  ])
  const logs = options.sets.flatMap((set) =>
    set.kg.map((kg, setIndex) => ({
      id: `${options.id}-${set.exerciseId}-${setIndex}`,
      sessionId: options.id,
      exerciseId: set.exerciseId,
      setIndex,
      kg,
      reps: set.reps[setIndex] ?? 0,
      rir: set.rir,
      completedAt: `${options.date}T11:${String(10 + setIndex).padStart(2, '0')}:00.000Z`,
    })),
  )
  await putRows(page, 'setLogs', logs)
}

export async function seedSettings(page: Page, overrides: Record<string, unknown>): Promise<void> {
  await putRows(page, 'settings', [
    { id: 'app', scheduleMode: 'standard', defaultTimeOfDay: 'evening', weakArm: 'right', weakLeg: 'right', ...overrides },
  ])
}
