import type { CardioPlacement } from '@/types/exercise.types'

export const placementLabel: Record<CardioPlacement, { text: string; tone: 'accent' | 'muted' }> = {
  recommended: { text: 'Khuyến nghị buổi này', tone: 'accent' },
  optional: { text: 'Tùy chọn nếu còn sức', tone: 'muted' },
  none: { text: 'Không bắt buộc ở buổi này', tone: 'muted' },
}
