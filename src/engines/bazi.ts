/**
 * Bát Tự / Tứ Trụ — engine xác định (deterministic).
 * Quy ước (hiển thị trong mục "Phương pháp"):
 *  - Trụ năm đổi tại thời điểm Lập Xuân (Mặt Trời ở 315°), không đổi tại Tết âm lịch.
 *  - Trụ tháng đổi tại 12 "tiết" (315°, 345°, 15°, … mỗi 30°), Dần là tháng bắt đầu từ Lập Xuân.
 *  - Thời điểm tiết khí tính theo Meeus ch.25 (sai số ~0,01° ≈ 15 phút) → nếu sinh trong ±30 phút quanh tiết, app cảnh báo.
 *  - Trụ ngày theo ngày dân dụng tại nơi sinh; mặc định đổi ngày lúc 23:00 (đầu giờ Tý), có thể chọn 00:00.
 *  - Can giờ theo "ngũ thử độn"; giờ Tý 23:00–23:59 dùng can của ngày kế tiếp.
 *  - Múi giờ lấy từ cơ sở dữ liệu IANA; tuỳ chọn hiệu chỉnh giờ mặt trời thực (kinh độ + phương trình thời gian).
 */
import { findSunLongitudeMoment, jdFromDate, jdToDate, jdUTToLocal, localToJdUT, sunLongitudeDeg, equationOfTimeMinutes } from './astro'
import {
  BRANCHES, BRANCH_ELEMENT, ELEMENTS, HIDDEN_STEMS, STEMS, STEM_ELEMENT, controls, dayBranch, dayStem, firstMonthStem, generates,
  hourBranch, isYang, mod, napAm, tenGod, yearBranch, yearStem, ziHourStem, type Element,
} from './canchi'
import { zoneOffsetMinutes } from './tz'

export const BAZI_METHOD = {
  id: 'kimkim-bazi',
  version: '1.1',
  label: 'Tứ Trụ theo tiết khí thiên văn (Tử Bình)',
  source: 'Thiên văn: Jean Meeus, Astronomical Algorithms ch.25. Quy tắc trụ: Tử Bình (năm theo Lập Xuân, tháng theo 12 tiết, ngũ hổ độn, ngũ thử độn).',
}

export const SOLAR_TERMS = [
  'Xuân phân', 'Thanh minh', 'Cốc vũ', 'Lập hạ', 'Tiểu mãn', 'Mang chủng', 'Hạ chí', 'Tiểu thử', 'Đại thử', 'Lập thu', 'Xử thử', 'Bạch lộ',
  'Thu phân', 'Hàn lộ', 'Sương giáng', 'Lập đông', 'Tiểu tuyết', 'Đại tuyết', 'Đông chí', 'Tiểu hàn', 'Đại hàn', 'Lập xuân', 'Vũ thủy', 'Kinh trập',
]
export const termNameAt = (lonDeg: number) => SOLAR_TERMS[Math.floor(mod(lonDeg, 360) / 15)]

export interface Pillar {
  stem: number
  branch: number
  label: string
  stemName: string
  branchName: string
  stemElement: Element
  branchElement: Element
  hidden: { stem: number; name: string; element: Element; tenGod: string }[]
  tenGod?: string
  napAm: string
}

export interface BaziInput {
  year: number
  month: number
  day: number
  /** null = không rõ giờ */
  hour: number | null
  minute: number | null
  timeZone: string
  longitude?: number
  trueSolarTime?: boolean
  dayBoundary?: '23' | '00'
  sex?: 'male' | 'female'
  approximate?: boolean
  /** cửa sổ giờ (phút) nếu giờ là ước lượng */
  approxWindowMinutes?: number
}

export interface LuckPillar {
  stem: number
  branch: number
  label: string
  /** tuổi bắt đầu (cận dưới nếu giờ chưa chắc chắn) */
  startAge: number
  /** cận trên — bằng startAge khi giờ sinh chính xác */
  startAgeMax: number
}

export interface AgeYM { years: number; months: number }

