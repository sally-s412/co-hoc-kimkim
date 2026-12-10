import { describe, expect, it } from 'vitest'
import { SAMPLE_PROFILES } from '../profiles/profiles'
import { addDays } from './period'
import { SCORE_BASE, bandOf, scoreDay, scorePeriod } from './score'

const an = SAMPLE_PROFILES[0]
const start = { y: 2026, m: 1, d: 1 }

describe('Độ thuận (kk-thuan)', () => {
  it('tổng điểm = nền + các yếu tố, kẹp trong 5–95', () => {
    for (let i = 0; i < 400; i++) {
      const d = addDays(start, i)
      for (let br = 0; br < 12; br++) {
        const r = scoreDay(d, br, 1992)
        const raw = SCORE_BASE + r.factors.reduce((s, f) => s + f.points, 0)
        expect(r.score).toBe(Math.max(5, Math.min(95, raw)))
        expect(r.score).toBeGreaterThanOrEqual(5)
        expect(r.score).toBeLessThanOrEqual(95)
      }
    }
  })

  it('xác định: cùng đầu vào cho cùng kết quả', () => {
    expect(scorePeriod(an, 'month', start)).toEqual(scorePeriod(an, 'month', start))
  })

  it('luôn có yếu tố thần trực (hoàng/hắc đạo)', () => {
    const r = scoreDay(start, 0)
    expect(r.factors.some((f) => f.id.startsWith('than.'))).toBe(true)
  })

  it('tuần/tháng là trung bình các ngày', () => {
    for (const p of ['week', 'month'] as const) {
      const s = scorePeriod(an, p, start)!
      expect(s.days.length).toBe(p === 'week' ? 7 : 31)
      const mean = s.days.reduce((a, d) => a + d.score, 0) / s.days.length
      expect(s.score).toBe(Math.round(mean))
      expect(s.factors).toEqual([])
      expect(s.goodDays).toBe(s.days.filter((d) => d.score >= 62).length)
    }
  })

  it('kỳ ngày: điểm bằng điểm của chính ngày đó', () => {
    const s = scorePeriod(an, 'day', start)!
    expect(s.days.length).toBe(1)
    expect(s.score).toBe(s.days[0].score)
    expect(s.factors).toBe(s.days[0].factors)
  })

  it('ngưỡng mức', () => {
    expect(bandOf(95).label).toBe('Rất thuận')
    expect(bandOf(75).band).toBe('rat-thuan')
    expect(bandOf(74).band).toBe('thuan')
    expect(bandOf(62).band).toBe('thuan')
    expect(bandOf(61).band).toBe('binh')
    expect(bandOf(48).band).toBe('binh')
    expect(bandOf(47).band).toBe('cham')
    expect(bandOf(35).band).toBe('cham')
    expect(bandOf(34).band).toBe('luu-y')
  })

  it('không có Bát Tự thì không tính', () => {
    const bad = { ...an, id: 'x', calendar: 'lunar' as const, y: 2024, m: 12, d: 30, lunarLeap: true }
    expect(scorePeriod(bad, 'day', start)).toBeNull()
  })
})
