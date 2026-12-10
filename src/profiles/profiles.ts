import { markDeleted, read, uid, useStored, write } from '../lib/storage'
import { lunarToSolar, solarToLunar } from '../engines/lunar'
import { computeBazi, type BaziResult } from '../engines/bazi'
import { placeById } from '../engines/tz'
import { BRANCHES, HOUR_RANGES, ganzhiName, yearBranch, yearStem } from '../engines/canchi'

export type TimeMode = 'exact' | 'approx' | 'unknown'

export interface Profile {
  id: string
  name: string
  calendar: 'solar' | 'lunar'
  y: number
  m: number
  d: number
  lunarLeap: boolean
  timeMode: TimeMode
  hour?: number
  minute?: number
  /** khung giờ ước lượng: 0..11 = Tý..Hợi; 12 = Tý muộn (23h) */
  approxBranch?: number
  placeId: string
  customTimeZone?: string
  customLongitude?: number
  /** vĩ độ nơi sinh khi chọn 'Nơi khác' (chiêm tinh cần để tính cung nhà) */
  customLatitude?: number
  sex?: 'male' | 'female'
  trueSolarTime?: boolean
  revision: number
  createdAt: number
  updatedAt: number
  sample?: boolean
}

export const SAMPLE_PROFILES: Profile[] = [
  { id: 'sample-an', name: 'Mẫu · An', calendar: 'solar', y: 1992, m: 8, d: 15, lunarLeap: false, timeMode: 'exact', hour: 7, minute: 30, placeId: 'hn', sex: 'female', revision: 1, createdAt: 0, updatedAt: 0, sample: true },
  { id: 'sample-binh', name: 'Mẫu · Bình', calendar: 'lunar', y: 1990, m: 3, d: 10, lunarLeap: false, timeMode: 'approx', approxBranch: 4, placeId: 'hcm', sex: 'male', revision: 1, createdAt: 0, updatedAt: 0, sample: true },
  { id: 'sample-chi', name: 'Mẫu · Chi (không rõ giờ)', calendar: 'solar', y: 1998, m: 12, d: 2, lunarLeap: false, timeMode: 'unknown', placeId: 'dn', revision: 1, createdAt: 0, updatedAt: 0, sample: true },
]

const KEY = 'profiles'
export const useProfiles = () => useStored<Profile[]>(KEY, [])
export const allProfiles = (): Profile[] => [...read<Profile[]>(KEY, []), ...SAMPLE_PROFILES]
export const getProfile = (id?: string | null) => (id ? allProfiles().find((p) => p.id === id) : undefined)

export function saveProfile(p: Omit<Profile, 'id' | 'revision' | 'createdAt' | 'updatedAt'> & { id?: string }): Profile {
  const list = read<Profile[]>(KEY, [])
  const now = Date.now()
  const existing = p.id ? list.find((x) => x.id === p.id) : undefined
  const saved: Profile = existing
    ? { ...existing, ...p, id: existing.id, revision: existing.revision + 1, updatedAt: now }
    : { ...p, id: uid(), revision: 1, createdAt: now, updatedAt: now, sample: false }
  write(KEY, existing ? list.map((x) => (x.id === saved.id ? saved : x)) : [...list, saved])
  return saved
}

export function deleteProfile(id: string) {
  write(
    KEY,
    read<Profile[]>(KEY, []).filter((x) => x.id !== id),
  )
  markDeleted(id)
}

export interface Resolved {
  ok: boolean
  error?: string
  solar: { y: number; m: number; d: number }
  lunar: { y: number; m: number; d: number; leap: boolean }
  yearCanChi: string
  zodiacBranch: string
  timeZone: string
  longitude?: number
  latitude?: number
  placeName: string
  /** giờ đại diện để tính (null khi không rõ) */
  hour: number | null
  minute: number | null
  timeLabel: string
  tuviTimeIndex: number | null
}

export function approxRepresentative(b: number): { hour: number; minute: number } {
  if (b === 0) return { hour: 0, minute: 30 }
  if (b === 12) return { hour: 23, minute: 30 }
  return { hour: b * 2, minute: 0 }
}
export const APPROX_OPTIONS = [
  { value: 0, label: 'Tý sớm (00:00–00:59)' },
  ...HOUR_RANGES.slice(1).map((h) => ({ value: h.index, label: h.label })),
  { value: 12, label: 'Tý muộn (23:00–23:59)' },
]

