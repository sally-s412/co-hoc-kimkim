/** Kiểm thử hồi quy cho các lỗi đã xác minh trong đợt rà soát (Kinh Dịch, Bát Tự không rõ giờ, Tử Vi giờ Tý muộn, âm lịch 1967/68). */
import { describe, expect, it } from 'vitest'
import { computeBazi } from './bazi'
import { computeTuvi, expectedEngineLunarDate } from './tuvi'
import { jdFromDate, jdToDate } from './astro'
import { lunarMonthLength, lunarToSolar, solarToLunar } from './lunar'
import { LINE_POSITION_MEANINGS, LINE_SOURCE } from '../content/hexagrams'

describe('Bát Tự — không rõ giờ', () => {
  const base = { year: 1995, month: 6, day: 15, hour: null, minute: null, timeZone: 'Asia/Ho_Chi_Minh', sex: 'male' as const }
  it('Tuổi khởi vận là khoảng, không phải một con số giả định 12:00', () => {
    const r = computeBazi(base)
    expect(r.luck).not.toBeNull()
    expect(r.luck!.precise).toBe(false)
    const span = r.luck!.startMax.years * 12 + r.luck!.startMax.months - (r.luck!.startMin.years * 12 + r.luck!.startMin.months)
    // 1 ngày ≈ 4 tháng
    expect(span).toBeGreaterThanOrEqual(3)
    expect(span).toBeLessThanOrEqual(5)
    expect(r.luck!.pillars[0].startAgeMax).toBeGreaterThanOrEqual(r.luck!.pillars[0].startAge)
  })
  it('Khoảng chứa đúng kết quả của mọi giờ thực trong ngày', () => {
    const r = computeBazi(base)
    const lo = r.luck!.startMin.years * 12 + r.luck!.startMin.months
    const hi = r.luck!.startMax.years * 12 + r.luck!.startMax.months
    for (const h of [0, 5, 12, 18, 22]) {
      const k = computeBazi({ ...base, hour: h, minute: 30 })
      const v = k.luck!.startMin.years * 12 + k.luck!.startMin.months
      expect(v).toBeGreaterThanOrEqual(lo)
      expect(v).toBeLessThanOrEqual(hi)
    }
  })
  it('Không còn câu chữ mâu thuẫn "ước tính từ 12:00"', () => {
    const r = computeBazi(base)
    expect(r.warnings.join(' ')).not.toMatch(/ước tính từ 12:00/)
    expect(r.warnings.some((w) => w.includes('không tự giả định 12:00') || w.includes('không giả định 12:00'))).toBe(true)
  })
  it('Ngày giao tiết + không rõ giờ → không hiển thị đại vận', () => {
    // Lập Xuân 2024 rơi vào 4/2/2024
    const r = computeBazi({ ...base, year: 2024, month: 2, day: 4 })
    expect(r.luck).toBeNull()
    expect(r.luckUnavailable).toMatch(/giao tiết/)
  })
  it('Giờ chính xác → khởi vận chính xác (min = max)', () => {
    const r = computeBazi({ ...base, hour: 9, minute: 15 })
    expect(r.luck!.precise).toBe(true)
  })
  it('Cảnh báo trụ ngày nếu thực tế sinh sau 23:00', () => {
    expect(computeBazi(base).warnings.some((w) => w.includes('sau 23:00'))).toBe(true)
  })
})