export interface BaziResult {
  year: Pillar
  month: Pillar
  day: Pillar
  hour: Pillar | null
  dayMaster: { stem: number; name: string; element: Element; yang: boolean }
  elementCounts: Record<Element, number>
  countedChars: number
  seasonState: { season: Element; state: 'Vượng' | 'Tướng' | 'Hưu' | 'Tù' | 'Tử'; explain: string }
  /**
   * Đại vận. Khi giờ sinh chính xác: startMin === startMax.
   * Khi chưa rõ giờ hoặc giờ ước lượng: là KHOẢNG tuổi khởi vận (không giả định 12:00).
   * null nếu thiếu giới tính, hoặc nếu chưa rõ giờ mà ngày sinh trùng ngày giao tiết (trụ tháng chưa xác định).
   */
  luck: {
    direction: 'thuận' | 'nghịch'
    precise: boolean
    startMin: AgeYM
    startMax: AgeYM
    pillars: LuckPillar[]
  } | null
  /** lý do không có đại vận (nếu luck === null) */
  luckUnavailable?: string
  warnings: string[]
  meta: {
    offsetMinutes: number
    jdUT: number
    sunLongitude: number
    solarTerm: string
    effectiveLocal: { year: number; month: number; day: number; hour: number | null; minute: number | null }
    trueSolarApplied: boolean
    dayBoundary: '23' | '00'
    prevJie: { name: string; local: ReturnType<typeof jdUTToLocal> }
    nextJie: { name: string; local: ReturnType<typeof jdUTToLocal> }
  }
}

function makePillar(stem: number, branch: number, dm?: number): Pillar {
  return {
    stem,
    branch,
    label: `${STEMS[stem]} ${BRANCHES[branch]}`,
    stemName: STEMS[stem],
    branchName: BRANCHES[branch],
    stemElement: STEM_ELEMENT[stem],
    branchElement: BRANCH_ELEMENT[branch],
    hidden: HIDDEN_STEMS[branch].map((s) => ({ stem: s, name: STEMS[s], element: STEM_ELEMENT[s], tenGod: dm === undefined ? '' : tenGod(dm, s) })),
    tenGod: dm === undefined ? undefined : tenGod(dm, stem),
    napAm: napAm(stem, branch).name,
  }
}

/** Kinh độ các "tiết" (mốc đổi tháng): 315 + 30k */
function jieAround(jdUT: number) {
  const lon = sunLongitudeDeg(jdUT)
  const idx = Math.floor(mod(lon - 315, 360) / 30) // 0 = tháng Dần
  const prevLon = mod(315 + idx * 30, 360)
  const prev = findSunLongitudeMoment(prevLon, jdUT - mod(lon - prevLon, 360) / 0.9856)
  const nextLon = mod(prevLon + 30, 360)
  const next = findSunLongitudeMoment(nextLon, prev + 30.4)
  return { lon, idx, prev, prevLon, next, nextLon }
}

function lapXuanJd(gregYear: number): number {
  return findSunLongitudeMoment(315, jdFromDate(4, 2, gregYear) - 0.5)
}

