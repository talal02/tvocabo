import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  label: string
  value: number
  suffix?: string
  accent?: 'amber' | 'teal'
  delay?: number
}

function useCountUp(target: number, duration = 800) {
  const [count, setCount] = useState(0)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    const start = performance.now()
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration])

  return count
}

export default function StatCard({ label, value, suffix = '', accent = 'amber', delay = 0 }: Props) {
  const count = useCountUp(value)
  const accentClass = accent === 'amber' ? 'text-accent-amber' : 'text-accent-teal'

  return (
    <motion.div
      className="card p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
    >
      <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-3">{label}</p>
      <p className={`font-display text-4xl font-bold ${accentClass}`}>
        {count}{suffix}
      </p>
    </motion.div>
  )
}
