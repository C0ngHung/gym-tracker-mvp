import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { UiPreview } from '@/dev/UiPreview'
import { RestTimerProvider } from '@/features/rest-timer/RestTimerProvider'
import { BodyPage } from '@/routes/BodyPage'
import { ReviewPage } from '@/routes/ReviewPage'
import { SessionPage } from '@/routes/SessionPage'
import { SettingsPage } from '@/routes/SettingsPage'
import { TodayPage } from '@/routes/TodayPage'

export default function App() {
  return (
    <RestTimerProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<TodayPage />} />
            <Route path="session/:id" element={<SessionPage />} />
            <Route path="body" element={<BodyPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="settings" element={<SettingsPage />} />
            {import.meta.env.DEV ? <Route path="dev/ui" element={<UiPreview />} /> : null}
          </Route>
        </Routes>
      </BrowserRouter>
    </RestTimerProvider>
  )
}
