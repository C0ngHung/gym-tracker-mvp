import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { startSession } from '@/db/sessions.repo'
import type { SessionTemplateId } from '@/types/exercise.types'
import type { TimeOfDay } from '@/types/log.schema'

/** Creates the session and opens the runner. */
export function useStartSession() {
  const navigate = useNavigate()
  return useCallback(
    async (templateId: SessionTemplateId, timeOfDay: TimeOfDay) => {
      const session = await startSession({ templateId, timeOfDay })
      await navigate(`/session/${session.id}`)
    },
    [navigate],
  )
}
