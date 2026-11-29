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
