import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { api } from '../lib/api'
import type { Item } from '../lib/types'
import UploadModal from '../components/UploadModal'
import { SkeletonRow } from '../components/SkeletonCard'

const TYPE_COLORS: Record<string, string> = {
  word: 'text-accent-amber bg-accent-amber/10 border-accent-amber/20',
  sentence: 'text-accent-teal bg-accent-teal/10 border-accent-teal/20',
  grammar: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
}

function formatDate(ts?: number) {
  if (!ts) return '—'
  return new Date(ts * 1000).toLocaleDateString()
}

export default function Library() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [sortKey, setSortKey] = useState<'front' | 'next_review' | 'ease_factor'>('front')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const load = async () => {
    try {
      const data = await api.getItems()
      setItems(data)
    } catch {
      toast.error('Failed to load items')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: number, front: string) => {
    if (!confirm(`Delete "${front}"?`)) return
    try {
      await api.deleteItem(id)
      setItems((prev) => prev.filter((i) => i.id !== id))
      toast.success('Deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  const toggleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir((d) => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const filtered = items
    .filter((i) => {
      const q = search.toLowerCase()
      return (
        (typeFilter === 'all' || i.type === typeFilter) &&
        (i.front.toLowerCase().includes(q) || i.back.toLowerCase().includes(q))
      )
    })
    .sort((a, b) => {
      let va: string | number = a[sortKey] ?? ''
      let vb: string | number = b[sortKey] ?? ''
      if (typeof va === 'string') va = va.toLowerCase()
      if (typeof vb === 'string') vb = vb.toLowerCase()
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })

  const SortIcon = ({ k }: { k: typeof sortKey }) => (
    <span className="ml-1 opacity-50">
      {sortKey === k ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  )

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-4xl text-text-primary mb-1">Library</h1>
          <p className="text-text-muted font-mono text-sm">{items.length} items total</p>
        </div>
        <button className="btn-amber" onClick={() => setUploadOpen(true)}>+ Import CSV</button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Search front or back..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-bg-card border border-border rounded-xl px-4 py-2 text-sm font-mono text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-amber/50 transition-colors"
        />
        {(['all', 'word', 'sentence', 'grammar'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-4 py-2 rounded-xl text-sm font-mono border transition-all
              ${typeFilter === t
                ? 'border-accent-amber text-accent-amber bg-accent-amber/10'
                : 'border-border text-text-muted hover:border-border hover:text-text-secondary'
              }`}
          >
            {t === 'all' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th
                className="text-left px-4 py-3 text-text-muted text-xs font-mono uppercase tracking-widest cursor-pointer hover:text-text-secondary"
                onClick={() => toggleSort('front')}
              >
                Front <SortIcon k="front" />
              </th>
              <th className="text-left px-4 py-3 text-text-muted text-xs font-mono uppercase tracking-widest">Type</th>
              <th className="text-left px-4 py-3 text-text-muted text-xs font-mono uppercase tracking-widest">Back</th>
              <th
                className="text-left px-4 py-3 text-text-muted text-xs font-mono uppercase tracking-widest cursor-pointer hover:text-text-secondary"
                onClick={() => toggleSort('next_review')}
              >
                Next Review <SortIcon k="next_review" />
              </th>
              <th
                className="text-left px-4 py-3 text-text-muted text-xs font-mono uppercase tracking-widest cursor-pointer hover:text-text-secondary"
                onClick={() => toggleSort('ease_factor')}
              >
                EF <SortIcon k="ease_factor" />
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td colSpan={6} className="px-4 py-3"><SkeletonRow /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-16 text-text-muted font-mono text-sm">
                  {search || typeFilter !== 'all' ? 'No items match your filters' : 'No vocabulary imported yet'}
                </td>
              </tr>
            ) : (
              filtered.map((item, i) => (
                <motion.tr
                  key={item.id}
                  className="border-b border-border/50 hover:bg-bg-elevated/50 transition-colors group"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.3) }}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/items/${item.id}`} className="font-sans text-sm text-text-primary hover:text-accent-amber transition-colors">
                        {item.front}
                      </Link>
                      {item.is_reverse === 1 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-purple-400/30 bg-purple-400/10 text-purple-400">
                          ↩ reverse
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-mono px-2 py-0.5 rounded border ${TYPE_COLORS[item.type]}`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary text-sm font-mono">{item.back}</td>
                  <td className="px-4 py-3 text-text-muted text-xs font-mono">{formatDate(item.next_review)}</td>
                  <td className="px-4 py-3 text-text-muted text-xs font-mono">
                    {item.ease_factor?.toFixed(2) ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(item.id, item.front)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500/60 hover:text-red-400 text-xs font-mono"
                    >
                      del
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={load}
      />
    </div>
  )
}
