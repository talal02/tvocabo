export interface Item {
  id: number
  type: 'word' | 'sentence' | 'grammar'
  front: string
  back: string
  example_front: string | null
  example_back: string | null
  tags: string
  is_reverse: number
  created_at: number
  // from join
  ease_factor?: number
  interval?: number
  repetitions?: number
  next_review?: number
  last_quality?: number
}

export interface AppSettings {
  session_size: string
  auto_reverse_on_import: string
  reverse_ratio: string
  [key: string]: string
}

export interface ReviewRecord {
  id: number
  item_id: number
  reviewed_at: number
  quality: number
  ease_factor: number
  interval: number
  repetitions: number
  next_review: number
}

export interface ItemDetail extends Item {
  reviewHistory: ReviewRecord[]
}

export interface ReviewResult {
  item_id: number
  ease_factor: number
  interval: number
  repetitions: number
  next_review: number
}

export interface StatsOverview {
  total: number
  dueToday: number
  streak: number
  accuracy: number
  byType: { type: string; count: number }[]
}

export interface HeatmapEntry {
  day_ts: number
  count: number
}

export interface UploadResult {
  inserted: number
  errors: { row: number; message: string }[]
}

export interface Session {
  session_id: number
}
