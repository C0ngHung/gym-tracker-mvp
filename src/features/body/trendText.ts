import { weightRules } from '@/data/nutrition'
import type { TrendEvaluation, TrendVerdict } from '@/domain/weight-trend'
import { formatRange } from '@/lib/format'
import { formatDecimal } from '@/lib/number'

export type TrendMessage = {
  /** Short headline. */
  title: string
  /** What to do about it. */
  detail: string
  /** `ok` is the only state that earns the accent colour. */
  tone: 'ok' | 'info'
}

/** "+0.25", "−0.4" (real minus sign), "0". */
export function formatSigned(value: number): string {
  if (value === 0) return '0'
  return `${value > 0 ? '+' : '−'}${formatDecimal(Math.abs(value))}`
}

const target = formatRange(weightRules.targetKgPerWeek)

export function trendMessageVi(verdict: TrendVerdict): TrendMessage {
  switch (verdict.kind) {
    case 'insufficient':
      return verdict.reason === 'no-qualified-week'
        ? {
            title: 'Chưa đủ dữ liệu',
            detail: `Cần ít nhất ${weightRules.minWeighInsPerWeek} lần cân sáng lúc đói trong một tuần để đưa ra khuyến nghị.`,
            tone: 'info',
          }
        : {
            title: 'Cần thêm tuần để so sánh',
            detail: `Cần tuần liền trước cũng có ít nhất ${weightRules.minWeighInsPerWeek} lần cân thì mới tính được tốc độ tăng.`,
            tone: 'info',
          }
    case 'too-fast':
      return {
        title: `Tăng nhanh ${formatSigned(verdict.rateKgPerWeek)} kg/tuần`,
        detail: `Vượt ${weightRules.tooFastKgPerWeek} kg/tuần: giảm nhẹ ${weightRules.decreaseKcalPerDay} kcal/ngày.`,
        tone: 'info',
      }
    case 'flat':
      return {
        title: `Gần như không nhích sau 2 tuần (${formatSigned(verdict.gainKg)} kg)`,
        detail: `Tăng thêm ${formatRange(weightRules.increaseKcalPerDay)} kcal/ngày.`,
        tone: 'info',
      }
    case 'on-target':
      return { title: `Đúng nhịp ${formatSigned(verdict.rateKgPerWeek)} kg/tuần`, detail: `Mục tiêu ${target} kg/tuần. Giữ nguyên.`, tone: 'ok' }
    case 'slightly-fast':
      return {
        title: `Hơi nhanh ${formatSigned(verdict.rateKgPerWeek)} kg/tuần`,
        detail: `Mục tiêu ${target} kg/tuần. Theo dõi thêm một tuần, chưa cần đổi kcal.`,
        tone: 'info',
      }
    case 'slow':
      return {
        title: `Chậm hơn mục tiêu ${formatSigned(verdict.rateKgPerWeek)} kg/tuần`,
        detail: `Mục tiêu ${target} kg/tuần. Theo dõi thêm một tuần trước khi đổi kcal.`,
        tone: 'info',
      }
    case 'losing':
      return {
        title: `Đang giảm ${formatSigned(verdict.rateKgPerWeek)} kg/tuần`,
        detail: 'Kiểm tra lại bữa ăn đã đủ mức khởi điểm 2400–2600 kcal/ngày chưa.',
        tone: 'info',
      }
  }
}

/** "Tuần này: 1/3 lần cân — cân thêm 2 lần…" or the all-clear. */
export function currentWeekHintVi(currentWeek: TrendEvaluation['currentWeek']): string {
  const need = weightRules.minWeighInsPerWeek
  if (currentWeek.needed === 0) return `Tuần này đã đủ ${need} lần cân ✓`
  return `Tuần này: ${currentWeek.entries}/${need} lần cân — cân thêm ${currentWeek.needed} lần để có khuyến nghị.`
}
