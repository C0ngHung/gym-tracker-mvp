import { expect, test, type Page } from '@playwright/test'
import { expectNoHorizontalOverflow, putRows } from './helpers'
import { seedDoneSession } from './seed'

const WEDNESDAY = new Date('2026-12-02T08:00:00') // week of Mon 30 Nov

const weights = (entries: [string, number][]) => entries.map(([date, kg], index) => ({ id: `w-${date}-${index}`, date, kg }))

/** Three weigh-ins in each of the two previous weeks (Mon/Wed/Fri). */
const weeks = {
  w16: (kg: number) => weights([['2026-11-16', kg], ['2026-11-18', kg], ['2026-11-20', kg]]),
  w23: (kg: number) => weights([['2026-11-23', kg], ['2026-11-25', kg], ['2026-11-27', kg]]),
}

async function openBody(page: Page, rows: ReturnType<typeof weights>) {
  await page.clock.install({ time: WEDNESDAY })
  await page.goto('/settings') // opens the database
  if (rows.length > 0) await putRows(page, 'bodyWeights', rows)
  await page.goto('/body')
  await expect(page.getByRole('heading', { name: 'Cân nặng & Dinh dưỡng', level: 1 })).toBeVisible()
}

test.describe('Body weight', () => {
  test('logs a weigh-in, replaces the same day, and tracks weigh-ins needed this week', async ({ page }) => {
    await openBody(page, [...weeks.w16(60), ...weeks.w23(60.25), ...weights([['2026-11-30', 60.4]])])

    await expect(page.getByText('Đúng nhịp +0.25 kg/tuần')).toBeVisible()
    await expect(page.getByText('Tuần này: 1/3 lần cân — cân thêm 2 lần để có khuyến nghị.')).toBeVisible()
    await expectNoHorizontalOverflow(page)

    // The stepper starts from the latest reading (60.4), the date from today.
    const kg = page.getByLabel('Cân nặng (kg)', { exact: true })
    await expect(kg).toHaveValue('60.4')
    await expect(page.getByLabel('Ngày cân')).toHaveValue('2026-12-02')

    await kg.fill('60.6')
    await page.getByRole('button', { name: 'Lưu cân nặng' }).click()
    await expect(page.getByText('Đã lưu 60.6 kg cho ngày 02/12/2026.')).toBeVisible()
    await expect(page.getByText('Tuần này: 2/3 lần cân')).toBeVisible()

    // Same date again replaces rather than duplicates.
    await kg.fill('60.7')
    await page.getByRole('button', { name: 'Lưu cân nặng' }).click()
    await expect(page.getByText('Tuần này: 2/3 lần cân')).toBeVisible()
    const history = page.getByRole('heading', { name: 'Lần cân gần đây' }).locator('..')
    await expect(history.getByText('60.7 kg')).toBeVisible()
    await expect(history.getByText('60.6 kg')).toHaveCount(0)

    // Two-step delete.
    await page.getByRole('button', { name: 'Xóa lần cân ngày 02/12/2026' }).click()
    await page.getByRole('button', { name: 'Xóa', exact: true }).click()
    await expect(page.getByText('Tuần này: 1/3 lần cân')).toBeVisible()
  })

  test('a jump from a sparse week never produces a calorie recommendation', async ({ page }) => {
    // Last week has only 2 weigh-ins, even though it "jumped" 1.5 kg.
    await openBody(page, [...weeks.w16(60), ...weights([['2026-11-23', 61.5], ['2026-11-25', 61.5]])])

    await expect(page.getByText('Cần thêm tuần để so sánh')).toBeVisible()
    await expect(page.getByText(/giảm nhẹ 150/)).toHaveCount(0)
    await expect(page.getByText(/150–200/)).toHaveCount(0)
    await expect(page.getByText('chưa đủ dữ liệu')).toBeVisible() // the sparse week is flagged in the table
  })

  test('recommends -150 kcal when a qualified week gains more than 0.5 kg', async ({ page }) => {
    await openBody(page, [...weeks.w16(60), ...weeks.w23(60.7)])
    await expect(page.getByText('Tăng nhanh +0.7 kg/tuần')).toBeVisible()
    await expect(page.getByText('Vượt 0.5 kg/tuần: giảm nhẹ 150 kcal/ngày.')).toBeVisible()
  })

  test('shows the nutrition reference and the mineral reminder', async ({ page }) => {
    await openBody(page, [])
    await expect(page.getByText('1541 kcal')).toBeVisible()
    await expect(page.getByText('2400–2600 kcal/ngày')).toBeVisible()
    await expect(page.getByText('110–130 g/ngày')).toBeVisible()
    await expect(page.getByText('3.45 kg', { exact: false }).first()).toBeVisible()
    await expect(page.getByText('Không cắt sữa/chế phẩm từ sữa.')).toBeVisible()
    await expect(page.getByText('Chưa có lần cân nào.')).toBeVisible()
  })
})

