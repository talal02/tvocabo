import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { api } from '../lib/api'

interface Props {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const FORMAT_TABS = [
  {
    label: 'Word',
    example: `type,front,back,tags
word,abandon,verlassen,"verbs,b1"
word,ephemeral,flüchtig,"adjectives,advanced"`,
  },
  {
    label: 'Sentence',
    example: `type,front,back,tags
sentence,"The meeting was postponed","Das Meeting wurde verschoben","business,b2"`,
  },
  {
    label: 'Grammar',
    example: `type,front,back,example_front,example_back,tags
grammar,"Konjunktiv II usage","Used for hypothetical/polite statements","If I were you...","Wenn ich du wäre...","grammar,subjunctive"`,
  },
]

export default function UploadModal({ open, onClose, onSuccess }: Props) {
  const [tab, setTab] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = useCallback((f: File) => {
    if (!f.name.endsWith('.csv')) {
      toast.error('Only .csv files are supported')
      return
    }
    setFile(f)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const f = e.dataTransfer.files[0]
      if (f) handleFile(f)
    },
    [handleFile]
  )

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    try {
      const result = await api.uploadCsv(file)
      toast.success(`Imported ${result.inserted} items`)
      if (result.errors.length) {
        toast.error(`${result.errors.length} rows had errors`)
      }
      onSuccess()
      onClose()
      setFile(null)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  if (!open) return null

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-2xl"
            style={{ transform: 'translate(-50%, -50%)' }}
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-bg-card border border-border rounded-2xl p-6 shadow-card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl text-text-primary">Import Vocabulary</h2>
                <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              {/* Drop zone */}
              <div
                className={`
                  border-2 border-dashed rounded-xl p-8 text-center mb-6 transition-colors cursor-pointer
                  ${dragging ? 'border-accent-amber bg-accent-amber/5' : 'border-border hover:border-accent-amber/40'}
                `}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById('csv-input')?.click()}
              >
                <input
                  id="csv-input"
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-3 text-text-muted">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                {file ? (
                  <p className="text-accent-amber font-mono text-sm">{file.name}</p>
                ) : (
                  <>
                    <p className="text-text-secondary text-sm">Drop your CSV here or click to browse</p>
                    <p className="text-text-muted text-xs font-mono mt-1">Supports all types: word, sentence, grammar</p>
                  </>
                )}
              </div>

              {/* Format guide */}
              <div className="mb-6">
                <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-3">CSV Format</p>
                <div className="flex gap-1 mb-2">
                  {FORMAT_TABS.map((t, i) => (
                    <button
                      key={i}
                      onClick={() => setTab(i)}
                      className={`px-3 py-1 text-xs font-mono rounded-lg transition-colors
                        ${tab === i ? 'bg-accent-amber/20 text-accent-amber' : 'text-text-muted hover:text-text-secondary'}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <pre className="bg-bg text-text-secondary text-xs font-mono p-3 rounded-xl border border-border overflow-x-auto">
                  {FORMAT_TABS[tab].example}
                </pre>
              </div>

              <div className="flex gap-3 justify-end">
                <button className="btn-ghost" onClick={onClose}>Cancel</button>
                <button
                  className="btn-amber disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!file || uploading}
                  onClick={handleUpload}
                >
                  {uploading ? 'Uploading...' : 'Import CSV'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
