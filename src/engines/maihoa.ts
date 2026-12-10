/**
 * Mai Hoa Dịch Số (Thiệu Khang Tiết) — lập quẻ theo số Tiên Thiên.
 *
 * Số Tiên Thiên: Càn 1 · Đoài 2 · Ly 3 · Chấn 4 · Tốn 5 · Khảm 6 · Cấn 7 · Khôn 8.
 * Số chia 8 lấy dư (dư 0 → 8) ra quẻ đơn; chia 6 lấy dư (dư 0 → 6) ra hào động.
 *
 * 1. Theo thời gian (Niên – Nguyệt – Nhật – Thời):
 *    quẻ trên = (chi năm + tháng âm + ngày âm) mod 8; quẻ dưới = (tổng trên + chi giờ) mod 8;
 *    hào động = (tổng trên + chi giờ) mod 6. Chi tính số Tý = 1 … Hợi = 12; năm, tháng, ngày theo âm lịch Việt Nam.
 *    Từ 23:00 là giờ Tý của ngày hôm sau (cùng mốc đổi ngày với Bát Tự).
 * 2. Theo hai con số: quẻ trên = số thứ nhất mod 8; quẻ dưới = số thứ hai mod 8;
 *    hào động = (hai số + chi giờ lúc lập quẻ) mod 6.
 *
 * Quẻ hỗ: hào 2-3-4 làm quẻ dưới, hào 3-4-5 làm quẻ trên. Quẻ biến: đổi hào động.
 * Thể/Dụng: quẻ đơn chứa hào động là Dụng, quẻ còn lại là Thể; luận bằng sinh khắc ngũ hành giữa hai quẻ.
 */
import { BRANCHES, controls, generates, hourBranch, yearBranch, type Element } from './canchi'
import { hexagramNumber, TRIGRAMS, trigramByBits } from './iching'
import { solarToLunar } from './lunar'

export const MAIHOA_METHOD = {
  id: 'maihoa-tienthien',
  version: '1.0',
  label: 'Mai Hoa Dịch Số — số Tiên Thiên, khởi quẻ theo thời gian hoặc hai con số',
  source:
    'Theo "Mai Hoa Dịch Số" (Thiệu Ung). Đã kiểm với hai ví dụ trong sách: Quan mai chiêm (năm Thìn, tháng 12, ngày 17, giờ Thân → Trạch Hỏa Cách, hào 1 động) và Mục đan chiêm (năm Tỵ, tháng 3, ngày 16, giờ Mão → Thiên Phong Cấu, hào 5 động). Âm lịch Việt Nam, đổi ngày lúc 23:00.',
}

export type Trigram = (typeof TRIGRAMS)[number]
export const TRIGRAM_ELEMENT: Record<Trigram['key'], Element> = {
  can: 'Kim', doai: 'Kim', ly: 'Hỏa', chan: 'Mộc', ton: 'Mộc', kham: 'Thủy', can2: 'Thổ', khon: 'Thổ',
}
/** Số Tiên Thiên 1..8 → quẻ đơn (thứ tự mảng TRIGRAMS trùng thứ tự Tiên Thiên). */
export const trigramOfNumber = (n: number): Trigram => TRIGRAMS[n - 1]
export const r8 = (n: number) => ((n - 1) % 8) + 1
export const r6 = (n: number) => ((n - 1) % 6) + 1

export type ThểDụng = 'dung-sinh-the' | 'ti-hoa' | 'the-khac-dung' | 'the-sinh-dung' | 'dung-khac-the'
export function theDungRelation(the: Element, dung: Element): ThểDụng {
  if (the === dung) return 'ti-hoa'
  if (generates(dung, the)) return 'dung-sinh-the'
  if (generates(the, dung)) return 'the-sinh-dung'
  if (controls(the, dung)) return 'the-khac-dung'
  return 'dung-khac-the'
}

export interface WallTime { y: number; m: number; d: number; h: number; min: number }

/** Giờ đồng hồ hiện tại ở một múi giờ IANA. */
export function wallClock(timeZone: string, now: Date = new Date()): WallTime {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return { y: get('year'), m: get('month'), d: get('day'), h: get('hour') % 24, min: get('minute') }
}

export type MaiHoaInput =
  | { method: 'time'; at: WallTime }
  | { method: 'number'; a: number; b: number; at: WallTime }

export interface Step { label: string; expr: string; value: number; gives: string }

export interface MaiHoaResult {
  input: MaiHoaInput
  /** Thông tin âm lịch / giờ đã dùng */
  lunar: { year: number; month: number; day: number; leap: boolean; yearBranch: number; hourBranch: number }
  steps: Step[]
  upper: Trigram
  lower: Trigram
  moving: number
  primaryLines: number[]
  primary: number
  mutualLines: number[]
  mutual: number
  changedLines: number[]
  changed: number
  the: { pos: 'upper' | 'lower'; trigram: Trigram; element: Element }
  dung: { pos: 'upper' | 'lower'; trigram: Trigram; element: Element }
  relation: ThểDụng
  /** Quẻ đơn của Dụng sau khi biến, so với Thể — gợi hướng kết cục */
  outcome: { trigram: Trigram; element: Element; relation: ThểDụng }
  /** Hai quẻ đơn của quẻ hỗ so với Thể — gợi quá trình */
  process: { trigram: Trigram; element: Element; relation: ThểDụng }[]
}

