import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Item } from '../lib/types'

interface Props {
  item: Item
  onFlip?: () => void
}

const TYPE_BADGE: Record<string, string> = {
  word: 'text-accent-amber border-accent-amber/30 bg-accent-amber/10',
  sentence: 'text-accent-teal border-accent-teal/30 bg-accent-teal/10',
  grammar: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
}

export default function FlashCard({ item, onFlip }: Props) {
  const [flipped, setFlipped] = useState(false)
  const tags: string[] = (() => {
    try { return JSON.parse(item.tags) } catch { return [] }
  })()

  const handleFlip = () => {
    setFlipped((f) => !f)
    if (!flipped) onFlip?.()
  }

  return (
    <div
      className="relative cursor-pointer select-none"
      style={{ perspective: 1200, width: '100%', height: 320 }}
      onClick={handleFlip}
      tabIndex={0}
      onKeyDown={(e) => e.key === ' ' && handleFlip()}
      role="button"
      aria-label={flipped ? 'Card showing answer, click to flip back' : 'Card showing question, click to flip'}
    >
      <motion.div
        style={{
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          position: 'relative',
        }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
      >
        {/* Front */}
        <div
          style={{ backfaceVisibility: 'hidden', position: 'absolute', inset: 0 }}
          className="card flex flex-col items-center justify-center p-8 text-center"
        >
          <span className={`text-xs font-mono px-2 py-0.5 rounded border mb-6 ${TYPE_BADGE[item.type]}`}>
            {item.type}
          </span>
          <p className="font-display text-3xl text-text-primary leading-tight">{item.front}</p>
          {tags.length > 0 && (
            <div className="flex gap-2 mt-6 flex-wrap justify-center">
              {tags.map((t) => (
                <span key={t} className="text-xs font-mono text-text-muted bg-bg-elevated px-2 py-0.5 rounded">
                  {t}
                </span>
              ))}
            </div>
          )}
          <p className="text-text-muted text-sm font-mono mt-8">Press Space or click to reveal</p>
        </div>

        {/* Back */}
        <div
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', position: 'absolute', inset: 0 }}
          className="card flex flex-col items-center justify-center p-8 text-center border-accent-amber/20"
        >
          <p className="font-mono text-2xl text-accent-amber leading-tight">{item.back}</p>
          {item.example_front && (
            <div className="mt-6 border-t border-border pt-6 text-left w-full max-w-sm">
              <p className="text-text-secondary text-sm font-mono">{item.example_front}</p>
              {item.example_back && (
                <p className="text-text-muted text-sm font-mono mt-1 italic">{item.example_back}</p>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
