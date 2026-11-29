import { Outlet } from 'react-router'
import { cn } from '@/lib/cn'
import { UpdateBanner } from '@/features/pwa/UpdateBanner'
import { RestTimerBar } from '@/features/rest-timer/RestTimerBar'
import { useRestTimer } from '@/features/rest-timer/restTimerContext'
import { useStoragePersistence } from '@/features/storage/useStoragePersistence'
import { TabBar } from './TabBar'

export function AppLayout() {
  // Ask for persistent storage once, on first load.
  useStoragePersistence()
  const { timer } = useRestTimer()

  return (
    <div className="min-h-dvh pt-[env(safe-area-inset-top)]">
      <main
        className={cn(
          'mx-auto w-full max-w-5xl px-4',
          // Leave room for the tab bar, plus the rest-timer bar while one is showing.
          timer ? 'pb-[calc(10rem+env(safe-area-inset-bottom))]' : 'pb-[calc(5rem+env(safe-area-inset-bottom))]',
        )}
      >
        <UpdateBanner />
        <Outlet />
      </main>
      <RestTimerBar />
      <TabBar />
    </div>
  )
}
