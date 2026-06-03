import { Router } from 'express'
import { z } from 'zod'
import { getNextDueItems, processReview } from '../services/srs'

const router = Router()

router.get('/next', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100)
  const items = getNextDueItems(limit)
  res.json(items)
})

const ReviewBody = z.object({
  item_id: z.number().int().positive(),
  quality: z.number().int().min(0).max(5),
})

router.post('/review', (req, res) => {
  const parsed = ReviewBody.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues })
    return
  }
  try {
    const result = processReview(parsed.data.item_id, parsed.data.quality)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: (err as Error).message })
  }
})

export default router