describe('Tử Vi — giờ Tý muộn', () => {
  it('Ngày kế tiếp mong đợi: giữa tháng, cuối tháng, cuối năm, tháng nhuận', () => {
    expect(expectedEngineLunarDate({ lunarYear: 2000, lunarMonth: 1, lunarDay: 1, leap: false, timeIndex: 12 })).toEqual({ year: 2000, month: 1, day: 2, leap: false })
    expect(expectedEngineLunarDate({ lunarYear: 2023, lunarMonth: 12, lunarDay: 30, leap: false, timeIndex: 12 })).toEqual({ year: 2024, month: 1, day: 1, leap: false })
    expect(expectedEngineLunarDate({ lunarYear: 2023, lunarMonth: 2, lunarDay: 29, leap: true, timeIndex: 12 })).toEqual({ year: 2023, month: 3, day: 1, leap: false })
    expect(expectedEngineLunarDate({ lunarYear: 2023, lunarMonth: 2, lunarDay: lunarMonthLength(2, 2023, false), leap: false, timeIndex: 12 })).toEqual({ year: 2023, month: 2, day: 1, leap: true })
    expect(expectedEngineLunarDate({ lunarYear: 2000, lunarMonth: 1, lunarDay: 1, leap: false, timeIndex: 5 })).toEqual({ year: 2000, month: 1, day: 1, leap: false })
  })
  it('Giữa tháng: lá số an theo ngày kế tiếp', () => {
    const r = computeTuvi({ lunarYear: 2000, lunarMonth: 1, lunarDay: 1, leap: false, timeIndex: 12, sex: 'male' })
    expect(r.ok && r.chart.lunarLabel).toBe('2/1/2000')
  })
  it('Cuối năm: giờ Tý muộn đêm 30 Tết sang năm mới', () => {
    const r = computeTuvi({ lunarYear: 2023, lunarMonth: 12, lunarDay: 30, leap: false, timeIndex: 12, sex: 'female' })
    expect(r.ok && r.chart.lunarLabel).toBe('1/1/2024')
    expect(r.ok && r.chart.chineseDate.startsWith('Giáp Thìn')).toBe(true)
  })
  it('Cuối tháng nhuận: sang tháng thường kế tiếp', () => {
    const r = computeTuvi({ lunarYear: 2023, lunarMonth: 2, lunarDay: 29, leap: true, timeIndex: 12, sex: 'male' })
    expect(r.ok && r.chart.lunarLabel).toBe('1/3/2023')
  })
  it('Lịch Việt – Trung lệch độ dài tháng: từ chối thay vì chấp nhận ngày lệch', () => {
    // Tháng 12/1968 ÂL Việt Nam có 29 ngày, lịch Trung Hoa có 30 ngày → iztro sang ngày 30, còn VN sang mùng 1 Tết.
    const vnNext = expectedEngineLunarDate({ lunarYear: 1968, lunarMonth: 12, lunarDay: 29, leap: false, timeIndex: 12 })
    expect(vnNext).toEqual({ year: 1969, month: 1, day: 1, leap: false })
    const r = computeTuvi({ lunarYear: 1968, lunarMonth: 12, lunarDay: 29, leap: false, timeIndex: 12, sex: 'male' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toMatch(/1\/1\/1969/)
    // cùng ngày nhưng giờ Hợi vẫn an được
    expect(computeTuvi({ lunarYear: 1968, lunarMonth: 12, lunarDay: 29, leap: false, timeIndex: 11, sex: 'male' }).ok).toBe(true)
  })
  it('Ngày âm không tồn tại → từ chối', () => {
    const r = computeTuvi({ lunarYear: 2024, lunarMonth: 3, lunarDay: 1, leap: true, timeIndex: 12, sex: 'male' })
    expect(r.ok).toBe(false)
  })
})

describe('Âm lịch — mốc đổi múi giờ 1967/1968 & lỗi "ngày 0"', () => {
  it('Các ngày từng bị tính thành "ngày 0"', () => {
    for (const [d, m, y] of [[19, 4, 1939], [22, 3, 1947], [7, 5, 2054], [9, 4, 2062]] as const) {
      const l = solarToLunar(d, m, y)
      expect(l.day).toBeGreaterThanOrEqual(1)
      expect(l.day).toBeLessThanOrEqual(30)
    }
  })
  it('Đổi qua lại khớp cho mọi ngày 1900–2100 (bao gồm 1967–1968)', () => {
    let jd = jdFromDate(1, 1, 1900)
    const end = jdFromDate(31, 12, 2100)
    let n = 0
    for (; jd <= end; jd += 1) {
      const t = jdToDate(jd)
      const l = solarToLunar(t.day, t.month, t.year)
      expect(lunarToSolar(l.day, l.month, l.year, l.leap)).toMatchObject(t)
      n++
    }
    expect(n).toBeGreaterThan(73000)
  })
  it('Tháng Chạp Đinh Mùi (1967) chỉ có 29 ngày theo lịch miền Bắc', () => {
    expect(lunarToSolar(30, 12, 1967, false)).toBeNull()
    expect(lunarToSolar(29, 12, 1967, false)).toMatchObject({ day: 28, month: 1, year: 1968 })
  })
})

describe('Kinh Dịch — nhãn hào động', () => {
  it('Nghĩa vị trí hào được gắn nhãn đúng bản chất, có nguồn', () => {
    expect(LINE_POSITION_MEANINGS).toHaveLength(6)
    expect(LINE_SOURCE.label).toBe('Ý nghĩa vị trí hào')
    expect(LINE_SOURCE.kind).toBe('curated')
    expect(LINE_SOURCE.note).toMatch(/không phải lời hào/i)
  })
})
