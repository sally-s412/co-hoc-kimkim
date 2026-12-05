import { computeTuvi, type TuviOutcome } from '../engines/tuvi'
import { resolveProfile, tuviReadiness, type Profile } from './profiles'

export function tuviFor(p: Profile): TuviOutcome | null {
  const ready = tuviReadiness(p)
  if (!ready.ready) return null
  const r = resolveProfile(p)
  // Giờ Tý muộn: dùng ngày âm của ngày dương đã nhập, engine tự sang ngày kế (quy ước 23h)
  return computeTuvi({ lunarYear: r.lunar.y, lunarMonth: r.lunar.m, lunarDay: r.lunar.d, leap: r.lunar.leap, timeIndex: r.tuviTimeIndex!, sex: p.sex! })
}

