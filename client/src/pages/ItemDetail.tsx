import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { api } from '../lib/api'
import type { ItemDetail as ItemDetailType } from '../lib/types'
import { SkeletonBlock } from '../components/SkeletonCard'

const TYPE_BADGE: Record<string, string> = {
  word: 'text-accent-amber border-accent-amber/30 bg-accent-amber/10',
  sentence: 'text-accent-teal border-accent-teal/30 bg-accent-teal/10',
  grammar: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
}

export default function ItemDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [item, setItem] = useState<ItemDetailType | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<'front' | 'back' | null>(null)
  const [editVal, setEditVal] = useState('')

  useEffect(() => {
    if (!id) return
    api.getItem(Number(id))
      .then(setItem)
      .catch(() => toast.error('Item not found'))
      .finally(() => setLoading(false))
  }, [id])

  const startEdit = (field: 'front' | 'back') => {
    if (!item) return
    setEditing(field)
    setEditVal(item[field])
  }

  const saveEdit = async () => {
    if (!item || !editing) return
    try {
      const updated = await api.updateItem(item.id, { [editing]: editVal })
      setItem((prev) => prev ? { ...prev, [editing]: updated[editing as keyof typeof updated] } : prev)
      toast.success('Saved')
    } catch {
      toast.error('Save failed')
    }
    setEditing(null)
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <SkeletonBlock h="h-48" />
        <SkeletonBlock h="h-64" />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="text-center pt-20">
        <p className="text-text-muted font-mono">Item not found.</p>
        <button className="btn-ghost mt-4" onClick={() => navigate('/library')}>Back to Library</button>
      </div>
    )
  }

  const chartData = item.reviewHistory.map((r) => ({
    date: new Date(r.reviewed_at * 1000).toLocaleDateString(),
    quality: r.quality,
    interval: r.interval,
  }))

  const latest = item.reviewHistory.at(-1)
  const tags: string[] = (() => { try { return JSON.parse(item.tags) } catch { return [] } })()

  return (
    <motion.div
      className="max-w-3xl mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center gap-3 mb-8">
        <button className="btn-ghost text-xs" onClick={() => navigate(-1)}>← Back</button>
        <span className={`text-xs font-mono px-2 py-0.5 rounded border ${TYPE_BADGE[item.type]}`}>
          {item.type}
        </span>
      </div>

      {/* Card */}
      <div className="card p-8 mb-6">
        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-2">Front</p>
            {editing === 'front' ? (
              <EditField value={editVal} onChange={setEditVal} onSave={saveEdit} onCancel={() => setEditing(null)} />
            ) : (
              <p
                className="font-display text-2xl text-text-primary cursor-pointer hover:text-accent-amber transition-colors"
                onClick={() => startEdit('front')}
                title="Click to edit"
              >
                {item.front}
              </p>
            )}
          </div>
          <div>
            <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-2">Back</p>
            {editing === 'back' ? (
              <EditField value={editVal} onChange={setEditVal} onSave={saveEdit} onCancel={() => setEditing(null)} />
            ) : (
              <p
                className="font-mono text-2xl text-accent-amber cursor-pointer hover:text-amber-300 transition-colors"
                onClick={() => startEdit('back')}
                title="Click to edit"
              >
                {item.back}
              </p>
            )}
          </div>
        </div>
        {item.example_front && (
          <div className="border-t border-border mt-6 pt-6">
            <p className="text-text-secondary text-sm font-mono">{item.example_front}</p>
            {item.example_back && <p className="text-text-muted text-sm font-mono mt-1 italic">{item.example_back}</p>}
          </div>
        )}
        {tags.length > 0 && (
          <div className="flex gap-2 mt-4 flex-wrap">
            {tags.map((t) => (
              <span key={t} className="text-xs font-mono text-text-muted bg-bg-elevated px-2 py-0.5 rounded border border-border">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* SM-2 Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Ease Factor', val: latest?.ease_factor?.toFixed(2) ?? '2.50' },
          { label: 'Interval', val: latest ? `${latest.interval}d` : '1d' },
          { label: 'Repetitions', val: latest?.repetitions ?? 0 },
          { label: 'Next Review', val: latest ? new Date(latest.next_review * 1000).toLocaleDateString() : '—' },
        ].map(({ label, val }) => (
          <div key={label} className="card p-4">
            <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-1">{label}</p>
            <p className="font-mono text-lg text-accent-amber">{val}</p>
          </div>
        ))}
      </div>

      {/* Review history chart */}
      {chartData.length > 0 && (
        <div className="card p-6">
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-4">Review History</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3d" />
              <XAxis dataKey="date" tick={{ fill: '#4a5568', fontSize: 10, fontFamily: 'DM Mono' }} />
              <YAxis domain={[0, 5]} tick={{ fill: '#4a5568', fontSize: 10, fontFamily: 'DM Mono' }} />
              <Tooltip
                contentStyle={{ background: '#161a22', border: '1px solid #2a2f3d', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#e8eaf0' }}
              />
              <Line type="monotone" dataKey="quality" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  )
}

function EditField({
  value, onChange, onSave, onCancel,
}: {
  value: string
  onChange: (v: string) => void
  onSave: () => void
  onCancel: () => void
}) {
  return (
    <div className="flex gap-2 items-start">
      <input
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') onSave(); if (e.key === 'Escape') onCancel() }}
        className="flex-1 bg-bg border border-accent-amber/40 rounded-lg px-3 py-1.5 text-text-primary font-mono text-sm focus:outline-none focus:border-accent-amber"
      />
      <button className="btn-amber text-xs py-1.5 px-3" onClick={onSave}>Save</button>
    </div>
  )
}