export function resolveProfile(p: Profile): Resolved {
  const place = placeById(p.placeId)
  const timeZone = place?.timeZone ?? p.customTimeZone ?? 'Asia/Ho_Chi_Minh'
  const longitude = place?.longitude ?? p.customLongitude
  const latitude = place?.latitude ?? p.customLatitude
  const placeName = place?.name ?? (p.customTimeZone ? `Nơi khác (${p.customTimeZone})` : 'Chưa rõ')
  let solar = { y: p.y, m: p.m, d: p.d }
  let lunar: Resolved['lunar']
  const base = { timeZone, longitude, latitude, placeName }
  if (p.calendar === 'lunar') {
    const s = lunarToSolar(p.d, p.m, p.y, p.lunarLeap)
    if (!s) {
      return {
        ok: false,
        error: p.lunarLeap ? `Năm ${p.y} âm lịch không có tháng ${p.m} nhuận.` : `Ngày ${p.d}/${p.m} âm lịch năm ${p.y} không tồn tại (tháng thiếu chỉ có 29 ngày).`,
        solar,
        lunar: { y: p.y, m: p.m, d: p.d, leap: p.lunarLeap },
        yearCanChi: '',
        zodiacBranch: '',
        hour: null,
        minute: null,
        timeLabel: '',
        tuviTimeIndex: null,
        ...base,
      }
    }
    solar = { y: s.year, m: s.month, d: s.day }
    lunar = { y: p.y, m: p.m, d: p.d, leap: p.lunarLeap }
  } else {
    const l = solarToLunar(p.d, p.m, p.y)
    lunar = { y: l.year, m: l.month, d: l.day, leap: l.leap }
  }
  let hour: number | null = null
  let minute: number | null = null
  let timeLabel = 'Không rõ giờ sinh'
  let tuviTimeIndex: number | null = null
  if (p.timeMode === 'exact' && p.hour !== undefined) {
    hour = p.hour
    minute = p.minute ?? 0
    timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    tuviTimeIndex = hour === 23 ? 12 : Math.floor((hour + 1) / 2) % 12
  } else if (p.timeMode === 'approx' && p.approxBranch !== undefined) {
    const r = approxRepresentative(p.approxBranch)
    hour = r.hour
    minute = r.minute
    timeLabel = `Khoảng giờ ${APPROX_OPTIONS.find((o) => o.value === p.approxBranch)?.label ?? ''}`
    tuviTimeIndex = p.approxBranch
  }
  return {
    ok: true,
    solar,
    lunar,
    yearCanChi: ganzhiName(yearStem(lunar.y), yearBranch(lunar.y)),
    zodiacBranch: BRANCHES[yearBranch(lunar.y)],
    hour,
    minute,
    timeLabel,
    tuviTimeIndex,
    ...base,
  }
}

export function baziFor(p: Profile, dayBoundary: '23' | '00' = '23'): BaziResult | null {
  const r = resolveProfile(p)
  if (!r.ok) return null
  return computeBazi({
    year: r.solar.y,
    month: r.solar.m,
    day: r.solar.d,
    hour: r.hour,
    minute: r.minute,
    timeZone: r.timeZone,
    longitude: r.longitude,
    trueSolarTime: !!p.trueSolarTime,
    dayBoundary,
    sex: p.sex,
    approximate: p.timeMode === 'approx',
    approxWindowMinutes: p.approxBranch === 0 || p.approxBranch === 12 ? 60 : 120,
  })
}

export type TuviReadiness = { ready: true } | { ready: false; reasons: string[] }
export function tuviReadiness(p: Profile): TuviReadiness {
  const reasons: string[] = []
  const r = resolveProfile(p)
  if (!r.ok) reasons.push(r.error!)
  if (r.tuviTimeIndex === null) reasons.push('Tử Vi cần giờ sinh (chính xác hoặc khung giờ ước lượng) để an cung Mệnh.')
  if (!p.sex) reasons.push('Tử Vi cần giới tính theo quy ước truyền thống để xác định chiều đại hạn và một số sao.')
  return reasons.length ? { ready: false, reasons } : { ready: true }
}

export const profileLabel = (p: Profile) => p.name || 'Hồ sơ không tên'
export function profileSummary(p: Profile): string {
  const r = resolveProfile(p)
  if (!r.ok) return r.error ?? ''
  return `${r.solar.d}/${r.solar.m}/${r.solar.y} DL · ${r.lunar.d}/${r.lunar.m}${r.lunar.leap ? 'N' : ''}/${r.lunar.y} ÂL · ${r.yearCanChi} · ${r.timeLabel}`
}
