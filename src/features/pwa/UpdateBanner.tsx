import { useLiveQuery } from 'dexie-react-hooks'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { db } from '@/db/db'

/**
 * Registers the service worker and offers an update. The new version is only ever applied on an
 * explicit tap, and the prompt is hidden while a workout is in progress — a reload mid-set would
 * be the worst possible moment.
 */
export function UpdateBanner() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()
  const activeSessions = useLiveQuery(() => db.sessions.where('status').equals('in_progress').count(), [], 0)

  if (!needRefresh || activeSessions > 0) return null

  return (
    <Banner tone="neutral" role="status" className="mb-4">
      <p className="font-semibold">Có bản cập nhật mới</p>
      <p className="text-on-surface-muted">Dữ liệu của bạn được giữ nguyên.</p>
      <Button variant="secondary" className="mt-2" onClick={() => void updateServiceWorker(true)}>
        Cập nhật ngay
      </Button>
    </Banner>
  )
}
