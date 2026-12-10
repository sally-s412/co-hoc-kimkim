/**
 * Lưu Lời tiên sinh đã tạo (trên thiết bị). Khoá = user/hồ sơ/kỳ/ngày bắt đầu/múi giờ/inputHash/các phiên bản.
 * - Cùng khoá → trả lại bản đã lưu (ổn định khi reload, giữ generatedAt gốc).
 * - Sửa hồ sơ → inputHash đổi → khoá mới; bản cũ giữ lại làm lịch sử có nguồn gốc.
 * - Đổi múi giờ hoặc phiên bản engine/quy tắc/nội dung → khoá mới (vô hiệu cache có kiểm soát).
 * Ghi vào bộ nhớ chỉ diễn ra trong effect, không trong lúc render.
 */
import { useEffect, useMemo } from 'react'
import { read, write } from '../lib/storage'
import type { Profile } from '../profiles/profiles'
import { buildInsight, insightKey } from './engine'
import { periodRange, ymdKey } from './period'
import type { Insight, Period, YMD } from './types'

const KEY = 'insights.v1'
const MAX = 150
type Cache = Record<string, Insight>

/** Khoá tác vụ đang tạo — tránh tạo trùng khi nhiều component cùng yêu cầu. */
const inflight = new Map<string, Insight>()

export function getOrBuild(profile: Profile, period: Period, anchor: YMD, timeZone: string, now?: Date): { insight: Insight; cached: boolean; key: string } {
  const start = periodRange(period, anchor).start
  const key = insightKey(profile, period, start, timeZone)
  const hit = read<Cache>(KEY, {})[key] ?? inflight.get(key)
  if (hit) return { insight: hit, cached: true, key }
  const insight = buildInsight({ profile, period, anchor, timeZone, now })
  inflight.set(key, insight)
  return { insight, cached: false, key }
}

export function persist(key: string, insight: Insight) {
  const cache = read<Cache>(KEY, {})
  if (cache[key]) {
    inflight.delete(key)
    return
  }
  const entries = Object.entries({ ...cache, [key]: insight }).sort((a, b) => b[1].generatedAt.localeCompare(a[1].generatedAt)).slice(0, MAX)
  write(KEY, Object.fromEntries(entries))
  inflight.delete(key)
}

/** Các bản đã lưu cho cùng hồ sơ + kỳ nhưng tính từ dữ liệu hồ sơ khác (trước khi sửa). */
export function previousVersions(profileId: string, period: Period, start: YMD, currentHash: string): Insight[] {
  return Object.values(read<Cache>(KEY, {})).filter(
    (i) => i.profileId === profileId && i.period === period && i.localStart === ymdKey(start) && i.inputHash !== currentHash,
  )
}

export function clearInsights(profileId?: string) {
  if (!profileId) return write(KEY, null)
  write(KEY, Object.fromEntries(Object.entries(read<Cache>(KEY, {})).filter(([, v]) => v.profileId !== profileId)))
}

export function useInsight(profile: Profile | undefined, period: Period, anchor: YMD, timeZone: string) {
  const anchorKey = ymdKey(anchor)
  const id = profile?.id
  const revision = profile?.revision
  const res = useMemo(
    () => (profile ? getOrBuild(profile, period, anchor, timeZone) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, revision, period, anchorKey, timeZone],
  )
  useEffect(() => {
    if (res && !res.cached) persist(res.key, res.insight)
  }, [res])
  return res?.insight ?? null
}
