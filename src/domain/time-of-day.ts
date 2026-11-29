import { timeOfDayGuide } from '@/data/nutrition'
import { WARMUP_MINUTES } from '@/data/warmups'
import type { Range } from '@/types/exercise.types'
import type { TimeOfDay } from '@/types/log.schema'

/** Morning sessions stretch Block 1 to a full 15 minutes to lubricate the spine before Squat/RDL. */
export function warmupTargetMinutes(timeOfDay: TimeOfDay): Range {
  return timeOfDay === 'morning' ? WARMUP_MINUTES.morning : WARMUP_MINUTES.standard
}

/** Vietnamese cues for the Block 1 header (eat 30–45 min before / avoid late caffeine). */
export function timeOfDayCues(timeOfDay: TimeOfDay): readonly string[] {
  return timeOfDayGuide[timeOfDay].notesVi
}
