import { describe, expect, it } from 'vitest'
import { jdFromDate } from './astro'
import { lunarToSolar, solarToLunar, leapMonthOfYear } from './lunar'
import { dayBranch, dayStem, ganzhiName, napAm, BRANCHES } from './canchi'
import { computeBazi } from './bazi'
import { HEXAGRAMS } from '../content/hexagrams'
import { castResult, hexagramNumber, linesOfHexagram, trigramsOf, TRIGRAMS } from './iching'
import { computeTuvi, soulBranchFormula, bodyBranchFormula } from './tuvi'
import { dayInfo, evaluateDate } from './almanac'
import { compareByYear } from './compat'
import { zoneOffsetMinutes } from './tz'

describe('Âm lịch Việt Nam', () => {
  const tet: [number, number, number][] = [
    [21, 1, 1985], // Tết 1985 Việt Nam (Trung Quốc: 20/2/1985)
    [17, 2, 2007], // Tết 2007 Việt Nam (Trung Quốc: 18/2/2007)
    [5, 2, 2000],
    [25, 1, 2020],
    [10, 2, 2024],
    [29, 1, 2025],
    [17, 2, 2026],
    [6, 2, 2027],
  ]
  it.each(tet)('Mùng 1 Tết là %i/%i/%i', (d, m, y) => {
    expect(solarToLunar(d, m, y)).toMatchObject({ day: 1, month: 1, year: y, leap: false })
    expect(lunarToSolar(1, 1, y, false)).toMatchObject({ day: d, month: m, year: y })
  })
  it('Tháng nhuận đã biết', () => {
    expect(leapMonthOfYear(2020)).toBe(4)
    expect(leapMonthOfYear(2023)).toBe(2)
    expect(leapMonthOfYear(2025)).toBe(6)
    expect(leapMonthOfYear(2024)).toBe(0)
    expect(leapMonthOfYear(2028)).toBe(5)
  })
  it('Trung thu & Giỗ Tổ tham chiếu', () => {
    expect(lunarToSolar(15, 8, 2024, false)).toMatchObject({ day: 17, month: 9, year: 2024 })
    expect(lunarToSolar(10, 3, 2025, false)).toMatchObject({ day: 7, month: 4, year: 2025 })
  })
  it('Tháng nhuận không tồn tại thì trả null', () => {
    expect(lunarToSolar(1, 3, 2024, true)).toBeNull()
    expect(lunarToSolar(1, 6, 2025, true)).not.toBeNull()
  })
  it('Đổi qua lại khớp cho mọi ngày 1990–2040', () => {
    let jd = jdFromDate(1, 1, 1990)
    const end = jdFromDate(31, 12, 2040)
    let checked = 0
    for (; jd <= end; jd += 1) {
      const t = new Date(Date.UTC(1990, 0, 1) + (jd - jdFromDate(1, 1, 1990)) * 86400000)
      const d = t.getUTCDate(), m = t.getUTCMonth() + 1, y = t.getUTCFullYear()
      const l = solarToLunar(d, m, y)
      const back = lunarToSolar(l.day, l.month, l.year, l.leap)
      expect(back).toMatchObject({ day: d, month: m, year: y })
      checked++
    }
    expect(checked).toBeGreaterThan(18000)
  })
})

describe('Can Chi', () => {
  it('1/1/2000 là ngày Mậu Ngọ', () => {
    const jd = jdFromDate(1, 1, 2000)
    expect(ganzhiName(dayStem(jd), dayBranch(jd))).toBe('Mậu Ngọ')
  })
  it('Nạp âm', () => {
    expect(napAm(0, 0).name).toBe('Hải Trung Kim')
    expect(napAm(4, 2).name).toBe('Thành Đầu Thổ')
    expect(napAm(9, 11).name).toBe('Đại Hải Thủy')
  })
})

