/**
 * ĐỐI CHIẾU NGUỒN ĐỘC LẬP
 * Mỗi giá trị kỳ vọng ở file này lấy từ nguồn bên ngoài engine (lịch công bố, bảng giáo khoa,
 * lá số đã công bố rộng rãi) — KHÔNG sinh ra từ chính code đang kiểm thử.
 * Nguồn được ghi ngay cạnh từng ca. Các kiểm thử "nhất quán nội bộ" (đổi qua lại, cấu trúc bảng…) nằm ở engines.test.ts.
 */
import { describe, expect, it } from 'vitest'
import { jdFromDate } from './astro'
import { lunarToSolar, solarToLunar } from './lunar'
import { dayBranch, dayStem, ganzhiName, BRANCHES } from './canchi'
import { computeBazi } from './bazi'
import { hexagramNumber } from './iching'
import { computeTuvi } from './tuvi'

describe('Âm lịch — ngày lễ đã công bố (lịch Việt Nam)', () => {
  // Nguồn: lịch nghỉ Tết do Chính phủ VN công bố hằng năm; lịch Vạn Niên phổ thông.
  const cases: [string, [number, number, number], { day: number; month: number; year: number }][] = [
    ['Tết Tân Sửu 2021', [12, 2, 2021], { day: 1, month: 1, year: 2021 }],
    ['Tết Nhâm Dần 2022', [1, 2, 2022], { day: 1, month: 1, year: 2022 }],
    ['Tết Quý Mão 2023', [22, 1, 2023], { day: 1, month: 1, year: 2023 }],
    ['Vu Lan 2024 (rằm tháng 7)', [18, 8, 2024], { day: 15, month: 7, year: 2024 }],
    ['Trung thu 2025', [6, 10, 2025], { day: 15, month: 8, year: 2025 }],
    // Tết Mậu Thân 1968 ở miền Bắc là 29/1/1968 (lịch UTC+7 mới áp dụng), sớm hơn lịch Trung Hoa một ngày.
    ['Tết Mậu Thân 1968 (lịch miền Bắc)', [29, 1, 1968], { day: 1, month: 1, year: 1968 }],
  ]
  it.each(cases)('%s', (_n, [d, m, y], exp) => {
    expect(solarToLunar(d, m, y)).toMatchObject(exp)
    expect(lunarToSolar(exp.day, exp.month, exp.year, false)).toMatchObject({ day: d, month: m, year: y })
  })
})

describe('Can Chi ngày — mốc tham chiếu phổ biến', () => {
  // 31/1/1900 Giáp Thìn: mốc gốc của nhiều bảng vạn niên. 1/10/1949 Giáp Tý: thường được trích dẫn.
  it.each([
    [31, 1, 1900, 'Giáp Thìn'],
    [1, 10, 1949, 'Giáp Tý'],
    [1, 1, 2000, 'Mậu Ngọ'],
  ] as const)('%i/%i/%i là ngày %s', (d, m, y, name) => {
    const jd = jdFromDate(d, m, y)
    expect(ganzhiName(dayStem(jd), dayBranch(jd))).toBe(name)
  })
})

describe('Bát Tự — đối chiếu nguồn ngoài', () => {
  it('Lá số công bố rộng rãi: 26/12/1893 giờ Thìn → Quý Tỵ · Giáp Tý · Đinh Dậu · Giáp Thìn', () => {
    const r = computeBazi({ year: 1893, month: 12, day: 26, hour: 8, minute: 0, timeZone: 'Asia/Shanghai' })
    expect([r.year.label, r.month.label, r.day.label, r.hour?.label]).toEqual(['Quý Tỵ', 'Giáp Tý', 'Đinh Dậu', 'Giáp Thìn'])
  })
  it('Lập Xuân 2025 (Đài Thiên văn Hồng Kông: 3/2/2025 22:10 HKT = 21:10 giờ VN), biên ±30 phút', () => {
    const before = computeBazi({ year: 2025, month: 2, day: 3, hour: 20, minute: 40, timeZone: 'Asia/Ho_Chi_Minh' })
    const after = computeBazi({ year: 2025, month: 2, day: 3, hour: 21, minute: 40, timeZone: 'Asia/Ho_Chi_Minh' })
    expect([before.year.label, before.month.label]).toEqual(['Giáp Thìn', 'Đinh Sửu'])
    expect([after.year.label, after.month.label]).toEqual(['Ất Tỵ', 'Mậu Dần'])
  })
})

