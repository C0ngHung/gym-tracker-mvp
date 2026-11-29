import { expect, test } from '@playwright/test'
import { expectInputsNotClipped, expectNoHorizontalOverflow } from './helpers'
import { seedDoneSession, seedSettings } from './seed'

const MONDAY = new Date('2026-11-30T18:00:00') // standard schedule: Upper A
const TUESDAY = new Date('2026-12-01T18:00:00') // standard schedule: Lower A
const WEDNESDAY = new Date('2026-12-02T18:00:00')

test.describe('Session runner — Upper A', () => {
  test('prefills from last session, controls the rest timer, and ends the superset without a final timer', async ({ page }) => {
    await page.clock.install({ time: MONDAY })
    await page.goto('/settings') // opens the database
    await seedDoneSession(page, {
      id: 'prev-upper-a',
      templateId: 'upper-a',
      date: '2026-11-23',
      sets: [
        { exerciseId: 'incline-db-press', kg: [27.5, 27.5, 27.5, 25], reps: [10, 10, 10, 8], rir: 2 },
        { exerciseId: 'overhead-cable-tricep-extension', kg: [20, 20, 20], reps: [12, 12, 12], rir: 1 },
        { exerciseId: 'hammer-curl', kg: [12, 12, 12], reps: [12, 12, 12], rir: 1 },
      ],
    })

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Buổi 1 — Upper A' })).toBeVisible()
    await page.getByRole('button', { name: 'Bắt đầu Upper A' }).click()
    await expect(page).toHaveURL(/\/session\//)

    // Block 1: checklist, with the morning/evening toggle.
    await expect(page.getByRole('heading', { name: 'Khởi động & mở khớp' })).toBeVisible()
    await expect(page.getByText('Tránh caffeine quá trễ.')).toBeVisible()
    await expectNoHorizontalOverflow(page) // Block 1
    await page.getByRole('radio', { name: 'Sáng sớm' }).click()
    await expect(page.getByText(/Ăn nhẹ dễ tiêu trước tập 30–45 phút/)).toBeVisible()
    await expect(page.getByText('15 phút', { exact: true })).toBeVisible()
    const thoracic = page.getByRole('checkbox', { name: /Thoracic Extension/ })
    await thoracic.click()
    await expect(thoracic).toBeChecked()
    await page.getByRole('button', { name: 'Sang Block 2 — Tạ chính' }).click()

    // Block 2 — double progression + previous-session summary.
    const incline = page.getByRole('group', { name: 'Incline Dumbbell Press' })
    await expect(incline).toContainText('Lần trước: 27.5×10 · 27.5×10 · 27.5×10 · 25×8')
    await expect(incline).toContainText('Thử: +1–2 kg/bên → 28.5–29.5 kg')
    await expectNoHorizontalOverflow(page)

    const set1 = incline.getByRole('group', { name: 'Hiệp 1' })
    await expect(set1.getByLabel('Tạ mỗi bên (kg)', { exact: true })).toHaveValue('27.5')
    await expect(set1.getByLabel('Reps', { exact: true })).toHaveValue('10')
    await expectInputsNotClipped(set1) // 27.5 / 10 / 2 must be fully visible at every phone width

    // Log set 1 heavier than last time…
    await set1.getByLabel('Tạ mỗi bên (kg)', { exact: true }).fill('30')
    await set1.getByRole('button', { name: 'Hoàn thành hiệp' }).click()
    await expect(incline).toContainText('Hiệp 1 · 30 kg × 10 · RIR 2')

    // …set 2 still prefills from LAST SESSION (27.5), not from today's set 1 (30).
    const set2 = incline.getByRole('group', { name: 'Hiệp 2' })
    await expect(set2.getByLabel('Tạ mỗi bên (kg)', { exact: true })).toHaveValue('27.5')

    // Rest timer: starts at the lower bound (2.5–3p → 2:30), ±15s, expiry, skip.
    const restTimer = page.getByRole('timer', { name: 'Nghỉ · Incline Dumbbell Press' })
    await expect(restTimer).toContainText(/2:(30|29)/)
    await page.getByRole('button', { name: '+15s' }).click()
    await expect(restTimer).toContainText(/2:4[3-5]/)
    await page.getByRole('button', { name: '−15s' }).click()
    await expect(restTimer).toContainText(/2:(29|30|31|28)/)
    await page.clock.fastForward('03:00')
    await expect(page.getByText(/Hết giờ nghỉ · quá \d+s/)).toBeVisible()
    await page.getByRole('button', { name: 'Bỏ qua' }).click()
    await expect(page.getByRole('timer', { name: /Nghỉ/ })).toBeHidden()

    // Superset 7A/7B: 45s after 7A, 75s after 7B, and nothing after the final 7B set.
    const superset = page.getByRole('group', { name: 'Superset 7A và 7B' })
    const completeNext = () => superset.getByRole('button', { name: 'Hoàn thành hiệp' }).click()
    await expect(superset).toContainText('Tiếp theo: 7A · hiệp 1')
    await expectInputsNotClipped(superset) // 20 kg / 12 reps in the nested editor

    await completeNext() // 7A #1
    await expect(page.getByRole('timer', { name: /Nghỉ · Overhead Cable Tricep Extension/ })).toContainText(/0:4[45]/)
    await expect(superset).toContainText('Tiếp theo: 7B · hiệp 1')

    await completeNext() // 7B #1
    await expect(page.getByRole('timer', { name: /Nghỉ · Hammer Curl/ })).toContainText(/1:1[45]/)
    await expect(superset).toContainText('Tiếp theo: 7A · hiệp 2')

    await completeNext() // 7A #2
    await completeNext() // 7B #2
    await completeNext() // 7A #3 — still rests 45s: 7B #3 is yet to come
    await expect(page.getByRole('timer', { name: /Nghỉ · Overhead Cable Tricep Extension/ })).toBeVisible()
    await page.getByRole('button', { name: 'Bỏ qua' }).click()

    await completeNext() // 7B #3 — the cycle ends, no "repeat 7A" timer
    await expect(superset).toContainText('Hoàn thành superset')
    await expect(page.getByRole('timer', { name: /Nghỉ/ })).toBeHidden()

    // Block 3 → finish → back on Today, marked done.
    await page.getByRole('radio', { name: 'Cardio' }).click()
    await expect(page.getByText('Khuyến nghị buổi này')).toBeVisible()
    await expect(page.getByText(/120–138/)).toBeVisible()
    await expectNoHorizontalOverflow(page)
    await page.getByRole('button', { name: 'Kết thúc buổi tập' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByText('✓ Đã tập xong hôm nay')).toBeVisible()
  })

  test('progress and the running rest timer survive a reload', async ({ page }) => {
    await page.clock.install({ time: MONDAY })
    await page.goto('/')
    await page.getByRole('button', { name: 'Bắt đầu Upper A' }).click()
    await page.getByRole('radio', { name: 'Tạ chính' }).click()

    const incline = page.getByRole('group', { name: 'Incline Dumbbell Press' })
    const set1 = incline.getByRole('group', { name: 'Hiệp 1' })
    await set1.getByLabel('Tạ mỗi bên (kg)', { exact: true }).fill('25')
    await set1.getByLabel('Reps', { exact: true }).fill('9')
    await set1.getByRole('button', { name: 'Hoàn thành hiệp' }).click()
    await expect(incline).toContainText('Hiệp 1 · 25 kg × 9 · RIR 2')

    await page.reload()
    // Resumes straight on the lifts, with the set intact and the countdown restored.
    await expect(page.getByRole('group', { name: 'Incline Dumbbell Press' })).toContainText('Hiệp 1 · 25 kg × 9 · RIR 2')
    await expect(page.getByRole('timer', { name: 'Nghỉ · Incline Dumbbell Press' })).toBeVisible()

    // Editing a completed set keeps its values and does not start a new timer.
    await page.getByRole('button', { name: 'Bỏ qua' }).click()
    await page.getByRole('button', { name: 'Sửa Hiệp 1' }).click()
    const editor = page.getByRole('group', { name: 'Sửa Hiệp 1' })
    await expect(editor.getByLabel('Tạ mỗi bên (kg)', { exact: true })).toHaveValue('25')
    await editor.getByLabel('Reps', { exact: true }).fill('10')
    await editor.getByRole('button', { name: 'Lưu thay đổi' }).click()
    await expect(page.getByRole('group', { name: 'Incline Dumbbell Press' })).toContainText('Hiệp 1 · 25 kg × 10 · RIR 2')
    await expect(page.getByRole('timer', { name: /Nghỉ/ })).toBeHidden()
  })
})

test.describe('Session runner — Lower A', () => {
  test('unilateral lift: weak side first, rest timer only after BOTH sides; variant switcher', async ({ page }) => {
    await page.clock.install({ time: TUESDAY })
    await page.goto('/settings')
    await seedSettings(page, { weakLeg: 'left' })

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Buổi 2 — Lower A' })).toBeVisible()
    await page.getByRole('button', { name: 'Bắt đầu Lower A' }).click()
    await page.getByRole('radio', { name: 'Tạ chính' }).click()

    // Variant switcher: Squat <-> Hack Squat.
    await page.getByRole('radio', { name: 'Hack Squat' }).click()
    await expect(page.getByRole('heading', { name: 'Hack Squat', level: 2 })).toBeVisible()

    const bulgarian = page.getByRole('group', { name: 'Bulgarian Split Squat' })
    await expect(bulgarian).toContainText('Bắt đầu bên: Trái') // weakLeg = left from Settings
    await expect(bulgarian).toContainText('3 x 10/chân')

    const log = async (side: 'Trái' | 'Phải') => {
      const set = bulgarian.getByRole('group', { name: `Hiệp 1 · ${side}` })
      await set.getByLabel('Tạ mỗi bên (kg)', { exact: true }).fill('10')
      await set.getByLabel('Reps', { exact: true }).fill('10')
      await set.getByRole('button', { name: 'Hoàn thành hiệp' }).click()
    }

    await log('Trái') // weak side first: no timer yet
    await expect(bulgarian).toContainText('Hiệp 1 · Trái · 10 kg × 10')
    await expect(page.getByRole('timer', { name: /Nghỉ/ })).toBeHidden()

    await log('Phải') // second side done: rest starts (90s)
    await expect(page.getByRole('timer', { name: 'Nghỉ · Bulgarian Split Squat' })).toContainText(/1:(30|29)/)
    await expectNoHorizontalOverflow(page)
  })
})

test.describe('Today screen', () => {
  test('rest day offers walk/rest and a catch-up option; flexible mode shows the rule', async ({ page }) => {
    await page.clock.install({ time: WEDNESDAY })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Nghỉ', level: 2 })).toBeVisible()
    await expect(page.getByText('Ngủ đủ, ăn đủ đạm để phục hồi.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Tập bù: bắt đầu Upper A' })).toBeVisible()

    await page.getByRole('radio', { name: 'Lịch linh hoạt' }).click()
    await expect(page.getByText('Nhớ: không tập quá 2 ngày liên tiếp không nghỉ.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Buổi 1 — Upper A' })).toBeVisible() // Wed is a flexible training day
    await expectNoHorizontalOverflow(page)
  })

  test('warns before a 3rd consecutive training day', async ({ page }) => {
    await page.clock.install({ time: WEDNESDAY })
    await page.goto('/settings')
    await seedSettings(page, { scheduleMode: 'flexible' })
    await seedDoneSession(page, { id: 'mon', templateId: 'upper-a', date: '2026-11-30', sets: [] })
    await seedDoneSession(page, { id: 'tue', templateId: 'lower-a', date: '2026-12-01', sets: [] })

    await page.goto('/')
    await expect(page.getByRole('alert').filter({ hasText: 'ngày tập thứ 3 liên tiếp' })).toBeVisible()
    // Standard mode, same data: the week strip shows what was done.
    await expect(page.getByRole('list', { name: 'Tuần này' })).toContainText('✓ UA')
  })
})
