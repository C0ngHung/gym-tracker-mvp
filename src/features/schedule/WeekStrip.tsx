import type { WeekDayView } from '@/domain/schedule'
import { cn } from '@/lib/cn'
import { templateAbbreviation, templateShortName, WEEKDAY_SHORT_VI } from './scheduleCopy'

function describe(day: WeekDayView): { text: string; spoken: string; className: string } {
  const name = day.templateId ? templateShortName[day.templateId] : ''
  switch (day.kind) {
    case 'done':
      return { text: `✓ ${day.templateId ? templateAbbreviation[day.templateId] : ''}`, spoken: `đã tập ${name}`, className: 'text-accent' }
    case 'planned':
      return { text: day.templateId ? templateAbbreviation[day.templateId] : '', spoken: `kế hoạch ${name}`, className: 'text-on-surface' }
    case 'missed':
      return { text: '–', spoken: 'bỏ lỡ', className: 'text-on-surface-muted' }
    case 'rest':
      return { text: day.walk ? 'Đi bộ' : 'Nghỉ', spoken: day.walk ? 'nghỉ, đi bộ nhẹ' : 'nghỉ', className: 'text-on-surface-muted' }
  }
}

/** Mon–Sun overview; today is outlined. */
export function WeekStrip({ week }: { week: WeekDayView[] }) {
  return (
    <ol className="grid grid-cols-7 gap-1" aria-label="Tuần này">
      {week.map((day) => {
        const view = describe(day)
        return (
          <li
            key={day.date}
            aria-current={day.isToday ? 'date' : undefined}
            className={cn(
              'flex min-h-16 flex-col items-center justify-center gap-1 rounded-md bg-surface px-0.5 py-2',
              day.isToday ? 'border-2 border-accent' : 'border border-border',
            )}
          >
            <span className="text-label-sm font-semibold text-on-surface-muted">{WEEKDAY_SHORT_VI[day.weekday]}</span>
            <span className={cn('text-label-md font-semibold', view.className)}>{view.text}</span>
            <span className="sr-only">{view.spoken}</span>
          </li>
        )
      })}
    </ol>
  )
}
