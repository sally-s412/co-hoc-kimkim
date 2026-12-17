/**
 * Lịch vạn sự: thông tin ngày & tiêu chí chọn ngày.
 * Chỉ dùng các tiêu chí có quy tắc tra cứu rõ ràng trong lịch truyền thống:
 *  - 12 thần Hoàng đạo/Hắc đạo theo tháng âm lịch và chi ngày.
 *  - Giờ Hoàng đạo theo chi ngày.
 *  - Thập nhị trực theo tháng tiết khí (ngày Kiến = chi ngày trùng chi tháng).
 *  - Ngày Tam nương (âm 3, 7, 13, 18, 22, 27), Nguyệt kỵ (âm 5, 14, 23).
 *  - Cá nhân: chi ngày xung/hợp với chi năm sinh; can ngày xung can năm sinh.
 * Đây là quan niệm dân gian; các sách lịch có chỗ khác nhau.
 */
import { jdFromDate } from './astro'
import { solarTermOfDay } from './bazi'
import {
  BRANCHES, STEMS, branchesClash, branchesCombine, branchesTriple, dayBranch, dayStem, ganzhiName, mod, stemsClash, yearBranch, yearStem,
} from './canchi'
import { solarToLunar, type LunarDate } from './lunar'

export const ALMANAC_METHOD = {
  id: 'kimkim-almanac',
  version: '1.0',
  label: 'Lịch vạn sự KimKim — tiêu chí tra cứu truyền thống',
  source:
    'Quy tắc 12 thần Hoàng/Hắc đạo, giờ Hoàng đạo, Thập nhị trực, Tam nương, Nguyệt kỵ theo các bảng phổ biến trong lịch vạn sự Việt Nam. Ngày nghỉ lễ chính thức: Bộ luật Lao động 2019, Điều 112.',
}

export const DAY_GODS = [
  { name: 'Thanh Long', good: true },
  { name: 'Minh Đường', good: true },
  { name: 'Thiên Hình', good: false },
  { name: 'Chu Tước', good: false },
  { name: 'Kim Quỹ', good: true },
  { name: 'Kim Đường', good: true },
  { name: 'Bạch Hổ', good: false },
  { name: 'Ngọc Đường', good: true },
  { name: 'Thiên Lao', good: false },
  { name: 'Huyền Vũ', good: false },
  { name: 'Tư Mệnh', good: true },
  { name: 'Câu Trận', good: false },
]

export const TRUC = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế']
export const TRUC_NOTE: Record<string, string> = {
  Kiến: 'Khởi đầu, dựng lập — thường được xem hợp xuất hành, khởi việc nhỏ.',
  Trừ: 'Trừ bỏ — hợp dọn dẹp, chữa trị, loại bỏ cái cũ.',
  Mãn: 'Đầy đủ — thường được xem hợp cầu tài, khai trương.',
  Bình: 'Bằng phẳng — ngày trung bình, hợp việc thường ngày.',
  Định: 'Ổn định — hợp ký kết, cưới hỏi, nhập trạch.',
  Chấp: 'Giữ lấy — hợp xây dựng, giữ gìn; thường kiêng xuất hành.',
  Phá: 'Phá vỡ — thường kiêng việc lớn, chỉ hợp phá dỡ.',
  Nguy: 'Nguy hiểm — nên thận trọng, tránh việc trọng đại.',
  Thành: 'Thành tựu — được xem tốt cho nhiều việc.',
  Thu: 'Thu về — hợp thu hoạch, nhập kho, thu nợ.',
  Khai: 'Mở ra — hợp khai trương, xuất hành, cưới hỏi.',
  Bế: 'Đóng lại — thường kiêng mở hàng, xuất hành.',
}

export interface Holiday {
  name: string
  kind: 'official' | 'traditional' | 'commemorative'
  note?: string
}

