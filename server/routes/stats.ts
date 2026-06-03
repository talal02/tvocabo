import { Router } from 'express'
import { getDb } from '../db/database'

const router = Router()

router.get('/overview', (_req, res) => {
  const db = getDb()
  const now = Math.floor(Date.now() / 1000)

  const total = (db.prepare('SELECT COUNT(*) as c FROM items').get() as { c: number }).c

  const dueToday = (
    db
      .prepare(
        `SELECT COUNT(DISTINCT i.id) as c FROM items i
         LEFT JOIN (
           SELECT item_id, MAX(reviewed_at) as max_at FROM reviews GROUP BY item_id
         ) latest ON latest.item_id = i.id
         LEFT JOIN reviews r ON r.item_id = i.id AND r.reviewed_at = latest.max_at
         WHERE r.id IS NULL OR r.next_review <= ?`
      )
      .get(now) as { c: number }
  ).c

  const byType = db
    .prepare('SELECT type, COUNT(*) as count FROM items GROUP BY type')
    .all() as { type: string; count: number }[]

  // Streak: consecutive days with at least one review
  const reviewDays = db
    .prepare(
      `SELECT DISTINCT (reviewed_at / 86400) as day
       FROM reviews
       ORDER BY day DESC`
    )
    .all() as { day: number }[]

  let streak = 0
  const todayDay = Math.floor(now / 86400)
  let expectedDay = todayDay

  for (const { day } of reviewDays) {
    if (day === expectedDay || day === expectedDay - 1) {
      if (day === expectedDay - 1 && streak === 0) {
        // Allow yesterday if no review yet today
        streak++
        expectedDay = day
      } else if (day === expectedDay) {
        streak++
        expectedDay = day - 1
      } else {
        break
      }
    } else {
      break
    }
  }

  // Overall accuracy
  const accuracyRow = db
    .prepare(
      `SELECT
         COUNT(*) as total,
         SUM(CASE WHEN quality >= 3 THEN 1 ELSE 0 END) as correct
       FROM reviews`
    )
    .get() as { total: number; correct: number }

  const accuracy =
    accuracyRow.total > 0
      ? Math.round((accuracyRow.correct / accuracyRow.total) * 100)
      : 0

  res.json({ total, dueToday, streak, accuracy, byType })
})

router.get('/heatmap', (_req, res) => {
  const db = getDb()
  const now = Math.floor(Date.now() / 1000)
  const ninetyDaysAgo = now - 90 * 86400

  const rows = db
    .prepare(
      `SELECT (reviewed_at / 86400) * 86400 as day_ts, COUNT(*) as count
       FROM reviews
       WHERE reviewed_at >= ?
       GROUP BY day_ts
       ORDER BY day_ts ASC`
    )
    .all(ninetyDaysAgo) as { day_ts: number; count: number }[]

  res.json(rows)
})

export default router
