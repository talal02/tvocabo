import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

interface Props {
  data: { type: string; count: number }[]
}

const COLORS: Record<string, string> = {
  word: '#f59e0b',
  sentence: '#2dd4bf',
  grammar: '#a78bfa',
}

const LABELS: Record<string, string> = {
  word: 'Words',
  sentence: 'Sentences',
  grammar: 'Grammar',
}

export default function DonutChart({ data }: Props) {
  const chartData = data.map((d) => ({ name: LABELS[d.type] ?? d.type, value: d.count, type: d.type }))

  return (
    <div className="flex items-center gap-6">
      <ResponsiveContainer width={140} height={140}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={42}
            outerRadius={62}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry) => (
              <Cell key={entry.type} fill={COLORS[entry.type] ?? '#888'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#161a22', border: '1px solid #2a2f3d', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#e8eaf0' }}
            itemStyle={{ color: '#8892a4' }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="flex flex-col gap-2">
        {chartData.map((d) => (
          <div key={d.type} className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ background: COLORS[d.type] ?? '#888' }}
            />
            <span className="text-text-secondary text-sm font-mono">{d.name}</span>
            <span className="text-text-primary text-sm font-mono ml-1">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
