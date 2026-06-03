import { Router } from 'express'
import { getDb } from '../db/database'

const router = Router()

router.get('/', (_req, res) => {
  const db = getDb()
  const items = db
    .prepare(
      `SELECT i.*,
         r.ease_factor, r.interval, r.repetitions, r.next_review, r.quality as last_quality
       FROM items i
       LEFT JOIN (
         SELECT item_id, MAX(reviewed_at) as max_at
         FROM reviews GROUP BY item_id
       ) latest ON latest.item_id = i.id
       LEFT JOIN reviews r ON r.item_id = i.id AND r.reviewed_at = latest.max_at
       ORDER BY i.created_at DESC`
    )
    .all()
  res.json(items)
})

router.get('/:id', (req, res) => {
  const db = getDb()
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id)
  if (!item) {
    res.status(404).json({ error: 'Item not found' })
    return
  }
  const history = db
    .prepare('SELECT * FROM reviews WHERE item_id = ? ORDER BY reviewed_at ASC')
    .all(req.params.id)
  res.json({ ...item as object, reviewHistory: history })
})

router.patch('/:id', (req, res) => {
  const db = getDb()
  const { front, back, example_front, example_back } = req.body as {
    front?: string
    back?: string
    example_front?: string
    example_back?: string
  }
  db.prepare(
    `UPDATE items SET
       front = COALESCE(?, front),
       back = COALESCE(?, back),
       example_front = COALESCE(?, example_front),
       example_back = COALESCE(?, example_back)
     WHERE id = ?`
  ).run(front ?? null, back ?? null, example_front ?? null, example_back ?? null, req.params.id)
  const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id)
  res.json(updated)
})

router.delete('/:id', (req, res) => {
  const db = getDb()
  const result = db.prepare('DELETE FROM items WHERE id = ?').run(req.params.id)
  if (result.changes === 0) {
    res.status(404).json({ error: 'Item not found' })
    return
  }
  res.json({ deleted: true })
})

// Generate reverse cards for all forward items that don't have one yet
router.post('/generate-reverses', (_req, res) => {
  const db = getDb()

  const forwards = db
    .prepare(`SELECT * FROM items WHERE is_reverse = 0`)
    .all() as {
      id: number
      type: string
      front: string
      back: string
      example_front: string | null
      example_back: string | null
      tags: string
    }[]

  const insert = db.prepare(
    `INSERT INTO items (type, front, back, example_front, example_back, tags, is_reverse)
     VALUES (@type, @front, @back, @example_front, @example_back, @tags, 1)`
  )

  let created = 0
  const tx = db.transaction(() => {
    for (const item of forwards) {
      const exists = db
        .prepare(
          `SELECT id FROM items WHERE is_reverse = 1 AND front = ? AND back = ?`
        )
        .get(item.back, item.front)
      if (!exists) {
        insert.run({
          type: item.type,
          front: item.back,
          back: item.front,
          example_front: item.example_back ?? null,
          example_back: item.example_front ?? null,
          tags: item.tags,
        })
        created++
      }
    }
  })
  tx()

  res.json({ created })
})

export default router
