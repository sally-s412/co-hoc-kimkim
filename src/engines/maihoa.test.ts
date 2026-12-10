import { describe, expect, it } from 'vitest'
import { castMaiHoa, r6, r8, theDungRelation, wallClock, type WallTime } from './maihoa'
import { lunarToSolar } from './lunar'

/** Giờ dương ứng với một ngày âm cho trước, ở giờ h. */
function at(lunarDay: number, lunarMonth: number, lunarYear: number, h: number): WallTime {
  const s = lunarToSolar(lunarDay, lunarMonth, lunarYear, false)!
  return { y: s.year, m: s.month, d: s.day, h, min: 0 }
}

describe('Mai Hoa Dịch Số', () => {
  it('số dư: 0 → 8 (quẻ) và 0 → 6 (hào)', () => {
    expect([r8(8), r8(16), r8(9), r8(34)]).toEqual([8, 8, 1, 2])
    expect([r6(6), r6(12), r6(43), r6(29)]).toEqual([6, 6, 1, 5])
  })

  it('Quan mai chiêm: năm Thìn, tháng 12, ngày 17, giờ Thân → Cách, hào 1, hỗ Cấu, biến Hàm; Dụng khắc Thể', () => {
    const r = castMaiHoa({ method: 'time', at: at(17, 12, 2024, 16) }) // 2024 Giáp Thìn, 16h = giờ Thân
    expect(r.lunar.yearBranch).toBe(5)
    expect(r.lunar.hourBranch).toBe(9)
    expect(r.upper.name).toBe('Đoài')
    expect(r.lower.name).toBe('Ly')
    expect(r.moving).toBe(1)
    expect(r.primary).toBe(49)
    expect(r.mutual).toBe(44)
    expect(r.changed).toBe(31)
    expect(r.the.trigram.name).toBe('Đoài')
    expect(r.dung.trigram.name).toBe('Ly')
    expect(r.relation).toBe('dung-khac-the')
  })

  it('Mục đan chiêm: năm Tỵ, tháng 3, ngày 16, giờ Mão → Cấu, hào 5, hỗ Càn, biến Đỉnh; Dụng khắc Thể', () => {
    const r = castMaiHoa({ method: 'time', at: at(16, 3, 2025, 6) }) // 2025 Ất Tỵ, 6h = giờ Mão
    expect(r.upper.name).toBe('Càn')
    expect(r.lower.name).toBe('Tốn')
    expect(r.moving).toBe(5)
    expect(r.primary).toBe(44)
    expect(r.mutual).toBe(1)
    expect(r.changed).toBe(50)
    expect(r.the.trigram.name).toBe('Tốn')
    expect(r.dung.trigram.name).toBe('Càn')
    expect(r.relation).toBe('dung-khac-the')
    expect(r.outcome.trigram.name).toBe('Ly')
    expect(r.outcome.relation).toBe('the-sinh-dung') // Mộc sinh Hỏa
  })

  it('từ 23:00 là giờ Tý của ngày âm kế tiếp', () => {
    const s = lunarToSolar(5, 3, 2026, false)!
    const before = castMaiHoa({ method: 'time', at: { y: s.year, m: s.month, d: s.day, h: 22, min: 59 } })
    const after = castMaiHoa({ method: 'time', at: { y: s.year, m: s.month, d: s.day, h: 23, min: 0 } })
    expect(before.lunar.day).toBe(5)
    expect(before.lunar.hourBranch).toBe(12)
    expect(after.lunar.day).toBe(6)
    expect(after.lunar.hourBranch).toBe(1)
  })

  it('hai con số: trên = a mod 8, dưới = b mod 8, hào = (a + b + giờ) mod 6', () => {
    const r = castMaiHoa({ method: 'number', a: 11, b: 6, at: { y: 2026, m: 12, d: 10, h: 10, min: 0 } }) // giờ Tỵ = 6
    expect(r.upper.name).toBe('Ly') // 11 mod 8 = 3 → Ly
    expect(r.lower.name).toBe('Khảm') // 6
    expect(r.moving).toBe(r6(11 + 6 + 6))
    expect(r.primary).toBe(64) // Hỏa Thủy Vị Tế
    expect(() => castMaiHoa({ method: 'number', a: 0, b: 3, at: { y: 2026, m: 1, d: 1, h: 1, min: 0 } })).toThrow()
  })

  it('hỗ và biến nhất quán với quẻ chủ, Thể/Dụng theo vị trí hào động', () => {
    for (let a = 1; a <= 8; a++)
      for (let b = 1; b <= 8; b++)
        for (const h of [0, 5, 13]) {
          const r = castMaiHoa({ method: 'number', a, b, at: { y: 2026, m: 6, d: 1, h, min: 0 } })
          expect(r.mutualLines).toEqual([...r.primaryLines.slice(1, 4), ...r.primaryLines.slice(2, 5)])
          expect(r.changedLines.filter((v, i) => v !== r.primaryLines[i]).length).toBe(1)
          expect(r.dung.pos).toBe(r.moving <= 3 ? 'lower' : 'upper')
          expect(r.the.pos).not.toBe(r.dung.pos)
        }
  })

  it('quan hệ Thể–Dụng theo ngũ hành', () => {
    expect(theDungRelation('Kim', 'Kim')).toBe('ti-hoa')
    expect(theDungRelation('Kim', 'Thổ')).toBe('dung-sinh-the')
    expect(theDungRelation('Kim', 'Thủy')).toBe('the-sinh-dung')
    expect(theDungRelation('Kim', 'Mộc')).toBe('the-khac-dung')
    expect(theDungRelation('Kim', 'Hỏa')).toBe('dung-khac-the')
  })

  it('wallClock đọc giờ theo múi giờ', () => {
    const t = wallClock('Asia/Ho_Chi_Minh', new Date(Date.UTC(2026, 11, 10, 16, 30)))
    expect(t).toEqual({ y: 2026, m: 12, d: 10, h: 23, min: 30 })
  })
})
