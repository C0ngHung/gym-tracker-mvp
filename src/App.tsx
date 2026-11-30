import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { RestTimerProvider } from '@/features/rest-timer/RestTimerProvider'
import { SessionPage } from '@/routes/SessionPage'
import { TodayPage } from '@/routes/TodayPage'

// Today and the session runner are the gym-floor hot path and stay in the main bundle. The rest
// (charts, check-in form, backup/import) load on demand; the service worker precaches them all,
// so they still open offline.
const BodyPage = lazy(() => import('@/routes/BodyPage').then((module) => ({ default: module.BodyPage })))
const PreviewPage = lazy(() => import('@/routes/PreviewPage').then((module) => ({ default: module.PreviewPage })))
const ReviewPage = lazy(() => import('@/routes/ReviewPage').then((module) => ({ default: module.ReviewPage })))
const SettingsPage = lazy(() => import('@/routes/SettingsPage').then((module) => ({ default: module.SettingsPage })))
const UiPreview = import.meta.env.DEV
  ? lazy(() => import('@/dev/UiPreview').then((module) => ({ default: module.UiPreview })))
  : null

export default function App() {
  return (
    <RestTimerProvider>
      <BrowserRouter>
        <Suspense fallback={null}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<TodayPage />} />
              <Route path="session/:id" element={<SessionPage />} />
              <Route path="preview/:templateId" element={<PreviewPage />} />
              <Route path="body" element={<BodyPage />} />
              <Route path="review" element={<ReviewPage />} />
              <Route path="settings" element={<SettingsPage />} />
              {UiPreview ? <Route path="dev/ui" element={<UiPreview />} /> : null}
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </RestTimerProvider>
  )
}