function addDay(t: WallTime): { y: number; m: number; d: number } {
  const dt = new Date(Date.UTC(t.y, t.m - 1, t.d + 1))
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }
}

export function castMaiHoa(input: MaiHoaInput): MaiHoaResult {
  const at = input.at
  const day = at.h >= 23 ? addDay(at) : { y: at.y, m: at.m, d: at.d }
  const L = solarToLunar(day.d, day.m, day.y)
  const yb = yearBranch(L.year) + 1
  const hb = hourBranch(at.h) + 1
  const steps: Step[] = []
  let upperN: number, lowerN: number, movingN: number
  if (input.method === 'time') {
    const s1 = yb + L.month + L.day
    const s2 = s1 + hb
    upperN = r8(s1); lowerN = r8(s2); movingN = r6(s2)
    steps.push(
      { label: 'Quẻ trên', expr: `năm ${BRANCHES[yb - 1]} (${yb}) + tháng ${L.month} + ngày ${L.day} = ${s1}`, value: s1, gives: `${s1} chia 8 dư ${s1 % 8} → ${trigramOfNumber(upperN).name}` },
      { label: 'Quẻ dưới', expr: `${s1} + giờ ${BRANCHES[hb - 1]} (${hb}) = ${s2}`, value: s2, gives: `${s2} chia 8 dư ${s2 % 8} → ${trigramOfNumber(lowerN).name}` },
      { label: 'Hào động', expr: `${s2}`, value: s2, gives: `${s2} chia 6 dư ${s2 % 6} → hào ${movingN}` },
    )
  } else {
    const a = Math.floor(input.a), b = Math.floor(input.b)
    if (!(a >= 1 && b >= 1)) throw new Error('Hai con số phải là số nguyên dương.')
    const s = a + b + hb
    upperN = r8(a); lowerN = r8(b); movingN = r6(s)
    steps.push(
      { label: 'Quẻ trên', expr: `số thứ nhất ${a}`, value: a, gives: `${a} chia 8 dư ${a % 8} → ${trigramOfNumber(upperN).name}` },
      { label: 'Quẻ dưới', expr: `số thứ hai ${b}`, value: b, gives: `${b} chia 8 dư ${b % 8} → ${trigramOfNumber(lowerN).name}` },
      { label: 'Hào động', expr: `${a} + ${b} + giờ ${BRANCHES[hb - 1]} (${hb}) = ${s}`, value: s, gives: `${s} chia 6 dư ${s % 6} → hào ${movingN}` },
    )
  }
  const upper = trigramOfNumber(upperN)
  const lower = trigramOfNumber(lowerN)
  const primaryLines = [...lower.bits, ...upper.bits]
  const mutualLines = [...primaryLines.slice(1, 4), ...primaryLines.slice(2, 5)]
  const changedLines = primaryLines.map((v, i) => (i === movingN - 1 ? 1 - v : v))
  const dungPos = movingN <= 3 ? 'lower' : 'upper'
  const thePos = dungPos === 'lower' ? 'upper' : 'lower'
  const tri = { upper, lower }
  const the = { pos: thePos, trigram: tri[thePos], element: TRIGRAM_ELEMENT[tri[thePos].key] } as const
  const dung = { pos: dungPos, trigram: tri[dungPos], element: TRIGRAM_ELEMENT[tri[dungPos].key] } as const
  const changedDung = trigramByBits(dungPos === 'lower' ? changedLines.slice(0, 3) : changedLines.slice(3, 6))
  const ce = TRIGRAM_ELEMENT[changedDung.key]
  const mLower = trigramByBits(mutualLines.slice(0, 3))
  const mUpper = trigramByBits(mutualLines.slice(3, 6))
  return {
    input,
    lunar: { year: L.year, month: L.month, day: L.day, leap: L.leap, yearBranch: yb, hourBranch: hb },
    steps,
    upper, lower, moving: movingN,
    primaryLines, primary: hexagramNumber(primaryLines),
    mutualLines, mutual: hexagramNumber(mutualLines),
    changedLines, changed: hexagramNumber(changedLines),
    the, dung,
    relation: theDungRelation(the.element, dung.element),
    outcome: { trigram: changedDung, element: ce, relation: theDungRelation(the.element, ce) },
    process: [mLower, mUpper].map((t) => ({ trigram: t, element: TRIGRAM_ELEMENT[t.key], relation: theDungRelation(the.element, TRIGRAM_ELEMENT[t.key]) })),
  }
}
