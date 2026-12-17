import { describe, expect, it } from 'vitest'
import { SAMPLE_PROFILES, baziFor } from '../profiles/profiles'
import { branchRelation } from './engine'
import { pickDays, rankDays } from './pickDays'
import { scoreDay } from './score'

const an = SAMPLE_PROFILES[0]
const start = { y: 2027, m: 1, d: 1 }

describe('Chọn ngày theo lá số', () => {
  const days = pickDays({ start, days: 60, purpose: 'ky-ket', profile: an })
  const natal = baziFor(an)!.day.branch

  it('xét nhật chi Bát Tự: hợp → thuận, xung/hình/hại → nên tránh', () => {
    expect(days.length).toBe(60)
    for (const d of days) {
      const rel = branchRelation(d.info.dayBranch, natal)
      expect(d.natalRel).toBe(rel)
      const c = d.criteria.find((x) => x.key === 'nhatchi')
      if (rel === 'luc-hop' || rel === 'tam-hop') expect(c?.effect).toBe('good')
      else if (rel === 'xung' || rel === 'hinh' || rel === 'hai') expect(c?.effect).toBe('bad')
      else expect(c).toBeUndefined()
    }
    expect(days.some((d) => d.natalRel === 'xung')).toBe(true)
  })

  it('đếm tiêu chí và mức khớp với danh sách căn cứ', () => {
    for (const d of days) {
      expect(d.goodCount).toBe(d.criteria.filter((x) => x.effect === 'good').length)
      expect(d.badCount).toBe(d.criteria.filter((x) => x.effect === 'bad').length)
      if (d.tier === 'nhieu-thuan') expect(d.badCount).toBe(0)
    }
  })

  it('ngày xung nhật chi không bao giờ ở mức "thuận theo nhiều tiêu chí"', () => {
    expect(days.filter((d) => d.natalRel === 'xung').every((d) => d.tier !== 'nhieu-thuan')).toBe(true)
  })

  it('Độ thuận dùng cùng công thức với vòng %', () => {
    const d = days[5]
    expect(d.score).toBe(scoreDay(d.date, natal, 1992).score)
  })

  it('xếp hạng: mức tốt trước, rồi điểm', () => {
    const r = rankDays(days)
    const order = { 'nhieu-thuan': 0, 'can-nhac': 1, 'nen-tranh': 2 }
    for (let i = 1; i < r.length; i++) expect(order[r[i - 1].tier]).toBeLessThanOrEqual(order[r[i].tier])
  })

  it('không hồ sơ: chỉ lịch chung, không có điểm cá nhân', () => {
    const g = pickDays({ start, days: 10, purpose: 'khai-truong' })
    expect(g.every((d) => d.score === null && d.criteria.every((c) => c.scope === 'general'))).toBe(true)
  })
})
