import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { api } from '../lib/api'
import type { AppSettings } from '../lib/types'

const SESSION_SIZE_OPTIONS = [10, 20, 50, 100]

export default function Settings() {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => toast.error('Failed to load settings'))
  }, [])

  const save = async (patch: Partial<AppSettings>) => {
    if (!settings) return
    setSettings(Object.assign({}, settings, patch) as AppSettings)
    setSaving(true)
    try {
      await api.saveSettings(patch)
      toast.success('Saved')
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleGenerateReverses = async () => {
    setGenerating(true)
    try {
      const { created } = await api.generateReverses()
      if (created === 0) {
        toast.success('All cards already have a reverse — nothing to generate')
      } else {
        toast.success(`Created ${created} reverse card${created === 1 ? '' : 's'}`)
      }
    } catch {
      toast.error('Failed to generate reverse cards')
    } finally {
      setGenerating(false)
    }
  }

  if (!settings) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="shimmer h-8 w-48 rounded mb-8" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="shimmer h-20 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const autoReverse = settings.auto_reverse_on_import === 'true'
  const sessionSize = Number(settings.session_size)

  return (
    <motion.div
      className="max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="mb-10">
        <h1 className="font-display text-4xl text-text-primary mb-1">Settings</h1>
        <p className="text-text-muted font-mono text-sm">Configure your study experience</p>
      </div>

      <div className="space-y-4">
        {/* Session size */}
        <Section title="Session Size" description="How many cards to show per study session">
          <div className="flex gap-2">
            {SESSION_SIZE_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => save({ session_size: String(n) })}
                className={`px-5 py-2 rounded-xl text-sm font-mono border transition-all
                  ${sessionSize === n
                    ? 'bg-accent-amber/15 border-accent-amber text-accent-amber'
                    : 'border-border text-text-secondary hover:border-accent-amber/40 hover:text-text-primary'
                  }`}
              >
                {n}
              </button>
            ))}
          </div>
        </Section>

        {/* Reverse cards on import */}
        <Section
          title="Auto-Reverse on Import"
          description="Automatically create reverse cards (e.g. German→English) when importing a CSV"
        >
          <Toggle
            enabled={autoReverse}
            onChange={(v) => save({ auto_reverse_on_import: String(v) })}
          />
        </Section>

        {/* Generate reverses for existing cards */}
        <Section
          title="Generate Reverse Cards"
          description="Create reverse cards for all existing items that don't have one yet. Safe to run multiple times — won't duplicate."
        >
          <button
            onClick={handleGenerateReverses}
            disabled={generating}
            className="btn-amber disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Generate Reverse Cards'}
          </button>
        </Section>

        {/* Reverse ratio info */}
        <div className="card p-5 border-accent-teal/20">
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-2">How Reverse Cards Work</p>
          <p className="text-text-secondary text-sm leading-relaxed">
            Reverse cards are stored as separate items with the front and back swapped.
            They have their own SM-2 history, so you can be good at English→German but still
            need practice on German→English. They appear in your study queue just like regular cards.
          </p>
          <p className="text-text-muted text-xs font-mono mt-3">
            Reverse cards show a <span className="text-purple-400">↩ reverse</span> badge in the Library.
          </p>
        </div>

        {saving && (
          <p className="text-text-muted text-xs font-mono text-right">Saving…</p>
        )}
      </div>
    </motion.div>
  )
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-8">
        <div className="flex-1 min-w-0">
          <p className="text-text-primary text-sm font-sans font-medium mb-1">{title}</p>
          <p className="text-text-muted text-xs font-mono leading-relaxed">{description}</p>
        </div>
        <div className="shrink-0">{children}</div>
      </div>
    </div>
  )
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      aria-label={enabled ? 'Disable' : 'Enable'}
      aria-pressed={enabled}
      className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none
        ${enabled ? 'bg-accent-amber' : 'bg-bg-elevated border border-border'}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200
          ${enabled ? 'translate-x-6' : 'translate-x-0'}`}
      />
    </button>
  )
}
