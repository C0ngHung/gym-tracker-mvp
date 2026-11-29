import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { countRows, deleteDatabase, expectNoHorizontalOverflow, putRows } from './helpers'

test.describe('Settings & backup', () => {
  test('settings persist across reloads and the page fits the viewport', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.getByRole('heading', { name: 'Cài đặt', level: 1 })).toBeVisible()

    await page.getByRole('radio', { name: 'Lịch linh hoạt' }).click()
    await page.getByRole('radiogroup', { name: 'Tay yếu hơn' }).getByRole('radio', { name: 'Trái' }).click()
    await expect(page.getByText('Không tập quá 2 ngày liên tiếp không nghỉ')).toBeVisible()

    await page.reload()
    await expect(page.getByRole('radio', { name: 'Lịch linh hoạt' })).toBeChecked()
    await expect(page.getByRole('radiogroup', { name: 'Tay yếu hơn' }).getByRole('radio', { name: 'Trái' })).toBeChecked()
    // Untouched weak leg keeps its default.
    await expect(page.getByRole('radiogroup', { name: 'Chân yếu hơn' }).getByRole('radio', { name: 'Phải' })).toBeChecked()

    await expectNoHorizontalOverflow(page)
  })

  test('export → wipe → import restores the data', async ({ page }, testInfo) => {
    await page.goto('/settings')
    await page.getByRole('radio', { name: 'Lịch linh hoạt' }).click()
    await expect(page.getByRole('radio', { name: 'Lịch linh hoạt' })).toBeChecked()

    // Existing data + no export yet → reminder is shown.
    await putRows(page, 'bodyWeights', [{ id: 'w1', date: '2026-11-24', kg: 59.8 }])
    await page.reload()
    await expect(page.getByText('Chưa sao lưu dữ liệu trong 7 ngày qua')).toBeVisible()

    // Export.
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(/^gym-backup-\d{4}-\d{2}-\d{2}\.json$/)
    const exportPath = testInfo.outputPath('backup.json')
    await download.saveAs(exportPath)
    const exported = JSON.parse(readFileSync(exportPath, 'utf8'))
    expect(exported).toMatchObject({ app: 'gym-tracker', schemaVersion: 1 })
    expect(exported.data.bodyWeights).toEqual([{ id: 'w1', date: '2026-11-24', kg: 59.8 }])
    expect(exported.data.settings[0]).toMatchObject({ scheduleMode: 'flexible' })

    // Export recorded → reminder gone.
    await expect(page.getByText('Chưa sao lưu dữ liệu trong 7 ngày qua')).toBeHidden()
    await expect(page.getByText(/Lần xuất gần nhất/)).toBeVisible()

    // Wipe everything, as if the browser cache were cleared.
    await deleteDatabase(page)
    await page.reload()
    await expect(page.getByRole('radio', { name: 'Lịch chuẩn' })).toBeChecked()
    expect(await countRows(page, 'bodyWeights')).toBe(0)

    // Import: preview first, nothing changes until confirmed.
    await page.getByLabel('Tệp sao lưu JSON').setInputFiles(exportPath)
    await expect(page.getByRole('group', { name: 'Xác nhận khôi phục' })).toContainText('1 lần cân')
    expect(await countRows(page, 'bodyWeights')).toBe(0)

    await page.getByRole('button', { name: 'Thay thế dữ liệu' }).click()
    await expect(page.getByText('Đã khôi phục dữ liệu')).toBeVisible()

    await page.reload()
    await expect(page.getByRole('radio', { name: 'Lịch linh hoạt' })).toBeChecked()
    expect(await countRows(page, 'bodyWeights')).toBe(1)
  })

  test('cancelling an import leaves data untouched; bad files show a Vietnamese error', async ({ page }, testInfo) => {
    await page.goto('/settings')
    await putRows(page, 'bodyWeights', [{ id: 'keep', date: '2026-11-25', kg: 60 }])

    const bad = testInfo.outputPath('bad.json')
    const { writeFileSync } = await import('node:fs')
    writeFileSync(bad, '{ not json')
    await page.getByLabel('Tệp sao lưu JSON').setInputFiles(bad)
    await expect(page.getByRole('alert')).toContainText('Tệp không phải JSON hợp lệ.')

    const foreign = testInfo.outputPath('foreign.json')
    writeFileSync(foreign, JSON.stringify({ app: 'other-app', schemaVersion: 1 }))
    await page.getByLabel('Tệp sao lưu JSON').setInputFiles(foreign)
    await expect(page.getByRole('alert')).toContainText('không phải tệp sao lưu của Gym Tracker')

    const valid = testInfo.outputPath('valid.json')
    writeFileSync(
      valid,
      JSON.stringify({
        app: 'gym-tracker',
        schemaVersion: 1,
        exportedAt: '2026-11-30T12:00:00.000Z',
        data: { settings: [], sessions: [], setLogs: [], bodyWeights: [], checkIns: [] },
      }),
    )
    await page.getByLabel('Tệp sao lưu JSON').setInputFiles(valid)
    await page.getByRole('button', { name: 'Hủy' }).click()
    await expect(page.getByRole('group', { name: 'Xác nhận khôi phục' })).toBeHidden()

    expect(await countRows(page, 'bodyWeights')).toBe(1)
  })
})
