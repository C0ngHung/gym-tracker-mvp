import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/db'
import { listCheckIns } from '@/db/checkIns.repo'
import { CORE_LIFTS, topSetsByExercise, type CoreLift, type TopSet } from '@/domain/core-lifts'
import { isCheckInDue } from '@/domain/check-in'
import { summarizeImbalance, type ImbalanceSummary } from '@/domain/imbalance'
import { unilateralExerciseIds } from '@/data/weak-side'
import type { CheckIn } from '@/types/log.schema'

export type CoreLiftSeries = { exerciseId: string; points: TopSet[] }

export type ReviewData = {
  coreLifts: { lift: CoreLift; series: CoreLiftSeries[] }[]
  imbalance: ImbalanceSummary[]
  checkIns: CheckIn[]
  checkInDue: boolean
}

/** Everything the review screen charts, computed from completed sessions only. */
export function useReviewData(): ReviewData | undefined {
  return useLiveQuery(async () => {
    const sessions = await db.sessions.where('status').equals('done').toArray()
    const exerciseIds = [...new Set([...CORE_LIFTS.flatMap((lift) => lift.exerciseIds), ...unilateralExerciseIds])]
    const logs = await db.setLogs.where('exerciseId').anyOf(exerciseIds).toArray()
    const checkIns = await listCheckIns()

    const firstSessionDate = sessions.map((session) => session.date).sort()[0]
    return {
      coreLifts: CORE_LIFTS.map((lift) => ({
        lift,
        series: lift.exerciseIds
          .map((exerciseId) => ({ exerciseId, points: topSetsByExercise(exerciseId, logs, sessions) }))
          .filter((series) => series.points.length > 0),
      })),
      imbalance: unilateralExerciseIds.map((id) => summarizeImbalance(id, logs, sessions)),
      checkIns,
      checkInDue: isCheckInDue({ lastCheckInDate: checkIns[0]?.date, firstSessionDate, now: new Date() }),
    }
  }, [])
}

/** Lightweight version for the Today screen's reminder. */
export function useCheckInDue(): boolean {
  return useLiveQuery(
    async () => {
      const [sessions, checkIns] = await Promise.all([db.sessions.where('status').equals('done').toArray(), listCheckIns()])
      return isCheckInDue({
        lastCheckInDate: checkIns[0]?.date,
        firstSessionDate: sessions.map((session) => session.date).sort()[0],
        now: new Date(),
      })
    },
    [],
    false,
  )
}
