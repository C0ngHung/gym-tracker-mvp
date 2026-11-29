import type { Exercise } from '@/types/exercise.types'
import { exercises } from './exercises'
import rawVideoLinks from './video-links.json'
import { videoLinksSchema, type VideoLink } from './video-links.schema'

// Validate at load: a malformed generated file should fail loudly, not render bad links.
const videoLinks = videoLinksSchema.parse(rawVideoLinks)

const exerciseById = new Map<string, Exercise>(exercises.map((exercise) => [exercise.id, exercise]))

export function getExercise(id: string): Exercise {
  const exercise = exerciseById.get(id)
  if (!exercise) throw new Error(`Unknown exercise: ${id}`)
  return exercise
}

export function getVideoLink(exerciseId: string): VideoLink {
  const link = videoLinks[exerciseId]
  if (!link) throw new Error(`No video link for exercise: ${exerciseId}`)
  return link
}

export { exercises }
