import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { putRows } from './helpers'
import { seedDoneSession } from './seed'

const MONDAY = new Date('2026-11-30T18:00:00')
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

/** Scans the current page against WCAG 2.0/2.1 A + AA (includes colour contrast). */
async function expectAccessible(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  const summary = violations.map(
    (violation) =>
      `${violation.id} (${violation.impact}): ${violation.help}\n` +
      violation.nodes.slice(0, 3).map((node) => `    ${node.target.join(' ')} — ${node.failureSummary?.split('\n')[1] ?? ''}`).join('\n'),
  )
  expect(summary, `${label}: accessibility violations`).toEqual([])
}

async function seedData(page: Page) {
  await page.clock.install({ time: MONDAY })
  await page.goto('/settings')
  await putRows(page, 'bodyWeights', [
    { id: 'w1', date: '2026-11-16', kg: 60 },
    { id: 'w2', date: '2026-11-18', kg: 60.1 },
    { id: 'w3', date: '2026-11-20', kg: 60 },
    { id: 'w4', date: '2026-11-23', kg: 60.3 },
    { id: 'w5', date: '2026-11-25', kg: 60.3 },
    { id: 'w6', date: '2026-11-27', kg: 60.4 },
  ])
  await seedDoneSession(page, {
    id: 'prev',
    templateId: 'upper-a',
    date: '2026-11-23',
    sets: [{ exerciseId: 'incline-db-press', kg: [27.5, 27.5, 27.5, 25], reps: [10, 10, 10, 8], rir: 2 }],
  })
}

test.describe('Accessibility (axe, WCAG 2.1 AA)', () => {
  test('Today, Settings, Body and Review', async ({ page }) => {
    await seedData(page)

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Hôm nay', level: 1 })).toBeVisible()
    await expectAccessible(page, 'Today')

    await page.goto('/settings')
    await expect(page.getByRole('heading', { name: 'Cài đặt', level: 1 })).toBeVisible()
    await expectAccessible(page, 'Settings')

    await page.goto('/body')
    await expect(page.getByRole('img', { name: /Biểu đồ cân nặng/ })).toBeVisible()
    await expectAccessible(page, 'Body')

    await page.goto('/review')
    await expect(page.getByRole('img', { name: /Biểu đồ Incline DB Press/ })).toBeVisible()
    await expectAccessible(page, 'Review')
  })

  test('session runner: all three blocks, an active set, a rest timer and a safety warning', async ({ page }) => {
    await seedData(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Bắt đầu Upper A' }).click()

    await expect(page.getByRole('heading', { name: 'Khởi động & mở khớp' })).toBeVisible()
    await expectAccessible(page, 'Block 1')

    await page.getByRole('radio', { name: 'Tạ chính' }).click()
    const incline = page.getByRole('group', { name: 'Incline Dumbbell Press' })
    await incline.getByRole('button', { name: 'Hoàn thành hiệp' }).click() // starts the rest timer bar
    await expect(page.getByRole('timer', { name: /Nghỉ/ })).toBeVisible()
    await expectAccessible(page, 'Block 2 (rest timer showing)')

    await page.getByRole('radio', { name: 'Cardio' }).click()
    await expectAccessible(page, 'Block 3')
  })

  test('Upper B with the Dips safety warning', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-03T18:00:00') }) // Thursday: Upper B
    await page.goto('/')
    await page.getByRole('button', { name: 'Bắt đầu Upper B' }).click()
    await page.getByRole('radio', { name: 'Tạ chính' }).click()
    await page.getByRole('radio', { name: /Weighted Dips/ }).click()
    await expect(page.getByText('Cẩn thận xương ức và khớp vai')).toBeVisible()
    await expectAccessible(page, 'Upper B with Dips warning')
  })
})
