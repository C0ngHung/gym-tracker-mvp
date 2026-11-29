import { cn } from '@/lib/cn'
import { paddedDomain, scaleLinear } from '@/lib/chart'
import { formatDecimal } from '@/lib/number'

export type ChartMarker = 'circle' | 'square' | 'triangle'

export type ChartSeries = {
  id: string
  label: string
  /** x = epoch ms, y = value. */
  points: { x: number; y: number }[]
  marker: ChartMarker
  tone: 'accent' | 'muted'
  /** Connect the points with a line (default true). Daily readings use markers only. */
  showLine?: boolean
}

type LineChartProps = {
  series: readonly ChartSeries[]
  unit: string
  ariaLabel: string
  formatX: (epochMs: number) => string
  /** Smallest y-range to show, so tiny changes do not look dramatic. */
  minSpan?: number
}

const WIDTH = 320
const HEIGHT = 190
const PAD = { left: 40, right: 14, top: 14, bottom: 30 }
const MARKER_SIZE = 5

const toneClass = {
  accent: { stroke: 'stroke-accent', fill: 'fill-accent', text: 'text-accent' },
  muted: { stroke: 'stroke-on-surface-muted', fill: 'fill-on-surface-muted', text: 'text-on-surface-muted' },
} as const

function Marker({ shape, x, y, className }: { shape: ChartMarker; x: number; y: number; className: string }) {
  const r = MARKER_SIZE
  if (shape === 'square') return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} className={className} />
  if (shape === 'triangle') {
    return <polygon points={`${x},${y - r - 1} ${x + r + 1},${y + r} ${x - r - 1},${y + r}`} className={className} />
  }
  return <circle cx={x} cy={y} r={r} className={className} />
}

/**
 * Small dependency-free line chart. Series are told apart by marker shape AND a legend, never by
 * colour alone. A hidden data table carries the same numbers for screen readers.
 */
export function LineChart({ series, unit, ariaLabel, formatX, minSpan = 1 }: LineChartProps) {
  const allPoints = series.flatMap((item) => item.points)
  const xs = allPoints.map((point) => point.x)
  const xDomain: [number, number] = xs.length > 0 ? [Math.min(...xs), Math.max(...xs)] : [0, 1]
  const yDomain = paddedDomain(
    allPoints.map((point) => point.y),
    { minSpan },
  )
  const xRange: [number, number] = [PAD.left, WIDTH - PAD.right]
  const yRange: [number, number] = [HEIGHT - PAD.bottom, PAD.top]
  const px = (x: number) => scaleLinear(x, xDomain, xRange)
  const py = (y: number) => scaleLinear(y, yDomain, yRange)

  const ticks = [yDomain[0], (yDomain[0] + yDomain[1]) / 2, yDomain[1]]

  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={ariaLabel} className="h-auto w-full">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={py(tick)} y2={py(tick)} className="stroke-border" strokeWidth="1" />
            <text x={PAD.left - 6} y={py(tick) + 4} textAnchor="end" className="fill-on-surface-muted text-label-sm">
              {formatDecimal(Math.round(tick * 10) / 10)}
            </text>
          </g>
        ))}
        {xs.length > 0 ? (
          <>
            <text x={PAD.left} y={HEIGHT - 8} textAnchor="start" className="fill-on-surface-muted text-label-sm">
              {formatX(xDomain[0])}
            </text>
            {xDomain[1] !== xDomain[0] ? (
              <text x={WIDTH - PAD.right} y={HEIGHT - 8} textAnchor="end" className="fill-on-surface-muted text-label-sm">
                {formatX(xDomain[1])}
              </text>
            ) : null}
          </>
        ) : null}

        {series.map((item) => {
          const tone = toneClass[item.tone]
          const sorted = [...item.points].sort((a, b) => a.x - b.x)
          return (
            <g key={item.id}>
              {item.showLine !== false && sorted.length > 1 ? (
                <polyline
                  points={sorted.map((point) => `${px(point.x)},${py(point.y)}`).join(' ')}
                  fill="none"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className={tone.stroke}
                />
              ) : null}
              {sorted.map((point) => (
                <Marker key={point.x} shape={item.marker} x={px(point.x)} y={py(point.y)} className={tone.fill} />
              ))}
            </g>
          )
        })}
      </svg>

      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-body-sm">
        {series.map((item) => (
          <span key={item.id} className={cn('inline-flex items-center gap-1.5', toneClass[item.tone].text)}>
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
              <Marker shape={item.marker} x={6} y={6} className={toneClass[item.tone].fill} />
            </svg>
            {item.label} ({unit})
          </span>
        ))}
      </figcaption>

      {/* The wrapper does the hiding: `sr-only` on a <table> itself cannot shrink below its content
          width, so it stretched the whole page sideways. A clipped div clips it properly. */}
      <div className="sr-only">
        <table>
          <caption>{ariaLabel}</caption>
          <tbody>
            {series.flatMap((item) =>
              [...item.points]
                .sort((a, b) => a.x - b.x)
                .map((point) => (
                  <tr key={`${item.id}-${point.x}`}>
                    <th scope="row">{item.label}</th>
                    <td>{formatX(point.x)}</td>
                    <td>
                      {formatDecimal(point.y)} {unit}
                    </td>
                  </tr>
                )),
            )}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