describe('Kinh Dịch — cấu trúc quẻ theo bảng Văn Vương giáo khoa', () => {
  // [số quẻ, hào dưới → trên]
  it.each([
    [12, [0, 0, 0, 1, 1, 1]], [24, [1, 0, 0, 0, 0, 0]], [23, [0, 0, 0, 0, 0, 1]], [29, [0, 1, 0, 0, 1, 0]],
    [30, [1, 0, 1, 1, 0, 1]], [43, [1, 1, 1, 1, 1, 0]], [44, [0, 1, 1, 1, 1, 1]], [51, [1, 0, 0, 1, 0, 0]],
    [52, [0, 0, 1, 0, 0, 1]], [64, [0, 1, 0, 1, 0, 1]],
  ] as const)('Quẻ %i', (n, lines) => expect(hexagramNumber([...lines])).toBe(n))
})

describe('Tử Vi — quy tắc giáo khoa (kiểm độc lập với iztro)', () => {
  const CUC: Record<string, number> = { 'Thủy Nhị Cục': 2, 'Mộc Tam Cục': 3, 'Kim Tứ Cục': 4, 'Thổ Ngũ Cục': 5, 'Hỏa Lục Cục': 6 }
  /** An sao Tử Vi theo cục + ngày: tìm x nhỏ nhất để (ngày + x) chia hết cho cục; từ Dần đếm (thương − 1); x lẻ lùi x, x chẵn tiến x. */
  const tuViBranch = (cuc: number, day: number) => {
    let x = 0
    while ((day + x) % cuc !== 0) x++
    const base = 2 + (day + x) / cuc - 1
    return (((x % 2 ? base - x : base + x) % 12) + 12) % 12
  }
  it('Bảng an Tử Vi: ngày 1 theo từng cục (Thủy nhị→Sửu, Mộc tam→Thìn, Kim tứ→Hợi, Thổ ngũ→Ngọ, Hỏa lục→Dậu)', () => {
    expect([2, 3, 4, 5, 6].map((c) => BRANCHES[tuViBranch(c, 1)])).toEqual(['Sửu', 'Thìn', 'Hợi', 'Ngọ', 'Dậu'])
  })
  it('Vị trí Tử Vi & Thiên Phủ khớp quy tắc giáo khoa trên 300 lá số (giờ Sửu–Hợi)', () => {
    let checked = 0
    for (let y = 1960; y < 2020; y += 3) {
      for (const m of [1, 4, 7, 10, 12]) {
        for (const d of [1, 9, 17, 25]) {
          const r = computeTuvi({ lunarYear: y, lunarMonth: m, lunarDay: d, leap: false, timeIndex: 1 + ((y + m + d) % 11), sex: y % 2 ? 'male' : 'female' })
          if (!r.ok) continue
          const cuc = CUC[r.chart.fiveElementsClass]
          expect(cuc).toBeDefined()
          const tv = r.chart.palaces.find((p) => p.major.some((s) => s.name === 'Tử Vi'))!
          const tp = r.chart.palaces.find((p) => p.major.some((s) => s.name === 'Thiên Phủ'))!
          expect(tv.branchIndex).toBe(tuViBranch(cuc, d))
          // Thiên Phủ đối xứng Tử Vi qua trục Dần–Thân
          expect(tp.branchIndex).toBe((((4 - tv.branchIndex) % 12) + 12) % 12)
          checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(300)
  }, 60000)
  it('Tứ Hoá theo can năm (các can không tranh cãi giữa trường phái)', () => {
    // Lộc, Quyền, Khoa, Kỵ — bảng phổ biến trong sách Tử Vi.
    const table: [number, string[]][] = [
      [1984, ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương']], // Giáp
      [1985, ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm']], // Ất
      [1986, ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh']], // Bính
      [1987, ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn']], // Đinh
      [1989, ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc']], // Kỷ
      [1991, ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương']], // Tân
      [1993, ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']], // Quý
    ]
    for (const [y, stars] of table) {
      const r = computeTuvi({ lunarYear: y, lunarMonth: 6, lunarDay: 10, leap: false, timeIndex: 5, sex: 'male' })
      expect(r.ok).toBe(true)
      if (!r.ok) continue
      const all = r.chart.palaces.flatMap((p) => [...p.major, ...p.minor])
      const by = (m: string) => all.find((s) => s.mutagen === m)?.name
      expect([by('Lộc'), by('Quyền'), by('Khoa'), by('Kỵ')]).toEqual(stars)
    }
  })
})
