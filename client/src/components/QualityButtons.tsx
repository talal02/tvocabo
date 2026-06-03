import { motion } from 'framer-motion'

interface Props {
  onRate: (quality: number) => void
  disabled?: boolean
}

const BUTTONS = [
  { q: 0, label: 'Blackout', sub: 'Complete blank', color: 'bg-red-900/40 hover:bg-red-800/60 border-red-800/40 text-red-400' },
  { q: 1, label: 'Wrong', sub: 'Incorrect', color: 'bg-red-800/30 hover:bg-red-700/50 border-red-700/40 text-red-300' },
  { q: 2, label: 'Familiar', sub: 'Wrong but close', color: 'bg-orange-900/30 hover:bg-orange-800/50 border-orange-700/40 text-orange-300' },
  { q: 3, label: 'Hard', sub: 'Correct w/ effort', color: 'bg-yellow-900/30 hover:bg-yellow-800/50 border-yellow-700/40 text-yellow-300' },
  { q: 4, label: 'Good', sub: 'Correct', color: 'bg-emerald-900/30 hover:bg-emerald-800/50 border-emerald-700/40 text-emerald-400' },
  { q: 5, label: 'Perfect', sub: 'Instant recall', color: 'bg-teal-900/30 hover:bg-teal-800/50 border-teal-700/40 text-accent-teal' },
]

export default function QualityButtons({ onRate, disabled }: Props) {
  return (
    <motion.div
      className="grid grid-cols-6 gap-2 w-full"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {BUTTONS.map(({ q, label, sub, color }) => (
        <button
          key={q}
          onClick={() => !disabled && onRate(q)}
          disabled={disabled}
          className={`
            flex flex-col items-center gap-1 p-3 rounded-xl border transition-all duration-200
            disabled:opacity-40 disabled:cursor-not-allowed active:scale-95
            ${color}
          `}
        >
          <span className="text-xs font-mono font-medium">{q}</span>
          <span className="text-sm font-sans font-medium">{label}</span>
          <span className="text-[10px] font-mono opacity-70">{sub}</span>
        </button>
      ))}
    </motion.div>
  )
}
