import { Card } from '@/components/ui/Card'
import { Collapsible } from '@/components/ui/Collapsible'
import { bodyBaseline, nutritionTargets, timeOfDayGuide, weightRules } from '@/data/nutrition'
import { formatRange } from '@/lib/format'

type Row = { label: string; value: string; hint?: string }

const rows: readonly Row[] = [
  { label: 'BMR', value: `${bodyBaseline.bmrKcal} kcal`, hint: `${bodyBaseline.weightKg} kg · ${bodyBaseline.bodyFatPct}% mỡ` },
  { label: 'Duy trì (ước tính)', value: `~${formatRange(nutritionTargets.maintenanceKcal)} kcal` },
  { label: 'Tăng cân sạch — khởi điểm', value: `${formatRange(nutritionTargets.leanBulkStartKcal)} kcal/ngày` },
  {
    label: 'Đạm',
    value: `${formatRange(nutritionTargets.proteinGramsPerDay)} g/ngày`,
    hint: `~${formatRange(nutritionTargets.proteinGramsPerKg)} g/kg`,
  },
  { label: 'Nhịp tăng cân', value: `${formatRange(weightRules.targetKgPerWeek)} kg/tuần`, hint: '~0.8–1.2 kg/tháng' },
]

export function NutritionCard() {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-title font-semibold">Dinh dưỡng</h2>
      <dl className="flex flex-col gap-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3">
            <dt className="text-body-md text-on-surface-muted">{row.label}</dt>
            <dd className="text-right tabular-nums">
              <strong>{row.value}</strong>
              {row.hint ? <span className="block text-body-sm text-on-surface-muted">{row.hint}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      <Collapsible title="Ăn theo giờ tập">
        <div className="flex flex-col gap-3">
          {Object.values(timeOfDayGuide).map((guide) => (
            <div key={guide.labelVi}>
              <p className="font-semibold">{guide.labelVi}</p>
              <ul className="list-disc pl-5 text-on-surface-muted">
                {guide.notesVi.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Collapsible>
    </Card>
  )
}
