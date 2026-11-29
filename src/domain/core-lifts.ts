import type { Session, SetLog } from '@/types/log.schema'

export type CoreLift = {
  id: string
  labelVi: string
  /** Variants charted as separate series (e.g. Back Squat and Hack Squat are not mixed). */
  exerciseIds: readonly string[]
}

/** The pillar lifts tracked in the 2–4 week review. */
export const CORE_LIFTS: readonly CoreLift[] = [
  { id: 'incline-db-press', labelVi: 'Incline DB Press', exerciseIds: ['incline-db-press'] },
  { id: 'weighted-pull-up', labelVi: 'Weighted Pull-up', exerciseIds: ['weighted-pull-up'] },
  { id: 'squat', labelVi: 'Squat / Hack Squat', exerciseIds: ['barbell-back-squat', 'hack-squat'] },
  { id: 'rdl', labelVi: 'RDL', exerciseIds: ['dumbbell-rdl', 'barbell-rdl'] },
]

export type TopSet = { sessionId: string; date: string; kg: number; reps: number }

/**
 * Best set of each COMPLETED session for one exercise: heaviest load, ties broken by reps.
 * Oldest first. Unfinished sessions are ignored.
 */
export function topSetsByExercise(
  exerciseId: string,
  logs: readonly SetLog[],
  sessions: readonly Pick<Session, 'id' | 'date' | 'status'>[],
): TopSet[] {
  const done = new Map(sessions.filter((session) => session.status === 'done').map((session) => [session.id, session]))
  const best = new Map<string, TopSet>()

  for (const log of logs) {
    if (log.exerciseId !== exerciseId) continue
    const session = done.get(log.sessionId)
    if (!session) continue
    const current = best.get(log.sessionId)
    if (!current || log.kg > current.kg || (log.kg === current.kg && log.reps > current.reps)) {
      best.set(log.sessionId, { sessionId: log.sessionId, date: session.date, kg: log.kg, reps: log.reps })
    }
  }
  return [...best.values()].sort((a, b) => a.date.localeCompare(b.date))
}

/** Bodyweight lifts at 0 kg added chart reps instead (a flat kg line says nothing). */
export function chartMetric(points: readonly TopSet[]): 'kg' | 'reps' {
  return points.some((point) => point.kg > 0) ? 'kg' : 'reps'
}