const SOLAR_HOLIDAYS: Record<string, Holiday> = {
  '1-1': { name: 'Tết Dương lịch', kind: 'official' },
  '3-2': { name: 'Ngày thành lập Đảng Cộng sản Việt Nam', kind: 'commemorative' },
  '8-3': { name: 'Quốc tế Phụ nữ', kind: 'commemorative' },
  '30-4': { name: 'Ngày Chiến thắng (Giải phóng miền Nam)', kind: 'official' },
  '1-5': { name: 'Quốc tế Lao động', kind: 'official' },
  '1-6': { name: 'Quốc tế Thiếu nhi', kind: 'commemorative' },
  '2-9': { name: 'Quốc khánh', kind: 'official', note: 'Nghỉ 2 ngày: 2/9 và một ngày liền kề trước hoặc sau (theo quyết định hằng năm).' },
  '20-10': { name: 'Ngày Phụ nữ Việt Nam', kind: 'commemorative' },
  '20-11': { name: 'Ngày Nhà giáo Việt Nam', kind: 'commemorative' },
}
const LUNAR_HOLIDAYS: Record<string, Holiday> = {
  '1-1': { name: 'Tết Nguyên Đán', kind: 'official', note: 'Nghỉ Tết âm lịch 5 ngày; lịch nghỉ cụ thể do Thủ tướng quyết định hằng năm.' },
  '15-1': { name: 'Rằm tháng Giêng (Tết Nguyên Tiêu)', kind: 'traditional' },
  '3-3': { name: 'Tết Hàn thực', kind: 'traditional' },
  '10-3': { name: 'Giỗ Tổ Hùng Vương', kind: 'official' },
  '15-4': { name: 'Lễ Phật đản (theo lịch âm phổ biến)', kind: 'traditional' },
  '5-5': { name: 'Tết Đoan Ngọ', kind: 'traditional' },
  '15-7': { name: 'Rằm tháng Bảy — Lễ Vu Lan', kind: 'traditional' },
  '15-8': { name: 'Tết Trung Thu', kind: 'traditional' },
  '23-12': { name: 'Ông Công Ông Táo', kind: 'traditional' },
}

export interface DayInfo {
  solar: { day: number; month: number; year: number; weekday: number }
  lunar: LunarDate
  jd: number
  dayCanChi: string
  monthCanChi: string
  yearCanChi: string
  dayStem: number
  dayBranch: number
  god: { name: string; good: boolean }
  truc: string
  solarTerm: { name: string; startsToday: boolean }
  goodHours: { branch: string; range: string }[]
  tamNuong: boolean
  nguyetKy: boolean
  holidays: Holiday[]
  lunarMonthLength?: number
}

const pad = (n: number) => String(n).padStart(2, '0')
export function hourRange(branchIdx: number) {
  const start = (branchIdx * 2 + 23) % 24
  return `${pad(start)}:00–${pad((start + 2) % 24)}:00`
}

export function lunarMonthCanChi(lunarMonth: number, lunarYear: number) {
  return { stem: mod(lunarYear * 12 + lunarMonth + 3, 10), branch: mod(lunarMonth + 1, 12) }
}

export function dayInfo(d: number, m: number, y: number): DayInfo {
  const jd = jdFromDate(d, m, y)
  const lunar = solarToLunar(d, m, y)
  const ds = dayStem(jd)
  const db = dayBranch(jd)
  const mc = lunarMonthCanChi(lunar.month, lunar.year)
  const godStart = ((lunar.month - 1) % 6) * 2
  const god = DAY_GODS[mod(db - godStart, 12)]
  const term = solarTermOfDay(d, m, y)
  const truc = TRUC[mod(db - term.monthBranchIdx, 12)]
  const hourStart = (8 + (db % 6) * 2) % 12
  const goodHours = [0, 1, 4, 5, 7, 10]
    .map((o) => mod(hourStart + o, 12))
    .sort((a, b) => a - b)
    .map((b) => ({ branch: BRANCHES[b], range: hourRange(b) }))
  const holidays: Holiday[] = []
  const sh = SOLAR_HOLIDAYS[`${d}-${m}`]
  if (sh) holidays.push(sh)
  if (!lunar.leap) {
    const lh = LUNAR_HOLIDAYS[`${lunar.day}-${lunar.month}`]
    if (lh) holidays.push(lh)
  }
  // Giao thừa / 30 Tết: ngày cuối tháng Chạp
  if (lunar.month === 12 && !lunar.leap) {
    const next = solarToLunar(...nextDay(d, m, y))
    if (next.month === 1 && next.day === 1) holidays.push({ name: 'Tất niên — đêm Giao thừa', kind: 'traditional' })
  }
  return {
    solar: { day: d, month: m, year: y, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() },
    lunar,
    jd,
    dayCanChi: ganzhiName(ds, db),
    monthCanChi: ganzhiName(mc.stem, mc.branch),
    yearCanChi: ganzhiName(yearStem(lunar.year), yearBranch(lunar.year)),
    dayStem: ds,
    dayBranch: db,
    god,
    truc,
    solarTerm: { name: term.name, startsToday: term.startsToday },
    goodHours,
    tamNuong: [3, 7, 13, 18, 22, 27].includes(lunar.day),
    nguyetKy: [5, 14, 23].includes(lunar.day),
    holidays,
  }
}

