import { Router } from 'express'
import { z } from 'zod'
import { getDb } from '../db/database'

const router = Router()

router.post('/start', (_req, res) => {
  const db = getDb()
  const result = db
    .prepare('INSERT INTO study_sessions (started_at) VALUES (unixepoch())')
    .run()
  res.json({ session_id: result.lastInsertRowid })
})

const EndBody = z.object({
  session_id: z.number().int().positive(),
  cards_reviewed: z.number().int().min(0).optional(),
  correct: z.number().int().min(0).optional(),
})

router.post('/end', (req, res) => {
  const parsed = EndBody.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues })
    return
  }
  const { session_id, cards_reviewed = 0, correct = 0 } = parsed.data
  const db = getDb()
  db.prepare(
    `UPDATE study_sessions
     SET ended_at = unixepoch(), cards_reviewed = ?, correct = ?
     WHERE id = ?`
  ).run(cards_reviewed, correct, session_id)
  res.json({ ok: true })
})

export default router
