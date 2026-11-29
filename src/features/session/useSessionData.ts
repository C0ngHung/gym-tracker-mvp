import { useLiveQuery } from 'dexie-react-hooks'
import { getSession } from '@/db/sessions.repo'
import { getSessionSetLogs } from '@/db/setLogs.repo'
import type { Session, SetLog } from '@/types/log.schema'

export type SessionData = { session: Session; setLogs: SetLog[] }

/** Live session + its logged sets. `undefined` while loading, `null` if the id does not exist. */
export function useSessionData(sessionId: string): SessionData | null | undefined {
  return useLiveQuery(async () => {
    const session = await getSession(sessionId)
    if (!session) return null
    return { session, setLogs: await getSessionSetLogs(sessionId) }
  }, [sessionId])
}
