import type { SessionTemplateId } from '@/types/exercise.types'
import type { IsoWeekday } from '@/lib/date'
import type { ScheduleMode } from '@/types/log.schema'

export const scheduleModeOptions: readonly { value: ScheduleMode; label: string; descriptionVi: string }[] = [
  {
    value: 'standard',
    label: 'Lịch chuẩn',
    descriptionVi:
      'Khuyến nghị: Thứ 2 Upper A – Thứ 3 Lower A – Thứ 4 Nghỉ – Thứ 5 Upper B – Thứ 6 Lower B – Thứ 7 & CN nghỉ / đi bộ nhẹ.',
  },
  {
    value: 'flexible',
    label: 'Lịch linh hoạt',
    descriptionVi:
      'Nếu bận giữa tuần: Thứ 2 – Thứ 4 – Thứ 6 – Chủ Nhật, giữ nguyên thứ tự 4 buổi. Không tập quá 2 ngày liên tiếp không nghỉ.',
  },
]

export const CONSECUTIVE_DAYS_RULE_VI = 'Nhớ: không tập quá 2 ngày liên tiếp không nghỉ.'

export const templateShortName: Record<SessionTemplateId, string> = {
  'upper-a': 'Upper A',
  'lower-a': 'Lower A',
  'upper-b': 'Upper B',
  'lower-b': 'Lower B',
}

export const templateAbbreviation: Record<SessionTemplateId, string> = {
  'upper-a': 'UA',
  'lower-a': 'LA',
  'upper-b': 'UB',
  'lower-b': 'LB',
}

export const WEEKDAY_SHORT_VI: Record<IsoWeekday, string> = { 1: 'T2', 2: 'T3', 3: 'T4', 4: 'T5', 5: 'T6', 6: 'T7', 7: 'CN' }
