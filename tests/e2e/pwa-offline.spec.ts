import { expect, test } from '@playwright/test'

// The only spec that lets the service worker run (the default config blocks it for determinism).
test.use({ serviceWorkers: 'allow' })

const MONDAY = new Date('2026-11-30T18:00:00')

test.describe('PWA', () => {
  test('manifest is installable-shaped and every icon resolves', async ({ page, request }) => {
    await page.goto('/')
    const href = await page.locator('link[rel="manifest"]').getAttribute('href')
    expect(href).toBeTruthy()

    const manifest = await (await request.get(href as string)).json()
    expect(manifest).toMatchObject({ lang: 'vi', display: 'standalone', start_url: '/', scope: '/' })
    expect(manifest.name).toBeTruthy()
    const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes)
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']))
    expect(manifest.icons.some((icon: { purpose?: string }) => icon.purpose === 'maskable')).toBe(true)
    for (const icon of manifest.icons as { src: string }[]) {
      const response = await request.get(new URL(icon.src, page.url()).toString())
      expect(response.ok(), icon.src).toBe(true)
    }
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1)
  })

  test('works offline: reloading a deep link and opening other tabs still serves the app', async ({ page, context }) => {
    await page.clock.install({ time: MONDAY })
    await page.goto('/')

    // Wait for the service worker to take control and the precache to fill.
    await page.evaluate(() => navigator.serviceWorker.ready)
    await expect
      .poll(
        () =>
          page.evaluate(async () => {
            const names = await caches.keys()
            const counts = await Promise.all(names.map(async (name) => (await (await caches.open(name)).keys()).length))
            return counts.reduce((sum, count) => sum + count, 0)
          }),
        { message: 'precache never filled', timeout: 20_000 },
      )
      .toBeGreaterThan(20)

    await page.getByRole('button', { name: 'Bắt đầu Upper A' }).click()
    await expect(page).toHaveURL(/\/session\//)
    const sessionUrl = page.url()

    await context.setOffline(true)

    // Hard reload of the deep link: only the precached shell + IndexedDB can serve this.
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Buổi 1 — Upper A', level: 1 })).toBeVisible()
    expect(page.url()).toBe(sessionUrl)

    // Lazy-loaded routes are precached too, even when opened by a fresh offline navigation.
    await page.goto('/body')
    await expect(page.getByRole('heading', { name: 'Cân nặng & Dinh dưỡng', level: 1 })).toBeVisible()
    await page.goto('/review')
    await expect(page.getByRole('heading', { name: 'Đánh giá 2–4 tuần', level: 1 })).toBeVisible()
    await page.goto('/settings')
    await expect(page.getByRole('heading', { name: 'Cài đặt', level: 1 })).toBeVisible()

    // And logging still works with no network (it is all local).
    await page.goto(sessionUrl)
    await page.getByRole('radio', { name: 'Tạ chính' }).click()
    const set1 = page.getByRole('group', { name: 'Incline Dumbbell Press' }).getByRole('group', { name: 'Hiệp 1' })
    await set1.getByLabel('Tạ mỗi bên (kg)', { exact: true }).fill('25')
    await set1.getByLabel('Reps', { exact: true }).fill('9')
    await set1.getByRole('button', { name: 'Hoàn thành hiệp' }).click()
    await expect(page.getByRole('group', { name: 'Incline Dumbbell Press' })).toContainText('Hiệp 1 · 25 kg × 9')
  })
})
