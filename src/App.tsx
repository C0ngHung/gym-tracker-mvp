import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { UiPreview } from '@/dev/UiPreview'
import { BodyPage } from '@/routes/BodyPage'
import { ReviewPage } from '@/routes/ReviewPage'
import { SettingsPage } from '@/routes/SettingsPage'
import { TodayPage } from '@/routes/TodayPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<TodayPage />} />
          <Route path="body" element={<BodyPage />} />
          <Route path="review" element={<ReviewPage />} />
          <Route path="settings" element={<SettingsPage />} />
          {import.meta.env.DEV ? <Route path="dev/ui" element={<UiPreview />} /> : null}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
