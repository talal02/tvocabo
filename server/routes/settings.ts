import { Router } from 'express'
import { z } from 'zod'
import { getDb } from '../db/database'

const router = Router()

router.get('/', (_req, res) => {
  const db = getDb()
  const rows = db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[]
  const result: Record<string, string> = {}
  for (const { key, value } of rows) result[key] = value
  res.json(result)
})

const SettingsBody = z.record(z.string())

router.post('/', (req, res) => {
  const parsed = SettingsBody.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid settings body' })
    return
  }
  const db = getDb()
  const upsert = db.prepare(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  )
  const tx = db.transaction((entries: [string, string][]) => {
    for (const [k, v] of entries) upsert.run(k, v)
  })
  tx(Object.entries(parsed.data))
  res.json({ ok: true })
})

export default router
