import { getDb } from '../db/database'

export interface Item {
  id: number
  type: 'word' | 'sentence' | 'grammar'
  front: string
  back: string
  example_front: string | null
  example_back: string | null
  tags: string
  created_at: number
}

export interface ReviewState {
  ease_factor: number
  interval: number
  repetitions: number
  next_review: number
}

export interface ReviewResult extends ReviewState {
  item_id: number
}

/**
 * SM-2 algorithm. Returns updated review state.
 */
export function sm2(
  quality: number,
  prev: { ease_factor: number; interval: number; repetitions: number }
): ReviewState {
  if (quality < 0 || quality > 5) throw new Error('Quality must be 0-5')

  let { ease_factor, interval, repetitions } = prev

  if (quality < 3) {
    repetitions = 0
    interval = 1
  } else {
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * ease_factor)
    }
    repetitions += 1
  }

  ease_factor = ease_factor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  if (ease_factor < 1.3) ease_factor = 1.3

  const next_review = Math.floor(Date.now() / 1000) + interval * 86400

  return { ease_factor, interval, repetitions, next_review }
}

export function processReview(item_id: number, quality: number): ReviewResult {
  const db = getDb()
  const now = Math.floor(Date.now() / 1000)

  // Get latest review for this item
  const latest = db
    .prepare(
      `SELECT ease_factor, interval, repetitions FROM reviews
       WHERE item_id = ? ORDER BY reviewed_at DESC LIMIT 1`
    )
    .get(item_id) as { ease_factor: number; interval: number; repetitions: number } | undefined

  const prev = latest ?? { ease_factor: 2.5, interval: 1, repetitions: 0 }
  const result = sm2(quality, prev)

  db.prepare(
    `INSERT INTO reviews (item_id, reviewed_at, quality, ease_factor, interval, repetitions, next_review)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(item_id, now, quality, result.ease_factor, result.interval, result.repetitions, result.next_review)

  return { item_id, ...result }
}

export function getNextDueItems(limit: number): Item[] {
  const db = getDb()
  const now = Math.floor(Date.now() / 1000)

  // Items with no reviews OR latest next_review <= now
  return db
    .prepare(
      `SELECT i.*
       FROM items i
       LEFT JOIN (
         SELECT item_id, MAX(reviewed_at) as max_at
         FROM reviews
         GROUP BY item_id
       ) latest ON latest.item_id = i.id
       LEFT JOIN reviews r ON r.item_id = i.id AND r.reviewed_at = latest.max_at
       WHERE r.id IS NULL OR r.next_review <= ?
       ORDER BY COALESCE(r.next_review, 0) ASC
       LIMIT ?`
    )
    .all(now, limit) as Item[]
}
