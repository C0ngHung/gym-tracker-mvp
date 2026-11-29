import { useLiveQuery } from 'dexie-react-hooks'
import { listBodyWeights } from '@/db/bodyWeights.repo'
import { evaluateWeightTrend, summarizeWeeks, type TrendEvaluation, type WeekSummary } from '@/domain/weight-trend'
import type { BodyWeight } from '@/types/log.schema'

export type WeightTrendData = {
  entries: BodyWeight[]
  weeks: WeekSummary[]
  evaluation: TrendEvaluation
}

/** Weigh-ins, weekly averages and the verdict. Computed inside the live query (no clock read in render). */
export function useWeightTrend(): WeightTrendData | undefined {
  return useLiveQuery(async () => {
    const entries = await listBodyWeights()
    return { entries, weeks: summarizeWeeks(entries), evaluation: evaluateWeightTrend(entries, new Date()) }
  }, [])
}
