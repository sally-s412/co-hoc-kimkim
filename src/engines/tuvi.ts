/**
 * Tử Vi Đẩu Số — lớp bọc (adapter) quanh thư viện iztro (MIT, https://github.com/SylarLong/iztro).
 * iztro an sao theo hệ thống Tử Vi Đẩu Số Toàn Thư (Trung Hoa). KimKim đưa vào NGÀY ÂM LỊCH VIỆT NAM
 * (do engine âm lịch của KimKim tính), vì vậy các năm lịch Việt – Trung lệch nhau (vd. Tết 1985) vẫn an theo ngày âm Việt.
 * Lưu ý trường phái: một số sao phụ, cách tính Tứ Hoá năm Canh/ Nhâm và tên gọi có thể khác sách Tử Vi Việt Nam (Nam phái).
 */
import { astro } from 'iztro'
import { BRANCHES } from './canchi'
import { jdFromDate, jdToDate } from './astro'
import { lunarToSolar, solarToLunar } from './lunar'

export { TUVI_METHOD } from './tuviMethod'

export interface TuviStar {
  name: string
  brightness?: string
  mutagen?: string
  kind: 'major' | 'minor' | 'adjective'
}

export interface TuviPalace {
  index: number
  name: string
  stem: string
  branch: string
  branchIndex: number
  isBody: boolean
  isSoul: boolean
  major: TuviStar[]
  minor: TuviStar[]
  adjective: TuviStar[]
  decadal: [number, number]
  changsheng: string
}

export interface TuviChart {
  palaces: TuviPalace[]
  soulBranch: string
  bodyBranch: string
  soulStar: string
  bodyStar: string
  fiveElementsClass: string
  chineseDate: string
  lunarLabel: string
  timeLabel: string
  sign: string
  zodiac: string
}

export interface TuviInput {
  lunarYear: number
  lunarMonth: number
  lunarDay: number
  leap: boolean
  /** 0 = Tý sớm (00:00–00:59), 1..11 = Sửu..Hợi, 12 = Tý muộn (23:00–23:59) */
  timeIndex: number
  sex: 'male' | 'female'
}

export type TuviOutcome = { ok: true; chart: TuviChart } | { ok: false; reason: string }

export function computeTuvi(input: TuviInput): TuviOutcome {
  let a
  try {
    a = astro.byLunar(
      `${input.lunarYear}-${input.lunarMonth}-${input.lunarDay}`,
      input.timeIndex,
      input.sex,
      input.leap,
      true,
      'vi-VN',
    )
  } catch {
    return {
      ok: false,
      reason:
        'Engine an sao (iztro) không nhận ngày âm này. Thường do lịch âm Việt Nam và lịch âm Trung Hoa khác nhau về tháng nhuận hoặc tháng đủ/thiếu ở năm này. KimKim không tự "đoán" lá số trong trường hợp đó.',
    }
  }
  const raw = a.rawDates.lunarDate
  const expected = expectedEngineLunarDate(input)
  if (!expected) {
    return { ok: false, reason: 'Ngày âm lịch đã nhập không tồn tại trong lịch âm Việt Nam.' }
  }
  if (
    raw.lunarYear !== expected.year ||
    raw.lunarMonth !== expected.month ||
    raw.lunarDay !== expected.day ||
    raw.isLeap !== expected.leap
  ) {
    return {
      ok: false,
      reason:
        input.timeIndex === 12
          ? `Giờ Tý muộn được tính sang ngày âm kế tiếp. Theo lịch âm Việt Nam, ngày kế tiếp là ${fmtLunar(expected)}, nhưng engine an sao (theo lịch Trung Hoa) lại chuyển sang ${fmtLunar({ year: raw.lunarYear, month: raw.lunarMonth, day: raw.lunarDay, leap: raw.isLeap })}. Hai lịch khác nhau về độ dài tháng ở đây, nên KimKim không hiển thị lá số để tránh sai lệch.`
          : 'Ngày âm engine nhận được không khớp ngày âm Việt Nam đã nhập, nên KimKim không hiển thị lá số để tránh sai lệch.',
    }
  }
  const palaces: TuviPalace[] = a.palaces.map((p) => ({
    index: p.index,
    name: p.name,
    stem: p.heavenlyStem,
    branch: p.earthlyBranch,
    branchIndex: BRANCHES.indexOf(p.earthlyBranch as (typeof BRANCHES)[number]),
    isBody: p.isBodyPalace,
    isSoul: p.earthlyBranch === a.earthlyBranchOfSoulPalace,
    major: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen || undefined, kind: 'major' as const })),
    minor: p.minorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen || undefined, kind: 'minor' as const })),
    adjective: p.adjectiveStars.map((s) => ({ name: s.name, kind: 'adjective' as const })),
    decadal: [p.decadal.range[0], p.decadal.range[1]],
    changsheng: p.changsheng12,
  }))
  return {
    ok: true,
    chart: {
      palaces,
      soulBranch: a.earthlyBranchOfSoulPalace,
      bodyBranch: a.earthlyBranchOfBodyPalace,
      soulStar: a.soul,
      bodyStar: a.body,
      fiveElementsClass: a.fiveElementsClass,
      chineseDate: a.chineseDate,
      lunarLabel: `${raw.lunarDay}/${raw.lunarMonth}${raw.isLeap ? ' (nhuận)' : ''}/${raw.lunarYear}`,
      timeLabel: a.time,
      sign: a.sign,
      zodiac: a.zodiac,
    },
  }
}

/** Vị trí cung Mệnh theo công thức truyền thống: từ Dần đếm thuận theo tháng, nghịch theo giờ. */
export function soulBranchFormula(lunarMonth: number, hourBranchIdx: number): number {
  return (((2 + (lunarMonth - 1) - hourBranchIdx) % 12) + 12) % 12
}
/** Vị trí cung Thân: từ Dần đếm thuận theo tháng, thuận theo giờ. */
export function bodyBranchFormula(lunarMonth: number, hourBranchIdx: number): number {
  return (2 + (lunarMonth - 1) + hourBranchIdx) % 12
}

type LunarYMD = { year: number; month: number; day: number; leap: boolean }
const fmtLunar = (d: LunarYMD) => `${d.day}/${d.month}${d.leap ? ' (nhuận)' : ''}/${d.year} ÂL`

/**
 * Ngày âm mà engine PHẢI dùng để an sao.
 * - Giờ Tý sớm (0) … Hợi (11): chính ngày âm đã nhập.
 * - Giờ Tý muộn (12): ngày âm Việt Nam KẾ TIẾP (có thể sang tháng mới, tháng nhuận, hoặc năm mới).
 * Trả null nếu ngày nhập không tồn tại trong lịch âm Việt Nam.
 */
export function expectedEngineLunarDate(input: Pick<TuviInput, 'lunarYear' | 'lunarMonth' | 'lunarDay' | 'leap' | 'timeIndex'>): LunarYMD | null {
  const solar = lunarToSolar(input.lunarDay, input.lunarMonth, input.lunarYear, input.leap)
  if (!solar) return null
  if (input.timeIndex !== 12) return { year: input.lunarYear, month: input.lunarMonth, day: input.lunarDay, leap: input.leap }
  const next = jdToDate(jdFromDate(solar.day, solar.month, solar.year) + 1)
  const l = solarToLunar(next.day, next.month, next.year)
  return { year: l.year, month: l.month, day: l.day, leap: l.leap }
}
