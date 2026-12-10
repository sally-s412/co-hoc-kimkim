import type { Period, YMD } from './types'

/** Lịch dương thuần (UTC) để cộng ngày, không phụ thuộc múi giờ của máy. */
const toUTC = (a: YMD) => Date.UTC(a.y, a.m - 1, a.d)
const fromUTC = (ms: number): YMD => {
  const t = new Date(ms)
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }
}

export const addDays = (a: YMD, n: number): YMD => fromUTC(toUTC(a) + n * 86400000)
export const ymdKey = (a: YMD) => `${a.y}-${String(a.m).padStart(2, '0')}-${String(a.d).padStart(2, '0')}`
export const parseYmd = (s: string): YMD | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return null
  const v = { y: +m[1], m: +m[2], d: +m[3] }
  return ymdKey(fromUTC(toUTC(v))) === s ? v : null
}
export const sameDay = (a: YMD, b: YMD) => a.y === b.y && a.m === b.m && a.d === b.d
export const compareYmd = (a: YMD, b: YMD) => toUTC(a) - toUTC(b)
/** 0 = Chủ nhật … 6 = Thứ bảy */
export const weekday = (a: YMD) => new Date(toUTC(a)).getUTCDay()

/** Ngày dương hiện tại theo một múi giờ IANA. `now` cho phép kiểm thử. */
export function localToday(timeZone: string, now: Date = new Date()): YMD {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return { y: get('year'), m: get('month'), d: get('day') }
}

/** Kỳ chứa ngày `a`: ngày; tuần bắt đầu Thứ Hai; tháng theo dương lịch. Kết thúc là mốc loại trừ. */
export function periodRange(period: Period, a: YMD): { start: YMD; endExclusive: YMD } {
  if (period === 'day') return { start: a, endExclusive: addDays(a, 1) }
  if (period === 'week') {
    const back = (weekday(a) + 6) % 7 // Thứ Hai = 0
    const start = addDays(a, -back)
    return { start, endExclusive: addDays(start, 7) }
  }
  const start = { y: a.y, m: a.m, d: 1 }
  const endExclusive = a.m === 12 ? { y: a.y + 1, m: 1, d: 1 } : { y: a.y, m: a.m + 1, d: 1 }
  return { start, endExclusive }
}

export function daysIn(range: { start: YMD; endExclusive: YMD }): YMD[] {
  const out: YMD[] = []
  for (let d = range.start; compareYmd(d, range.endExclusive) < 0; d = addDays(d, 1)) out.push(d)
  return out
}

/** Dịch kỳ sang trước/sau `n` lần. */
export function shiftPeriod(period: Period, a: YMD, n: number): YMD {
  if (period === 'day') return addDays(a, n)
  if (period === 'week') return addDays(periodRange('week', a).start, 7 * n)
  const idx = a.y * 12 + (a.m - 1) + n
  return { y: Math.floor(idx / 12), m: (idx % 12) + 1, d: 1 }
}

const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
export const shortDay = (a: YMD) => `${WD[weekday(a)]} ${a.d}/${a.m}`
export function periodLabel(period: Period, a: YMD): string {
  const r = periodRange(period, a)
  if (period === 'day') return `${['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][weekday(a)]}, ${a.d}/${a.m}/${a.y}`
  if (period === 'week') {
    const last = addDays(r.endExclusive, -1)
    return `Tuần ${r.start.d}/${r.start.m} – ${last.d}/${last.m}/${last.y}`
  }
  return `Tháng ${a.m}/${a.y}`
}
