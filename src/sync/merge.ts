/**
 * Gộp dữ liệu giữa các máy — thuần, không phụ thuộc trình duyệt.
 * - Bản ghi (hồ sơ, nhật ký) gộp theo id; bản có updatedAt (hoặc createdAt) lớn hơn thắng; hoà thì chọn theo nội dung (ổn định).
 * - Bia mộ (id → thời điểm xoá): bản ghi bị loại nếu xoá SAU lần sửa cuối của nó. Bia mộ quá 400 ngày được bỏ.
 * - Cài đặt đồng bộ (múi giờ, hồ sơ chính): bản đổi sau thắng.
 */

export interface SyncRecord { id: string; createdAt?: number; updatedAt?: number }
export interface SyncSettings { timeZone?: string; primaryProfileId?: string; updatedAt?: number }
export interface Snapshot<P extends SyncRecord = SyncRecord, J extends SyncRecord = SyncRecord> {
  schema: 1
  profiles: P[]
  journal: J[]
  tombstones: Record<string, number>
  settings: SyncSettings
}

export const TOMBSTONE_TTL = 400 * 86400000
const stamp = (r: SyncRecord) => r.updatedAt ?? r.createdAt ?? 0

export function mergeTombstones(a: Record<string, number>, b: Record<string, number>, now: number): Record<string, number> {
  const out: Record<string, number> = {}
  for (const src of [a, b]) for (const [id, t] of Object.entries(src)) {
    if (typeof t !== 'number' || now - t > TOMBSTONE_TTL) continue
    out[id] = Math.max(out[id] ?? 0, t)
  }
  return out
}

export function mergeRecords<T extends SyncRecord>(a: T[], b: T[], tomb: Record<string, number>): T[] {
  const by = new Map<string, T>()
  for (const r of [...a, ...b]) {
    if (!r || typeof r.id !== 'string') continue
    const cur = by.get(r.id)
    if (!cur) { by.set(r.id, r); continue }
    const d = stamp(r) - stamp(cur)
    if (d > 0 || (d === 0 && JSON.stringify(r) > JSON.stringify(cur))) by.set(r.id, r)
  }
  return [...by.values()].filter((r) => !(tomb[r.id] && tomb[r.id] >= stamp(r)))
}

export function mergeSnapshots<P extends SyncRecord, J extends SyncRecord>(local: Snapshot<P, J>, remote: Snapshot<P, J> | null, now: number): Snapshot<P, J> {
  if (!remote) return { ...local, tombstones: mergeTombstones(local.tombstones, {}, now) }
  const tombstones = mergeTombstones(local.tombstones, remote.tombstones ?? {}, now)
  const profiles = mergeRecords(local.profiles, remote.profiles ?? [], tombstones).sort((x, y) => (x.createdAt ?? 0) - (y.createdAt ?? 0) || x.id.localeCompare(y.id))
  const journal = mergeRecords(local.journal, remote.journal ?? [], tombstones).sort((x, y) => (y.createdAt ?? 0) - (x.createdAt ?? 0) || x.id.localeCompare(y.id))
  const ls = local.settings ?? {}
  const rs = remote.settings ?? {}
  const settings = (rs.updatedAt ?? 0) > (ls.updatedAt ?? 0) ? rs : ls
  return { schema: 1, profiles, journal, tombstones, settings }
}

/** So sánh nội dung (bỏ qua thứ tự khoá đã được cố định bằng sort). */
export const sameSnapshot = (a: Snapshot | null, b: Snapshot | null) => JSON.stringify(a) === JSON.stringify(b)
