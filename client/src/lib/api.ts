import type {
  Item,
  ItemDetail,
  ReviewResult,
  StatsOverview,
  HeatmapEntry,
  UploadResult,
  Session,
  AppSettings,
} from './types'

const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(body.error ?? res.statusText)
  }
  return res.json() as Promise<T>
}

export const api = {
  // Items
  getItems: () => request<Item[]>('/items'),
  getItem: (id: number) => request<ItemDetail>(`/items/${id}`),
  updateItem: (id: number, data: Partial<Pick<Item, 'front' | 'back' | 'example_front' | 'example_back'>>) =>
    request<Item>(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteItem: (id: number) =>
    request<{ deleted: boolean }>(`/items/${id}`, { method: 'DELETE' }),

  // Study
  getNextDue: (limit = 20) => request<Item[]>(`/study/next?limit=${limit}`),
  submitReview: (item_id: number, quality: number) =>
    request<ReviewResult>('/study/review', {
      method: 'POST',
      body: JSON.stringify({ item_id, quality }),
    }),

  // Stats
  getOverview: () => request<StatsOverview>('/stats/overview'),
  getHeatmap: () => request<HeatmapEntry[]>('/stats/heatmap'),

  // Sessions
  startSession: () =>
    request<Session>('/sessions/start', { method: 'POST' }),
  endSession: (session_id: number, cards_reviewed: number, correct: number) =>
    request<{ ok: boolean }>('/sessions/end', {
      method: 'POST',
      body: JSON.stringify({ session_id, cards_reviewed, correct }),
    }),

  // Upload
  uploadCsv: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return fetch(`${BASE}/upload`, { method: 'POST', body: form }).then(async (r) => {
      if (!r.ok) {
        const b = await r.json().catch(() => ({ error: r.statusText }))
        throw new Error(b.error ?? r.statusText)
      }
      return r.json() as Promise<UploadResult>
    })
  },

  // Settings
  getSettings: () => request<AppSettings>('/settings'),
  saveSettings: (settings: Partial<AppSettings>) =>
    request<{ ok: boolean }>('/settings', { method: 'POST', body: JSON.stringify(settings) }),

  // Reverse cards
  generateReverses: () =>
    request<{ created: number }>('/items/generate-reverses', { method: 'POST' }),
}
