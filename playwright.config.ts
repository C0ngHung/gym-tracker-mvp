import { defineConfig } from '@playwright/test'

const PORT = 4173

const mobile = (width: number, height: number) => ({
  viewport: { width, height },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 3,
})

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Deterministic by default; the offline test opts back in.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'mobile-375', use: mobile(375, 667) },
    { name: 'mobile-390', use: mobile(390, 844) },
    { name: 'mobile-430', use: mobile(430, 932) },
  ],
  // Production build + preview: the same artifact Vercel serves (includes the PWA service worker).
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
})