export function computeBazi(input: BaziInput): BaziResult {
  const warnings: string[] = []
  const dayBoundary = input.dayBoundary ?? '23'
  const timeKnown = input.hour !== null && input.minute !== null
  const h = timeKnown ? input.hour! : 12
  const mi = timeKnown ? input.minute! : 0
  const offsetMinutes = zoneOffsetMinutes(input.timeZone, input.year, input.month, input.day, h, mi)
  const jdUT = localToJdUT(input.year, input.month, input.day, h, mi, offsetMinutes)

  // Giờ dùng để tính trụ ngày & giờ (có thể hiệu chỉnh giờ mặt trời thực)
  let eff = { year: input.year, month: input.month, day: input.day, hour: h, minute: mi }
  let trueSolarApplied = false
  if (timeKnown && input.trueSolarTime && typeof input.longitude === 'number') {
    const solarOffset = input.longitude * 4 + equationOfTimeMinutes(jdUT) // phút
    eff = jdUTToLocal(jdUT, solarOffset)
    trueSolarApplied = true
  }

  // Trụ năm
  const lx = lapXuanJd(input.year)
  const solarYear = jdUT < lx ? input.year - 1 : input.year
  const yS = yearStem(solarYear)
  const yB = yearBranch(solarYear)

  // Trụ tháng
  const j = jieAround(jdUT)
  const mBranch = mod(2 + j.idx, 12)
  const mStem = mod(firstMonthStem(yS) + j.idx, 10)

  // Trụ ngày
  let dJd = jdFromDate(eff.day, eff.month, eff.year)
  const lateZi = timeKnown && eff.hour >= 23
  if (lateZi && dayBoundary === '23') dJd += 1
  const dS = dayStem(dJd)
  const dB = dayBranch(dJd)

  // Trụ giờ
  let hourPillar: Pillar | null = null
  if (timeKnown) {
    const hb = hourBranch(eff.hour)
    const stemDayJd = lateZi && dayBoundary === '00' ? dJd + 1 : dJd
    const hs = mod(ziHourStem(dayStem(stemDayJd)) + hb, 10)
    hourPillar = makePillar(hs, hb, dS)
  }

  // Cảnh báo ranh giới
  const window = input.approximate ? (input.approxWindowMinutes ?? 120) / 1440 : timeKnown ? 30 / 1440 : 0
  if (!timeKnown) {
    // giờ không rõ: kiểm tra tiết rơi vào chính ngày sinh
    const dayStart = localToJdUT(input.year, input.month, input.day, 0, 0, offsetMinutes)
    const dayEnd = dayStart + 1
    if ((j.prev >= dayStart && j.prev < dayEnd) || (j.next >= dayStart && j.next < dayEnd)) {
      warnings.push('Ngày sinh trùng ngày giao tiết. Khi chưa rõ giờ, trụ tháng (và có thể trụ năm nếu là Lập Xuân) chưa thể xác định chắc chắn.')
    }
    warnings.push('Chưa rõ giờ sinh: chỉ có 3 trụ (năm, tháng, ngày). Trụ giờ để trống; những gì phụ thuộc giờ (tuổi khởi vận) được hiển thị dạng khoảng, không tự giả định 12:00.')
  } else {
    const near = Math.min(Math.abs(jdUT - j.prev), Math.abs(j.next - jdUT))
    if (near < window) {
      warnings.push(
        input.approximate
          ? 'Khoảng giờ ước lượng chứa thời điểm giao tiết — trụ tháng có thể khác tuỳ giờ thật.'
          : 'Giờ sinh rất gần thời điểm giao tiết (±30 phút). Trụ tháng có thể khác nếu giờ ghi nhận lệch vài phút.',
      )
    }
    if (input.approximate) warnings.push('Giờ sinh là ước lượng: trụ giờ được tính theo khung giờ đã chọn.')
  }
  if (Math.abs(jdUT - lx) < Math.max(window, 1)) {
    if (!timeKnown) warnings.push('Ngày sinh sát Lập Xuân: trụ năm phụ thuộc giờ sinh.')
  }

  const dmStem = dS
  const yearP = makePillar(yS, yB, dmStem)
  const monthP = makePillar(mStem, mBranch, dmStem)
  const dayP = makePillar(dS, dB)
  dayP.hidden = dayP.hidden.map((x) => ({ ...x, tenGod: tenGod(dmStem, x.stem) }))

  // Đếm ngũ hành (thô): chỉ đếm can/chi lộ, mỗi ký tự 1 đơn vị
  const counts = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>
  const pillars = [yearP, monthP, dayP, ...(hourPillar ? [hourPillar] : [])]
  for (const p of pillars) {
    counts[p.stemElement]++
    counts[p.branchElement]++
  }

  // Nguyệt lệnh: trạng thái nhật chủ theo mùa sinh
  const seasonByBranch: Element[] = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy']
  const season = seasonByBranch[mBranch]
  const e = STEM_ELEMENT[dmStem]
  const state: BaziResult['seasonState']['state'] =
    e === season ? 'Vượng' : generates(season, e) ? 'Tướng' : generates(e, season) ? 'Hưu' : controls(e, season) ? 'Tù' : 'Tử'
  const stateExplain: Record<string, string> = {
    Vượng: 'Nhật chủ cùng hành với mùa sinh — được mùa.',
    Tướng: 'Mùa sinh sinh ra hành của nhật chủ — được nâng đỡ.',
    Hưu: 'Nhật chủ sinh ra hành của mùa — đang "cho đi" năng lượng.',
    Tù: 'Nhật chủ khắc hành của mùa — tốn sức.',
    Tử: 'Hành của mùa khắc nhật chủ — không được mùa.',
  }

  // Đại vận
  // Khoảng thời điểm sinh có thể: chính xác → 1 điểm; ước lượng → ±nửa khung giờ; không rõ giờ → trọn ngày dân dụng.
  let birthLo = jdUT
  let birthHi = jdUT
  if (!timeKnown) {
    birthLo = localToJdUT(input.year, input.month, input.day, 0, 0, offsetMinutes)
    birthHi = birthLo + 1 - 1 / 1440
  } else if (input.approximate) {
    const half = (input.approxWindowMinutes ?? 120) / 2 / 1440
    birthLo = jdUT - half
    birthHi = jdUT + half
  }
  const jieInsideRange = (j.prev >= birthLo && j.prev <= birthHi) || (j.next >= birthLo && j.next <= birthHi)
  let luck: BaziResult['luck'] = null
  let luckUnavailable: string | undefined
  if (!input.sex) {
    luckUnavailable = 'Cần giới tính theo quy ước truyền thống để xác định chiều đại vận.'
  } else if (jieInsideRange) {
    luckUnavailable = timeKnown
      ? 'Khung giờ ước lượng chứa thời điểm giao tiết nên trụ tháng — gốc của đại vận — chưa xác định. KimKim không hiển thị đại vận.'
      : 'Ngày sinh trùng ngày giao tiết và chưa rõ giờ, nên trụ tháng — gốc của đại vận — chưa xác định. KimKim không hiển thị đại vận.'
  } else {
    const forward = (isYang(yS) && input.sex === 'male') || (!isYang(yS) && input.sex === 'female')
    // Quy tắc: 3 ngày = 1 năm (1 ngày = 4 tháng), làm tròn tới tháng.
    const ageAt = (birth: number): AgeYM => {
      const days = forward ? j.next - birth : birth - j.prev
      const total = Math.round((days / 3) * 12)
      return { years: Math.floor(total / 12), months: total % 12 }
    }
    const a1 = ageAt(birthLo)
    const a2 = ageAt(birthHi)
    const toM = (a: AgeYM) => a.years * 12 + a.months
    const [startMin, startMax] = toM(a1) <= toM(a2) ? [a1, a2] : [a2, a1]
    const precise = toM(startMin) === toM(startMax)
    const pillarsL: LuckPillar[] = []
    for (let i = 1; i <= 8; i++) {
      const st = mod(mStem + (forward ? i : -i), 10)
      const b = mod(mBranch + (forward ? i : -i), 12)
      pillarsL.push({ stem: st, branch: b, label: `${STEMS[st]} ${BRANCHES[b]}`, startAge: startMin.years + (i - 1) * 10, startAgeMax: startMax.years + (i - 1) * 10 })
    }
    luck = { direction: forward ? 'thuận' : 'nghịch', precise, startMin, startMax, pillars: pillarsL }
    if (!timeKnown) warnings.push('Tuổi khởi vận hiển thị dạng khoảng (sinh từ 00:00 đến 23:59 của ngày đã nhập), không giả định 12:00.')
  }
  if (!timeKnown && dayBoundary === '23') {
    warnings.push('Nếu thực tế sinh sau 23:00, theo quy ước đổi ngày lúc 23:00 thì trụ ngày (và nhật chủ) sẽ là ngày kế tiếp.')
  }

  const toLocal = (jd: number) => jdUTToLocal(jd, offsetMinutes)
  return {
    year: yearP,
    month: monthP,
    day: dayP,
    hour: hourPillar,
    dayMaster: { stem: dmStem, name: STEMS[dmStem], element: e, yang: isYang(dmStem) },
    elementCounts: counts,
    countedChars: pillars.length * 2,
    seasonState: { season, state, explain: stateExplain[state] },
    luck,
    luckUnavailable,
    warnings,
    meta: {
      offsetMinutes,
      jdUT,
      sunLongitude: j.lon,
      solarTerm: termNameAt(j.lon),
      effectiveLocal: timeKnown ? eff : { year: input.year, month: input.month, day: input.day, hour: null, minute: null },
      trueSolarApplied,
      dayBoundary,
      prevJie: { name: termNameAt(j.prevLon + 0.01), local: toLocal(j.prev) },
      nextJie: { name: termNameAt(j.nextLon + 0.01), local: toLocal(j.next) },
    },
  }
}

/** Tiết (nửa tháng) của một ngày dương — dùng cho lịch (tính tại cuối ngày giờ VN). */
export function solarTermOfDay(d: number, m: number, y: number, tzHours = 7) {
  const jd = jdFromDate(d, m, y) + 0.5 - tzHours / 24 // cuối ngày địa phương
  const lon = sunLongitudeDeg(jd)
  const lonStart = sunLongitudeDeg(jd - 1)
  const idx = Math.floor(lon / 15)
  const startsToday = Math.floor(lonStart / 15) !== idx
  return { name: SOLAR_TERMS[idx], startsToday, lon, monthBranchIdx: mod(2 + Math.floor(mod(lon - 315, 360) / 30), 12) }
}

export { jdToDate }
