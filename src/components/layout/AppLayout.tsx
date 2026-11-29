import { Outlet } from 'react-router'
import { UpdateBanner } from '@/features/pwa/UpdateBanner'
import { useStoragePersistence } from '@/features/storage/useStoragePersistence'
import { TabBar } from './TabBar'

export function AppLayout() {
  // Ask for persistent storage once, on first load.
  useStoragePersistence()

  return (
    <div className="min-h-dvh pt-[env(safe-area-inset-top)]">
      <main className="mx-auto w-full max-w-5xl px-4 pb-[calc(5rem+env(safe-area-inset-bottom))]">
        <UpdateBanner />
        <Outlet />
      </main>
      <TabBar />
    </div>
  )
}