export function nextDay(d: number, m: number, y: number): [number, number, number] {
  const t = new Date(Date.UTC(y, m - 1, d + 1))
  return [t.getUTCDate(), t.getUTCMonth() + 1, t.getUTCFullYear()]
}

export const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']

// ——— Chọn ngày ———
export type Purpose = 'khai-truong' | 'xuat-hanh' | 'cuoi-hoi' | 'nhap-trach' | 'ky-ket' | 'dong-tho' | 'mua-sam' | 'thi-cu'
export const PURPOSES: { id: Purpose; label: string; desc: string; good: string[]; bad: string[] }[] = [
  { id: 'khai-truong', label: 'Khai trương', desc: 'Mở cửa hàng, bắt đầu kinh doanh, ra mắt dự án.', good: ['Mãn', 'Thành', 'Khai'], bad: ['Phá', 'Nguy', 'Bế'] },
  { id: 'xuat-hanh', label: 'Xuất hành', desc: 'Lên đường đi xa, chuyến đi đầu năm, công tác.', good: ['Kiến', 'Thành', 'Khai'], bad: ['Phá', 'Chấp', 'Bế'] },
  { id: 'cuoi-hoi', label: 'Cưới hỏi', desc: 'Dạm ngõ, ăn hỏi, lễ cưới.', good: ['Định', 'Thành', 'Khai'], bad: ['Phá', 'Nguy', 'Bế'] },
  { id: 'nhap-trach', label: 'Nhập trạch', desc: 'Về nhà mới, chuyển văn phòng.', good: ['Định', 'Thành', 'Khai'], bad: ['Phá', 'Nguy', 'Bế'] },
  { id: 'ky-ket', label: 'Ký hợp đồng', desc: 'Ký kết, giao dịch, nhận việc mới.', good: ['Định', 'Thành', 'Mãn'], bad: ['Phá', 'Nguy', 'Bế'] },
  { id: 'dong-tho', label: 'Động thổ, sửa nhà', desc: 'Khởi công, sửa chữa, đổ móng.', good: ['Thành', 'Định', 'Chấp'], bad: ['Nguy', 'Bế', 'Phá'] },
  { id: 'mua-sam', label: 'Mua xe, tài sản lớn', desc: 'Mua xe, nhà, thiết bị đắt tiền.', good: ['Thành', 'Mãn', 'Thu'], bad: ['Phá', 'Nguy', 'Bế'] },
  { id: 'thi-cu', label: 'Thi cử, phỏng vấn', desc: 'Đi thi, phỏng vấn, thuyết trình quan trọng.', good: ['Kiến', 'Khai', 'Thành'], bad: ['Phá', 'Nguy', 'Bế'] },
]

export interface Criterion {
  key: string
  label: string
  effect: 'good' | 'bad' | 'neutral'
  scope: 'general' | 'personal'
  explain: string
}

export interface DateCandidate {
  info: DayInfo
  criteria: Criterion[]
  goodCount: number
  badCount: number
  tier: 'nhieu-thuan' | 'can-nhac' | 'nen-tranh'
  conflict: boolean
}

