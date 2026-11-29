import { PageHeader } from '@/components/ui/PageHeader'
import { bodyBaseline } from '@/data/nutrition'
import { MineralCard } from '@/features/body/MineralCard'
import { NutritionCard } from '@/features/body/NutritionCard'
import { useWeightTrend } from '@/features/body/useWeightTrend'
import { WeeklyTrendCard } from '@/features/body/WeeklyTrendCard'
import { WeightHistory } from '@/features/body/WeightHistory'
import { WeightLogForm } from '@/features/body/WeightLogForm'

export function BodyPage() {
  const data = useWeightTrend()
  // Wait for the first read: the form seeds its stepper from the latest weight once, on mount.
  if (!data) return null

  const latest = data.entries[data.entries.length - 1]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Cân nặng & Dinh dưỡng" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
        <div className="flex flex-col gap-4">
          <WeightLogForm initialKg={latest?.kg ?? bodyBaseline.weightKg} />
          <WeightHistory entries={data.entries} />
        </div>
        <div className="flex flex-col gap-4">
          <WeeklyTrendCard data={data} />
          <NutritionCard />
          <MineralCard />
        </div>
      </div>
    </div>
  )
}
