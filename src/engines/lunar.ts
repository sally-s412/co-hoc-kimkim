/**
 * Âm lịch Việt Nam.
 * Quy tắc: tháng âm bắt đầu từ ngày có trăng mới (sóc) theo giờ địa phương; tháng 11 âm chứa Đông chí;
 * năm có 13 tháng thì tháng nhuận là tháng đầu tiên (sau tháng 11) không chứa trung khí.
 * Múi giờ tính lịch: UTC+7 (áp dụng chính thức tại Việt Nam từ 8/8/1967 — lịch phía Bắc).
 * Trước năm 1968 lịch Việt Nam dùng UTC+8, nên engine tự chọn 8 cho các năm trước 1968.
 * Thuật toán theo mô tả công khai của Hồ Ngọc Đức; mã viết lại độc lập, dùng Meeus cho thiên văn.
 */
import { jdFromDate, jdToDate, newMoon } from './astro'

export const LUNAR_METHOD = {
  id: 'vn-lunar-hnd',
  version: '1.1',
  label: 'Âm lịch Việt Nam (thuật toán thiên văn, múi giờ UTC+7; UTC+8 trước 1968)',
  source: 'Hồ Ngọc Đức — "Âm lịch Việt Nam" (mô tả thuật toán), Jean Meeus — Astronomical Algorithms',
}

export function calendarTz(year: number): number {
  return year < 1968 ? 8 : 7
}

const rad = Math.PI / 180

/** Kinh độ Mặt Trời (radian) theo đúng biến thể công thức HNĐ — dùng để khớp lịch Việt Nam phổ biến. */
function sunLongitudeRad(jdn: number): number {
  const T = (jdn - 2451545.0) / 36525
  const T2 = T * T
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(rad * M)
  DL = DL + (0.019993 - 0.000101 * T) * Math.sin(rad * 2 * M) + 0.00029 * Math.sin(rad * 3 * M)
  let L = (L0 + DL) * rad
  L = L - Math.PI * 2 * Math.floor(L / (Math.PI * 2))
  return L
}

function getNewMoonDay(k: number, tz: number): number {
  return Math.floor(newMoon(k) + 0.5 + tz / 24)
}

/** Chỉ số cung hoàng đạo 30° (0..11) của Mặt Trời tại đầu ngày dayNumber (giờ địa phương). */
function getSunLongitudeIdx(dayNumber: number, tz: number): number {
  return Math.floor((sunLongitudeRad(dayNumber - 0.5 - tz / 24) / Math.PI) * 6)
}

function getLunarMonth11(yy: number, tz: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021
  const k = Math.floor(off / 29.530588853)
  let nm = getNewMoonDay(k, tz)
  const sunLong = getSunLongitudeIdx(nm, tz)
  if (sunLong >= 9) nm = getNewMoonDay(k - 1, tz)
  return nm
}

function getLeapMonthOffset(a11: number, tz: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5)
  let last = 0
  let i = 1
  let arc = getSunLongitudeIdx(getNewMoonDay(k + i, tz), tz)
  do {
    last = arc
    i++
    arc = getSunLongitudeIdx(getNewMoonDay(k + i, tz), tz)
  } while (arc !== last && i < 14)
  return i - 1
}

export interface LunarDate {
  day: number
  month: number
  year: number
  leap: boolean
  /** số ngày Julius của ngày dương tương ứng */
  jd: number
}

export function solarToLunar(dd: number, mm: number, yy: number): LunarDate {
  const tz = calendarTz(yy)
  const dayNumber = jdFromDate(dd, mm, yy)
  let k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853) + 1
  let monthStart = getNewMoonDay(k, tz)
  // Ước lượng k có thể lệch một kỳ trăng (vd. 19/4/1939, 22/3/1947, 7/5/2054, 9/4/2062 từng ra "ngày 0") → lùi tới khi sóc ≤ ngày.
  while (monthStart > dayNumber) monthStart = getNewMoonDay(--k, tz)
  let a11 = getLunarMonth11(yy, tz)
  let b11 = a11
  let lunarYear: number
  if (a11 >= monthStart) {
    lunarYear = yy
    a11 = getLunarMonth11(yy - 1, tz)
  } else {
    lunarYear = yy + 1
    b11 = getLunarMonth11(yy + 1, tz)
  }
  const lunarDay = dayNumber - monthStart + 1
  const diff = Math.floor((monthStart - a11) / 29)
  let lunarLeap = false
  let lunarMonth = diff + 11
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, tz)
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10
      if (diff === leapMonthDiff) lunarLeap = true
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1
  return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap, jd: dayNumber }
}

/** Trả về null nếu ngày âm không tồn tại (ví dụ tháng nhuận không có trong năm đó, hoặc ngày 30 ở tháng thiếu). */
export function lunarToSolar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: boolean,
): { day: number; month: number; year: number; jd: number } | null {
  // solarToLunar là định nghĩa chuẩn (múi giờ chọn theo NĂM DƯƠNG của ngày). Quanh mốc 1967/1968,
  // một ngày âm có thể nằm ở năm dương khác năm âm → thử cả hai múi giờ và chỉ nhận kết quả đổi ngược khớp.
  const tzs = lunarYear === 1967 || lunarYear === 1968 ? [7, 8] : [calendarTz(lunarYear)]
  for (const tz of tzs) {
    const r = lunarToSolarTz(lunarDay, lunarMonth, lunarYear, lunarLeap, tz)
    if (!r) continue
    const back = solarToLunar(r.day, r.month, r.year)
    if (back.day === lunarDay && back.month === lunarMonth && back.year === lunarYear && back.leap === lunarLeap) return r
  }
  return null
}

function lunarToSolarTz(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: boolean,
  tz: number,
): { day: number; month: number; year: number; jd: number } | null {
  let a11: number, b11: number
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, tz)
    b11 = getLunarMonth11(lunarYear, tz)
  } else {
    a11 = getLunarMonth11(lunarYear, tz)
    b11 = getLunarMonth11(lunarYear + 1, tz)
  }
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853)
  let off = lunarMonth - 11
  if (off < 0) off += 12
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, tz)
    let leapMonth = leapOff - 2
    if (leapMonth < 0) leapMonth += 12
    if (lunarLeap && lunarMonth !== leapMonth) return null
    if (lunarLeap || off >= leapOff) off += 1
  } else if (lunarLeap) {
    return null
  }
  const monthStart = getNewMoonDay(k + off, tz)
  const nextStart = getNewMoonDay(k + off + 1, tz)
  if (lunarDay < 1 || lunarDay > nextStart - monthStart) return null
  const jd = monthStart + lunarDay - 1
  return { ...jdToDate(jd), jd }
}

/** Tháng nhuận của năm âm (1..12) hoặc 0 nếu không nhuận. */
export function leapMonthOfYear(lunarYear: number): number {
  for (let m = 1; m <= 12; m++) {
    if (lunarToSolar(1, m, lunarYear, true)) return m
  }
  return 0
}

/** Số ngày của tháng âm (29 hoặc 30). */
export function lunarMonthLength(month: number, year: number, leap: boolean): number {
  return lunarToSolar(30, month, year, leap) ? 30 : 29
}

export function daysInSolarMonth(m: number, y: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

/** Ngày dương hôm nay theo một múi giờ IANA. */
export function todayInZone(timeZone = 'Asia/Ho_Chi_Minh'): { day: number; month: number; year: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return { day: get('day'), month: get('month'), year: get('year') }
}
