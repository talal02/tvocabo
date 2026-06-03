import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { api } from '../lib/api'
import type { StatsOverview, HeatmapEntry } from '../lib/types'
import StatCard from '../components/StatCard'
import Heatmap from '../components/Heatmap'
import DonutChart from '../components/DonutChart'
import UploadModal from '../components/UploadModal'
import { SkeletonCard, SkeletonBlock } from '../components/SkeletonCard'

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<StatsOverview | null>(null)
  const [heatmap, setHeatmap] = useState<HeatmapEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadOpen, setUploadOpen] = useState(false)

  const load = async () => {
    try {
      const [s, h] = await Promise.all([api.getOverview(), api.getHeatmap()])
      setStats(s)
      setHeatmap(h)
    } catch (err) {
      toast.error('Failed to load stats')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleStartSession = async () => {
    try {
      const { session_id } = await api.startSession()
      navigate('/study', { state: { session_id } })
    } catch {
      toast.error('Failed to start session')
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between mb-10">
        <div>
          <h1 className="font-display text-4xl text-text-primary mb-1">Dashboard</h1>
          <p className="text-text-muted font-mono text-sm">Your vocabulary at a glance</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-ghost" onClick={() => setUploadOpen(true)}>
            Import CSV
          </button>
          <button className="btn-amber" onClick={handleStartSession}>
            Start Session →
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : stats ? (
          <>
            <StatCard label="Total Cards" value={stats.total} delay={0} />
            <StatCard label="Due Today" value={stats.dueToday} accent="teal" delay={0.05} />
            <StatCard label="Day Streak" value={stats.streak} suffix="d" delay={0.1} />
            <StatCard label="Accuracy" value={stats.accuracy} suffix="%" delay={0.15} />
          </>
        ) : null}
      </div>

      {/* Heatmap + Donut */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="card p-6 col-span-2">
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-4">Review Activity</p>
          {loading ? <SkeletonBlock h="h-28" /> : <Heatmap data={heatmap} />}
        </div>
        <div className="card p-6">
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-4">By Type</p>
          {loading ? (
            <SkeletonBlock h="h-28" />
          ) : stats?.byType.length ? (
            <DonutChart data={stats.byType} />
          ) : (
            <EmptyDonut />
          )}
        </div>
      </div>

      {/* CTA when no cards */}
      {!loading && stats?.total === 0 && (
        <motion.div
          className="card p-12 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <EmptyState onImport={() => setUploadOpen(true)} />
        </motion.div>
      )}

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={load}
      />
    </div>
  )
}

function EmptyState({ onImport }: { onImport: () => void }) {
  return (
    <>
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="mx-auto mb-6 opacity-30">
        <rect width="80" height="80" rx="16" fill="#f59e0b" fillOpacity="0.12"/>
        <path d="M20 40h40M40 20v40" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round"/>
      </svg>
      <p className="font-display text-2xl text-text-secondary mb-2">No vocabulary yet</p>
      <p className="text-text-muted font-mono text-sm mb-8">Import a CSV to get started with spaced repetition</p>
      <button className="btn-amber" onClick={onImport}>Import your first CSV</button>
    </>
  )
}

function EmptyDonut() {
  return (
    <div className="h-28 flex items-center justify-center">
      <p className="text-text-muted text-xs font-mono">No data yet</p>
    </div>
  )
}