describe('Bát Tự', () => {
  it('1/1/2000 12:00 Hà Nội → Kỷ Mão · Bính Tý · Mậu Ngọ · Mậu Ngọ', () => {
    const r = computeBazi({ year: 2000, month: 1, day: 1, hour: 12, minute: 0, timeZone: 'Asia/Ho_Chi_Minh', sex: 'male' })
    expect([r.year.label, r.month.label, r.day.label, r.hour?.label]).toEqual(['Kỷ Mão', 'Bính Tý', 'Mậu Ngọ', 'Mậu Ngọ'])
  })
  it('Trụ năm đổi tại Lập Xuân, không phải Tết', () => {
    // Lập Xuân 2024: 4/2/2024 ~15:27 giờ VN
    const before = computeBazi({ year: 2024, month: 2, day: 4, hour: 10, minute: 0, timeZone: 'Asia/Ho_Chi_Minh' })
    const after = computeBazi({ year: 2024, month: 2, day: 4, hour: 18, minute: 0, timeZone: 'Asia/Ho_Chi_Minh' })
    expect(before.year.label).toBe('Quý Mão')
    expect(after.year.label).toBe('Giáp Thìn')
    expect(before.month.branchName).toBe('Sửu')
    expect(after.month.label).toBe('Bính Dần')
  })
  it('Đổi ngày lúc 23:00 theo mặc định', () => {
    const r23 = computeBazi({ year: 2000, month: 1, day: 1, hour: 23, minute: 30, timeZone: 'Asia/Ho_Chi_Minh' })
    const r00 = computeBazi({ year: 2000, month: 1, day: 1, hour: 23, minute: 30, timeZone: 'Asia/Ho_Chi_Minh', dayBoundary: '00' })
    expect(r23.day.label).toBe('Kỷ Mùi')
    expect(r00.day.label).toBe('Mậu Ngọ')
    // can giờ Tý muộn lấy theo ngày Kỷ → Giáp Tý trong cả hai quy ước
    expect(r23.hour?.label).toBe('Giáp Tý')
    expect(r00.hour?.label).toBe('Giáp Tý')
  })
  it('Không rõ giờ: không có trụ giờ', () => {
    const r = computeBazi({ year: 1995, month: 6, day: 15, hour: null, minute: null, timeZone: 'Asia/Ho_Chi_Minh' })
    expect(r.hour).toBeNull()
    expect(r.countedChars).toBe(6)
  })
  it('Múi giờ lịch sử Sài Gòn 1970 là UTC+8', () => {
    expect(zoneOffsetMinutes('Asia/Ho_Chi_Minh', 1970, 6, 1, 12, 0)).toBe(480)
    expect(zoneOffsetMinutes('Asia/Ho_Chi_Minh', 2000, 6, 1, 12, 0)).toBe(420)
  })
  it('Đại vận: năm dương nam đi thuận', () => {
    const r = computeBazi({ year: 2000, month: 3, day: 15, hour: 8, minute: 0, timeZone: 'Asia/Ho_Chi_Minh', sex: 'male' })
    expect(r.year.label).toBe('Canh Thìn')
    expect(r.luck?.direction).toBe('thuận')
    expect(r.luck?.pillars[0].label).toBe('Canh Thìn') // tháng Kỷ Mão → kế tiếp Canh Thìn
  })
})

describe('Kinh Dịch', () => {
  const imageOf: Record<string, string> = Object.fromEntries(TRIGRAMS.map((t) => [t.image, t.name]))
  it('Đủ 64 quẻ, mỗi quẻ một cấu trúc riêng', () => {
    const seen = new Set<string>()
    for (let n = 1; n <= 64; n++) {
      const l = linesOfHexagram(n)
      expect(hexagramNumber(l)).toBe(n)
      seen.add(l.join(''))
    }
    expect(seen.size).toBe(64)
    expect(HEXAGRAMS).toHaveLength(64)
  })
  it('Tên quẻ khớp quẻ trên/dưới (Thượng–Hạ)', () => {
    for (const h of HEXAGRAMS) {
      const { upper, lower } = trigramsOf(h.n)
      if (h.full.startsWith('Thuần')) {
        expect(upper.name).toBe(lower.name)
        expect(h.full).toBe(`Thuần ${upper.name}`)
      } else {
        const [u, l] = h.full.split(' ')
        expect(imageOf[u]).toBe(upper.name)
        expect(imageOf[l]).toBe(lower.name)
      }
    }
  })
  it('Quẻ tham chiếu', () => {
    expect(hexagramNumber([1, 1, 1, 1, 1, 1])).toBe(1)
    expect(hexagramNumber([0, 0, 0, 0, 0, 0])).toBe(2)
    expect(hexagramNumber([1, 1, 1, 0, 0, 0])).toBe(11) // Địa Thiên Thái: Càn dưới, Khôn trên
    expect(hexagramNumber([1, 0, 0, 0, 1, 0])).toBe(3) // Truân: Chấn dưới, Khảm trên
    expect(hexagramNumber([1, 0, 1, 0, 1, 0])).toBe(63)
  })
  it('Hào động biến đúng', () => {
    const r = castResult([9, 7, 7, 7, 7, 7])
    expect(r.primary).toBe(1)
    expect(r.resulting).toBe(44) // Càn → Cấu khi hào sơ động
    expect(r.moving).toEqual([1])
    const s = castResult([8, 8, 8, 8, 8, 8])
    expect(s.resulting).toBeNull()
    const all = castResult([6, 6, 6, 6, 6, 6])
    expect(all.primary).toBe(2)
    expect(all.resulting).toBe(1)
  })
})

