import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { LineChart, type ChartSeries } from '@/components/ui/LineChart'
import { formatDayMonth, addDays, parseLocalDate } from '@/lib/date'
import { formatDecimal } from '@/lib/number'
import { currentWeekHintVi, trendMessageVi } from './trendText'
import type { WeightTrendData } from './useWeightTrend'

const MID_WEEK_OFFSET_DAYS = 3
const WEEKS_SHOWN = 6

function weekLabel(weekStart: string): string {
  const start = parseLocalDate(weekStart)
  return `${formatDayMonth(start)}–${formatDayMonth(addDays(start, 6))}`
}

/** Weekly average vs the 0.2–0.3 kg/week target, with the program's kcal advice. */
export function WeeklyTrendCard({ data }: { data: WeightTrendData }) {
  const { entries, weeks, evaluation } = data
  const message = trendMessageVi(evaluation.verdict)

  const series: ChartSeries[] = [
    {
      id: 'daily',
      label: 'Cân sáng',
      points: entries.map((entry) => ({ x: parseLocalDate(entry.date).getTime(), y: entry.kg })),
      marker: 'circle',
      tone: 'muted',
      showLine: false,
    },
    {
      id: 'weekly',
      label: 'Trung bình tuần',
      points: weeks.map((week) => ({
        x: addDays(parseLocalDate(week.weekStart), MID_WEEK_OFFSET_DAYS).getTime(),
        y: week.averageKg,
      })),
      marker: 'square',
      tone: 'accent',
    },
  ]

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">Xu hướng cân nặng</h2>

      <div className="flex flex-col gap-1" role="status">
        <Badge tone={message.tone === 'ok' ? 'accent' : 'muted'} className="self-start">
          {message.title}
        </Badge>
        <p className="text-body-md">{message.detail}</p>
        <p className="text-body-sm text-on-surface-muted">{currentWeekHintVi(evaluation.currentWeek)}</p>
      </div>

      {entries.length > 0 ? (
        <LineChart
          series={series}
          unit="kg"
          ariaLabel="Biểu đồ cân nặng: từng lần cân sáng và trung bình theo tuần"
          formatX={(ms) => formatDayMonth(new Date(ms))}
          minSpan={1}
        />
      ) : (
        <p className="text-body-md text-on-surface-muted">Chưa có lần cân nào. Ghi cân sáng lúc đói để bắt đầu.</p>
      )}

      {weeks.length > 0 ? (
        <ul className="flex flex-col gap-1" aria-label="Trung bình theo tuần">
          {[...weeks]
            .reverse()
            .slice(0, WEEKS_SHOWN)
            .map((week) => (
              <li key={week.weekStart} className="flex items-baseline justify-between gap-2 text-body-md">
                <span className="text-on-surface-muted">{weekLabel(week.weekStart)}</span>
                <span className="tabular-nums">
                  <strong>{formatDecimal(week.averageKg)} kg</strong>{' '}
                  <span className="text-body-sm text-on-surface-muted">
                    · {week.entries} lần{week.enough ? '' : ' — chưa đủ dữ liệu'}
                  </span>
                </span>
              </li>
            ))}
        </ul>
      ) : null}
    </Card>
  )
}