test.describe('2–4 week review', () => {
  async function seedProgress(page: Page) {
    await page.clock.install({ time: WEDNESDAY })
    await page.goto('/settings')
    for (const [id, date, kg, reps] of [
      ['s1', '2026-11-09', 25, 10],
      ['s2', '2026-11-16', 27.5, 9],
      ['s3', '2026-11-23', 27.5, 10],
    ] as const) {
      await seedDoneSession(page, {
        id,
        templateId: 'upper-a',
        date,
        sets: [{ exerciseId: 'incline-db-press', kg: [kg, kg - 2.5], reps: [reps, reps - 1], rir: 2 }],
      })
    }
    // Left/right on Bulgarian Split Squat at the same load: left is 1 rep weaker.
    await seedDoneSession(page, { id: 'lower', templateId: 'lower-a', date: '2026-11-24', sets: [] })
    await putRows(page, 'setLogs', [
      { id: 'bl0', sessionId: 'lower', exerciseId: 'bulgarian-split-squat', setIndex: 0, side: 'left', kg: 10, reps: 9, rir: 1, completedAt: '2026-11-24T11:10:00.000Z' },
      { id: 'br0', sessionId: 'lower', exerciseId: 'bulgarian-split-squat', setIndex: 0, side: 'right', kg: 10, reps: 10, rir: 1, completedAt: '2026-11-24T11:11:00.000Z' },
    ])
  }

  test('charts core lifts, summarises left/right, and prompts a check-in after 14 days', async ({ page }) => {
    await seedProgress(page)
    await page.goto('/review')
    await expect(page.getByRole('heading', { name: 'Đánh giá 2–4 tuần', level: 1 })).toBeVisible()

    // Core lift chart + the best set of each session.
    await expect(page.getByRole('img', { name: /Biểu đồ Incline DB Press/ })).toBeVisible()
    await expect(page.getByRole('list', { name: 'Các buổi gần đây của Incline DB Press' })).toContainText('27.5 kg × 10')
    await expect(page.getByRole('heading', { name: 'Weighted Pull-up' })).toBeVisible()
    await expect(page.getByText('Chưa có buổi tập hoàn thành nào với bài này.').first()).toBeVisible()

    // Left vs right at the same load.
    await expect(page.getByText('Bên trái yếu hơn ~1 rep (10%).')).toBeVisible()
    await expectNoHorizontalOverflow(page)

    // 14+ days since training began, no check-in yet.
    await expect(page.getByText('Đến lúc check-in 14 ngày')).toBeVisible()
  })

  test('check-in needs both ratings, saves, shows in history and clears the reminder', async ({ page }) => {
    await seedProgress(page)
    await page.goto('/review')

    await page.getByRole('button', { name: 'Lưu check-in' }).click()
    await expect(page.getByRole('alert')).toContainText('Hãy chấm cảm nhận ngực cho cả hai bài')

    await page.getByRole('radiogroup', { name: 'Cảm nhận ngực — Incline DB Press' }).getByRole('radio', { name: '4' }).click()
    await page.getByRole('radiogroup', { name: 'Cảm nhận ngực — Ép cáp (Cable Fly)' }).getByRole('radio', { name: '3' }).click()
    await page.getByRole('checkbox', { name: 'Bị cấn vai trước' }).last().click()
    await page.getByRole('radiogroup', { name: 'Lưng dưới sau Lower B' }).getByRole('radio', { name: 'Hơi mỏi' }).click()
    await page.getByLabel('Bulgarian Split Squat').fill('chân trái yếu hơn')
    await page.getByRole('button', { name: 'Lưu check-in' }).click()

    await expect(page.getByText('Đã lưu check-in.')).toBeVisible()
    const history = page.getByRole('heading', { name: 'Lịch sử check-in' }).locator('..')
    await expect(history).toContainText('Incline DB: 4/5')
    await expect(history).toContainText('Ép cáp: 3/5, cấn vai trước')
    await expect(history).toContainText('Lower B hơi mỏi')
    await expect(history).toContainText('Bulgarian Split Squat: chân trái yếu hơn')
    await expect(page.getByText('Đến lúc check-in 14 ngày')).toBeHidden()
    // The manual note also surfaces next to the automatic left/right stats.
    await expect(page.getByText('Ghi chú: chân trái yếu hơn')).toBeVisible()
  })

  test('Today links to the review when a check-in is due', async ({ page }) => {
    await seedProgress(page)
    await page.goto('/')
    await expect(page.getByText('Đến lúc check-in 14 ngày')).toBeVisible()
    await page.getByRole('link', { name: 'Mở Đánh giá' }).click()
    await expect(page).toHaveURL(/\/review$/)
  })
})