export function evaluateDate(info: DayInfo, purpose: Purpose, birthYearLunar?: number): DateCandidate {
  const p = PURPOSES.find((x) => x.id === purpose)!
  const c: Criterion[] = []
  c.push({
    key: 'god',
    label: `${info.god.good ? 'Hoàng đạo' : 'Hắc đạo'} (${info.god.name})`,
    effect: info.god.good ? 'good' : 'bad',
    scope: 'general',
    explain: `Theo bảng 12 thần: tháng ${info.lunar.month} âm, ngày chi ${BRANCHES[info.dayBranch]} gặp thần ${info.god.name} — ${info.god.good ? 'thuộc nhóm Hoàng đạo (thuận)' : 'thuộc nhóm Hắc đạo (nên cân nhắc)'}.`,
  })
  const tEffect = p.good.includes(info.truc) ? 'good' : p.bad.includes(info.truc) ? 'bad' : 'neutral'
  c.push({
    key: 'truc',
    label: `Trực ${info.truc}`,
    effect: tEffect,
    scope: 'general',
    explain: `${TRUC_NOTE[info.truc]} Với việc ${p.label.toLowerCase()}, bảng trực KimKim dùng xem ${p.good.join(', ')} là thuận và ${p.bad.join(', ')} là nên tránh.`,
  })
  if (info.tamNuong) c.push({ key: 'tn', label: 'Ngày Tam nương', effect: 'bad', scope: 'general', explain: `Âm lịch ngày ${info.lunar.day} thuộc nhóm Tam nương (3, 7, 13, 18, 22, 27) — dân gian thường kiêng khởi sự việc lớn.` })
  if (info.nguyetKy) c.push({ key: 'nk', label: 'Ngày Nguyệt kỵ', effect: 'bad', scope: 'general', explain: `Âm lịch ngày ${info.lunar.day} là Nguyệt kỵ (5, 14, 23) — dân gian có câu "mùng năm, mười bốn, hai ba; đi chơi cũng lỗ nữa là đi buôn".` })
  if (birthYearLunar) {
    const yb = yearBranch(birthYearLunar)
    const ys = yearStem(birthYearLunar)
    const age = `tuổi ${ganzhiName(ys, yb)}`
    if (branchesClash(info.dayBranch, yb)) {
      const both = stemsClash(info.dayStem, ys)
      c.push({
        key: 'xung',
        label: both ? 'Thiên khắc địa xung với tuổi' : 'Ngày xung tuổi',
        effect: 'bad',
        scope: 'personal',
        explain: `Chi ngày ${BRANCHES[info.dayBranch]} lục xung với chi năm sinh ${BRANCHES[yb]} (${age})${both ? `, đồng thời can ngày ${STEMS[info.dayStem]} xung can năm ${STEMS[ys]}` : ''}.`,
      })
    } else if (branchesTriple(info.dayBranch, yb) || branchesCombine(info.dayBranch, yb)) {
      c.push({
        key: 'hop',
        label: branchesTriple(info.dayBranch, yb) ? 'Ngày tam hợp với tuổi' : 'Ngày lục hợp với tuổi',
        effect: 'good',
        scope: 'personal',
        explain: `Chi ngày ${BRANCHES[info.dayBranch]} ${branchesTriple(info.dayBranch, yb) ? 'nằm cùng nhóm tam hợp' : 'lục hợp'} với chi năm sinh ${BRANCHES[yb]} (${age}).`,
      })
    }
  }
  const goodCount = c.filter((x) => x.effect === 'good').length
  const badCount = c.filter((x) => x.effect === 'bad').length
  const tier: DateCandidate['tier'] = badCount === 0 && goodCount >= 2 ? 'nhieu-thuan' : badCount >= 2 || (badCount >= 1 && goodCount === 0) ? 'nen-tranh' : 'can-nhac'
  return { info, criteria: c, goodCount, badCount, tier, conflict: goodCount > 0 && badCount > 0 }
}

export function searchDates(
  start: { d: number; m: number; y: number },
  days: number,
  purpose: Purpose,
  birthYearLunar?: number,
): DateCandidate[] {
  const out: DateCandidate[] = []
  let cur: [number, number, number] = [start.d, start.m, start.y]
  for (let i = 0; i < days; i++) {
    out.push(evaluateDate(dayInfo(...cur), purpose, birthYearLunar))
    cur = nextDay(...cur)
  }
  return out
}

/** Tạo file .ics cho một ngày (sự kiện cả ngày). */
export function makeIcs(title: string, d: number, m: number, y: number, description: string): string {
  const dt = `${y}${pad(m)}${pad(d)}`
  const [nd, nm, ny] = nextDay(d, m, y)
  const end = `${ny}${pad(nm)}${pad(nd)}`
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KimKim Co Hoc//VI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${dt}-${Math.random().toString(36).slice(2)}@kimkim`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${dt}`, `DTEND;VALUE=DATE:${end}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(description)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
}
