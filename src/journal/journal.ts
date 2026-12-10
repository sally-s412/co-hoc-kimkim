import { markDeleted, read, uid, useStored, write } from '../lib/storage'
import { getProfile } from '../profiles/profiles'

export type EntryKind = 'tuvi' | 'bazi' | 'compat' | 'iching' | 'xam' | 'date' | 'note' | 'insight' | 'maihoa'
export const KIND_LABEL: Record<EntryKind, string> = {
  tuvi: 'Tử Vi', bazi: 'Bát Tự', compat: 'Tương hợp', iching: 'Kinh Dịch', xam: 'Xin xăm', date: 'Chọn ngày', note: 'Ghi chép', insight: 'Vận trình', maihoa: 'Mai Hoa',
}

export interface JournalEntry {
  id: string
  kind: EntryKind
  title: string
  subtitle?: string
  createdAt: number
  /** lần sửa cuối (đồng bộ dùng để chọn bản mới hơn) */
  updatedAt?: number
  /** liên kết tới trang xem lại */
  link?: string
  profileRefs?: { id: string; revision: number }[]
  data?: Record<string, unknown>
  note?: string
}

const KEY = 'journal'
export const useJournal = () => useStored<JournalEntry[]>(KEY, [])

export function addEntry(e: Omit<JournalEntry, 'id' | 'createdAt'>): JournalEntry {
  const now = Date.now()
  const entry: JournalEntry = { ...e, id: uid(), createdAt: now, updatedAt: now }
  write(KEY, [entry, ...read<JournalEntry[]>(KEY, [])])
  return entry
}
export function updateEntry(id: string, patch: Partial<JournalEntry>) {
  write(KEY, read<JournalEntry[]>(KEY, []).map((x) => (x.id === id ? { ...x, ...patch, updatedAt: Date.now() } : x)))
}
export function removeEntry(id: string) {
  write(KEY, read<JournalEntry[]>(KEY, []).filter((x) => x.id !== id))
  markDeleted(id)
}

/** Kết quả có còn khớp hồ sơ không? (hồ sơ đã sửa/xoá → lỗi thời) */
export function staleness(e: JournalEntry): 'ok' | 'changed' | 'deleted' {
  if (!e.profileRefs?.length) return 'ok'
  for (const r of e.profileRefs) {
    const p = getProfile(r.id)
    if (!p) return 'deleted'
    if (p.revision !== r.revision) return 'changed'
  }
  return 'ok'
}