describe('Tử Vi (iztro qua adapter)', () => {
  it('Cung Mệnh/Thân khớp công thức truyền thống & sao Tử Vi theo cục', () => {
    const r = computeTuvi({ lunarYear: 2000, lunarMonth: 1, lunarDay: 1, leap: false, timeIndex: 0, sex: 'male' })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.chart.soulBranch).toBe(BRANCHES[soulBranchFormula(1, 0)])
    expect(r.chart.bodyBranch).toBe(BRANCHES[bodyBranchFormula(1, 0)])
    expect(r.chart.fiveElementsClass).toBe('Thổ Ngũ Cục') // Mệnh Mậu Dần → nạp âm Thành Đầu Thổ
    const tuViPalace = r.chart.palaces.find((p) => p.major.some((s) => s.name === 'Tử Vi'))
    expect(tuViPalace?.branch).toBe('Ngọ') // Thổ ngũ cục, ngày 1 → Tử Vi tại Ngọ
  })
  it('Tháng 5 giờ Thìn: Mệnh tại Dậu? (công thức)', () => {
    const r = computeTuvi({ lunarYear: 1990, lunarMonth: 5, lunarDay: 12, leap: false, timeIndex: 4, sex: 'female' })
    expect(r.ok && r.chart.soulBranch).toBe(BRANCHES[soulBranchFormula(5, 4)])
  })
  it('Ngày âm Việt Nam 1985 (lệch lịch Trung Hoa) vẫn an theo năm Ất Sửu', () => {
    const r = computeTuvi({ lunarYear: 1985, lunarMonth: 1, lunarDay: 1, leap: false, timeIndex: 3, sex: 'female' })
    expect(r.ok && r.chart.chineseDate.startsWith('Ất Sửu')).toBe(true)
  })
})

describe('Lịch vạn sự', () => {
  it('Giờ hoàng đạo ngày Tý: Tý, Sửu, Mão, Ngọ, Thân, Dậu', () => {
    // 1/1/2000 là ngày Ngọ → cùng bộ với Tý
    const i = dayInfo(1, 1, 2000)
    expect(i.goodHours.map((h) => h.branch)).toEqual(['Tý', 'Sửu', 'Mão', 'Ngọ', 'Thân', 'Dậu'])
  })
  it('Ngày lễ', () => {
    expect(dayInfo(10, 2, 2024).holidays.map((h) => h.name)).toContain('Tết Nguyên Đán')
    expect(dayInfo(2, 9, 2025).holidays[0].kind).toBe('official')
    expect(dayInfo(9, 2, 2024).holidays.map((h) => h.name)).toContain('Tất niên — đêm Giao thừa')
  })
  it('Đánh giá ngày không có tỷ lệ phần trăm, có giải thích', () => {
    const c = evaluateDate(dayInfo(15, 3, 2026), 'khai-truong', 1990)
    expect(c.criteria.length).toBeGreaterThanOrEqual(2)
    for (const x of c.criteria) expect(x.explain.length).toBeGreaterThan(10)
  })
})

describe('Tương hợp theo tuổi', () => {
  it('Tý – Ngọ lục xung; Thân – Tý tam hợp', () => {
    const a = compareByYear(1984, 1990) // Giáp Tý – Canh Ngọ
    expect(a.observations.some((o) => o.title === 'Địa chi lục xung')).toBe(true)
    const b = compareByYear(1992, 1984) // Nhâm Thân – Giáp Tý
    expect(b.observations.some((o) => o.title === 'Địa chi tam hợp')).toBe(true)
  })
})
