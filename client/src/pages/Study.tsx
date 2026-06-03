import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { api } from '../lib/api'
import type { Item } from '../lib/types'
import FlashCard from '../components/FlashCard'
import QualityButtons from '../components/QualityButtons'
import { SkeletonBlock } from '../components/SkeletonCard'

interface LocationState { session_id?: number }

export default function Study() {
  const location = useLocation()
  const navigate = useNavigate()
  const { session_id } = (location.state as LocationState) ?? {}

  const [queue, setQueue] = useState<Item[]>([])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(false)
  const [done, setDone] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [total, setTotal] = useState(0)
  const startTime = useRef(Date.now())
  const localSessionId = useRef<number | undefined>(session_id)

  useEffect(() => {
    const load = async () => {
      try {
        if (!localSessionId.current) {
          const { session_id: sid } = await api.startSession()
          localSessionId.current = sid
        }
        const settingsData = await api.getSettings().catch(() => null)
        const limit = Number(settingsData?.session_size ?? 20)
        const items = await api.getNextDue(limit)
        setQueue(items)
        setTotal(items.length)
        if (items.length === 0) setDone(true)
      } catch {
        toast.error('Failed to load study queue')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleRate = useCallback(async (quality: number) => {
    const item = queue[index]
    if (!item || rating) return
    setRating(true)
    try {
      await api.submitReview(item.id, quality)
      if (quality >= 3) setCorrect((c) => c + 1)
      const next = index + 1
      if (next >= queue.length) {
        // End session
        if (localSessionId.current) {
          await api.endSession(localSessionId.current, total, correct + (quality >= 3 ? 1 : 0))
        }
        setDone(true)
      } else {
        setIndex(next)
        setFlipped(false)
      }
    } catch {
      toast.error('Failed to submit review')
    } finally {
      setRating(false)
    }
  }, [queue, index, rating, total, correct])

  const handleSkip = () => {
    if (index + 1 >= queue.length) {
      setDone(true)
    } else {
      setIndex((i) => i + 1)
      setFlipped(false)
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
      if (flipped && !rating) {
        const n = parseInt(e.key)
        if (n >= 0 && n <= 5) handleRate(n)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [flipped, rating, handleRate])

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto pt-8">
        <SkeletonBlock h="h-80" />
      </div>
    )
  }

  if (done) {
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0
    const elapsed = Math.round((Date.now() - startTime.current) / 1000)
    const mins = Math.floor(elapsed / 60)
    const secs = elapsed % 60
    return <SessionSummary accuracy={accuracy} reviewed={total} elapsed={`${mins}m ${secs}s`} onDone={() => navigate('/')} />
  }

  if (queue.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center pt-20">
        <p className="font-display text-3xl text-text-secondary mb-4">All caught up!</p>
        <p className="text-text-muted font-mono text-sm mb-8">No cards due for review right now.</p>
        <button className="btn-amber" onClick={() => navigate('/')}>Back to Dashboard</button>
      </div>
    )
  }

  const item = queue[index]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl text-text-primary">Study Session</h1>
        <button className="btn-ghost text-xs" onClick={() => navigate('/')}>Exit</button>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-bg-elevated rounded-full h-1.5 mb-8">
        <motion.div
          className="h-1.5 rounded-full bg-accent-amber"
          initial={{ width: 0 }}
          animate={{ width: `${((index) / total) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
      <p className="text-text-muted font-mono text-xs mb-6 text-right">
        {index + 1} / {total}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <FlashCard item={item} onFlip={() => setFlipped(true)} />
        </motion.div>
      </AnimatePresence>

      <div className="mt-8">
        {flipped ? (
          <QualityButtons onRate={handleRate} disabled={rating} />
        ) : (
          <div className="text-center">
            <p className="text-text-muted font-mono text-sm">
              Space to flip · 0-5 to rate after flip
            </p>
          </div>
        )}
      </div>

      {!flipped && (
        <div className="text-center mt-4">
          <button className="btn-ghost text-xs" onClick={handleSkip}>Skip →</button>
        </div>
      )}
    </div>
  )
}

function SessionSummary({
  accuracy,
  reviewed,
  elapsed,
  onDone,
}: {
  accuracy: number
  reviewed: number
  elapsed: string
  onDone: () => void
}) {
  const messages = ['Great work!', 'Keep it up!', 'Consistency beats intensity.', "You're building real knowledge."]
  const msg = messages[Math.floor(Math.random() * messages.length)]

  return (
    <motion.div
      className="max-w-md mx-auto text-center pt-16"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="mx-auto mb-6">
        <circle cx="32" cy="32" r="32" fill="#f59e0b" fillOpacity="0.15"/>
        <path d="M20 32l8 8 16-16" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <h2 className="font-display text-3xl text-text-primary mb-2">Session Complete</h2>
      <p className="text-text-muted font-mono text-sm mb-10">{msg}</p>
      <div className="grid grid-cols-3 gap-4 mb-10">
        <div className="card p-4 text-center">
          <p className="text-text-muted text-xs font-mono mb-1">Reviewed</p>
          <p className="font-display text-2xl text-accent-amber">{reviewed}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-text-muted text-xs font-mono mb-1">Accuracy</p>
          <p className="font-display text-2xl text-accent-teal">{accuracy}%</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-text-muted text-xs font-mono mb-1">Time</p>
          <p className="font-display text-2xl text-text-primary">{elapsed}</p>
        </div>
      </div>
      <button className="btn-amber" onClick={onDone}>Back to Dashboard</button>
    </motion.div>
  )
}
