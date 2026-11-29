import { Card } from '@/components/ui/Card'
import { bodyBaseline, mineralTipsVi } from '@/data/nutrition'

/** InBody mineral sits just above the floor: keep dairy, small fish/eggs, dark greens, morning sun. */
export function MineralCard() {
  return (
    <Card className="flex flex-col gap-2">
      <h2 className="text-title font-semibold">Chất khoáng (InBody)</h2>
      <p className="text-body-md">
        <strong className="tabular-nums">{bodyBaseline.mineralKg} kg</strong> — sát ngưỡng dưới. Tập tạ có tải dọc trục (Squat) và ăn
        đủ vi chất sẽ giúp cải thiện.
      </p>
      <ul className="list-disc pl-5 text-body-md">
        {mineralTipsVi.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </Card>
  )
}
