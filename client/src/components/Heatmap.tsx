import type { HeatmapEntry } from '../lib/types'

interface Props {
  data: HeatmapEntry[]
}

function getIntensityClass(count: number): string {
  if (count === 0) return 'fill-bg-elevated'
  if (count < 3) return 'fill-amber-900/60'
  if (count < 7) return 'fill-amber-700/70'
  if (count < 15) return 'fill-amber-500/80'
  return 'fill-accent-amber'
}

export default function Heatmap({ data }: Props) {
  // Build a map of day_ts -> count
  const map = new Map<number, number>()
  for (const { day_ts, count } of data) {
    map.set(day_ts, count)
  }

  // Generate 90 days ending today
  const today = Math.floor(Date.now() / 1000)
  const todayDay = Math.floor(today / 86400) * 86400
  const days: { ts: number; count: number }[] = []
  for (let i = 89; i >= 0; i--) {
    const ts = todayDay - i * 86400
    days.push({ ts, count: map.get(ts) ?? 0 })
  }

  // Group into weeks (columns)
  const CELL = 14
  const GAP = 3
  const cols: { ts: number; count: number }[][] = []
  let week: { ts: number; count: number }[] = []
  for (const day of days) {
    week.push(day)
    if (week.length === 7) {
      cols.push(week)
      week = []
    }
  }
  if (week.length) cols.push(week)

  const width = cols.length * (CELL + GAP)
  const height = 7 * (CELL + GAP)

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return (
    <div className="overflow-x-auto">
      <svg width={width + 32} height={height + 24} className="font-mono">
        {/* Month labels */}
        {cols.map((col, ci) => {
          const date = new Date(col[0].ts * 1000)
          if (date.getDate() <= 7) {
            return (
              <text
                key={ci}
                x={ci * (CELL + GAP)}
                y={10}
                className="fill-text-muted text-[9px]"
                fontSize={9}
                fill="#4a5568"
              >
                {months[date.getMonth()]}
              </text>
            )
          }
          return null
        })}

        {/* Cells */}
        <g transform="translate(0, 16)">
          {cols.map((col, ci) =>
            col.map((day, ri) => (
              <rect
                key={`${ci}-${ri}`}
                x={ci * (CELL + GAP)}
                y={ri * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx={3}
                className={getIntensityClass(day.count)}
                opacity={0.9}
              >
                <title>{new Date(day.ts * 1000).toLocaleDateString()} — {day.count} reviews</title>
              </rect>
            ))
          )}
        </g>
      </svg>
    </div>
  )
}
