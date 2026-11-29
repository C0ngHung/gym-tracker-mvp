import type { Session, SetLog } from '@/types/log.schema'

export type ImbalanceRow = {
  sessionId: string
  date: string
  leftAvgReps: number
  rightAvgReps: number
  /** right − left, in reps. Positive: left is the weaker side. */
  diffReps: number
  /** Same-load left/right set pairs compared. */
  pairs: number
}

export type ImbalanceSummary = {
  exerciseId: string
  /** Most recent sessions first, at most `limit`. */
  rows: ImbalanceRow[]
  /** Average right − left over those rows; null when nothing was comparable. */
  meanDiffReps: number | null
  weakerSide: 'left' | 'right' | null
  /** |difference| as % of the stronger side's reps. */
  percent: number | null
  /** Sessions skipped because left and right used different loads. */
  skippedDifferentLoad: number
}

const round1 = (value: number) => Math.round(value * 10) / 10

/**
 * Left vs right on a unilateral lift, compared reps at the SAME load (set by set). Sessions where
 * the two sides used different weights are not comparable and are counted as skipped.
 */
export function summarizeImbalance(
  exerciseId: string,
  logs: readonly SetLog[],
  sessions: readonly Pick<Session, 'id' | 'date' | 'status'>[],
  limit = 4,
): ImbalanceSummary {
  const done = sessions.filter((session) => session.status === 'done').sort((a, b) => b.date.localeCompare(a.date))
  const rows: ImbalanceRow[] = []
  let skippedDifferentLoad = 0

  for (const session of done) {
    if (rows.length >= limit) break
    const own = logs.filter((log) => log.sessionId === session.id && log.exerciseId === exerciseId)
    const setIndexes = [...new Set(own.map((log) => log.setIndex))]
    const pairs = setIndexes.flatMap((setIndex) => {
      const left = own.find((log) => log.setIndex === setIndex && log.side === 'left')
      const right = own.find((log) => log.setIndex === setIndex && log.side === 'right')
      return left && right ? [{ left, right }] : []
    })
    if (pairs.length === 0) continue

    const comparable = pairs.filter(({ left, right }) => left.kg === right.kg)
    if (comparable.length === 0) {
      skippedDifferentLoad++
      continue
    }
    const leftAvg = comparable.reduce((sum, pair) => sum + pair.left.reps, 0) / comparable.length
    const rightAvg = comparable.reduce((sum, pair) => sum + pair.right.reps, 0) / comparable.length
    rows.push({
      sessionId: session.id,
      date: session.date,
      leftAvgReps: round1(leftAvg),
      rightAvgReps: round1(rightAvg),
      diffReps: round1(rightAvg - leftAvg),
      pairs: comparable.length,
    })
  }

  if (rows.length === 0) {
    return { exerciseId, rows, meanDiffReps: null, weakerSide: null, percent: null, skippedDifferentLoad }
  }

  const meanDiff = rows.reduce((sum, row) => sum + row.diffReps, 0) / rows.length
  const meanLeft = rows.reduce((sum, row) => sum + row.leftAvgReps, 0) / rows.length
  const meanRight = rows.reduce((sum, row) => sum + row.rightAvgReps, 0) / rows.length
  const stronger = Math.max(meanLeft, meanRight)
  return {
    exerciseId,
    rows,
    meanDiffReps: round1(meanDiff),
    weakerSide: meanDiff === 0 ? null : meanDiff > 0 ? 'left' : 'right',
    percent: stronger === 0 ? 0 : Math.round((Math.abs(meanDiff) / stronger) * 100),
    skippedDifferentLoad,
  }
}
