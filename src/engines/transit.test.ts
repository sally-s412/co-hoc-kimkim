import { describe, expect, it } from 'vitest'
import * as A from 'astronomy-engine'
import { computeTransits, phaseName, toneOf } from './transit'
import { computeWestern, eclipticLon, signOf } from './western'
import { readTransitDay } from '../content/transit'

const HCM = { timeZone: 'Asia/Ho_Chi_Minh', latitude: 10.78, longitude: 106.7 }
const natalAn = computeWestern({ year: 1992, month: 8, day: 15, hour: 7, minute: 30, ...HCM })
const natalNoTime = computeWestern({ year: 1992, month: 8, day: 15, hour: null, minute: null, ...HCM })

describe('Vận hạn chiêm tinh theo ngày', () => {
  it('vị trí trong ngày = vị trí lúc 12:00 địa phương', () => {
    const d = computeTransits(natalAn, { y: 2026, m: 12, d: 10 }, 'Asia/Ho_Chi_Minh')
    expect(d.noonUtc.toISOString()).toBe('2026-12-10T05:00:00.000Z')
    const moon = eclipticLon(A.Body.Moon, A.MakeTime(d.noonUtc))
    expect(d.moon.sign.key).toBe(signOf(moon).key)
    expect(d.sky[0].sign.vi).toBe('Nhân Mã') // Mặt Trời giữa tháng 12
  })

  it('Sao Thuỷ nghịch hành 1–25/4/2024, thuận hành giữa tháng 5', () => {
    expect(computeTransits(natalAn, { y: 2024, m: 4, d: 10 }, 'UTC').retrograde).toContain('mercury')
    expect(computeTransits(natalAn, { y: 2024, m: 5, d: 15 }, 'UTC').retrograde).not.toContain('mercury')
  })

  it('pha Mặt Trăng: nhật thực 8/4/2024 là trăng non, 24/4/2024 trăng tròn', () => {
    expect(computeTransits(natalAn, { y: 2024, m: 4, d: 8 }, 'America/Chicago').moon.phase.name).toBe('Trăng non')
    expect(computeTransits(natalAn, { y: 2024, m: 4, d: 24 }, 'UTC').moon.phase.name).toBe('Trăng tròn')
    expect([0, 90, 180, 270].map(phaseName)).toEqual(['Trăng non', 'Thượng huyền', 'Trăng tròn', 'Hạ huyền'])
  })

  it('phát hiện góc chiếu chính xác trong ngày và giờ chính xác', () => {
    // dựng "bản đồ gốc" có Mặt Trời đúng bằng vị trí Mặt Trời lúc 15:00 ngày 10/12/2026 (VN)
    const t = A.MakeTime(new Date(Date.UTC(2026, 11, 10, 8, 0)))
    const lon = eclipticLon(A.Body.Sun, t)
    const fake = { ...natalAn, bodies: natalAn.bodies.map((b) => (b.key === 'sun' ? { ...b, lon } : b)) }
    const d = computeTransits(fake, { y: 2026, m: 12, d: 10 }, 'Asia/Ho_Chi_Minh')
    const hit = d.hits.find((h) => h.transit === 'sun' && h.natal === 'sun' && h.aspect.key === 'conjunction')!
    expect(hit.exactToday).toBe(true)
    expect(hit.exactAt).toBe('15:00')
  })

  it('Mặt Trăng chỉ tính khi chính xác trong ngày; orb hành tinh khác ≤ 2°', () => {
    for (const day of [1, 5, 9, 13, 17, 21, 25, 29]) {
      const d = computeTransits(natalAn, { y: 2026, m: 3, d: day }, 'Asia/Ho_Chi_Minh')
      for (const h of d.hits) {
        if (h.transit === 'moon') expect(h.exactToday).toBe(true)
        else if (!h.exactToday) expect(h.orb).toBeLessThanOrEqual(2)
      }
      // xếp theo trọng số giảm dần
      for (let i = 1; i < d.hits.length; i++) expect(d.hits[i - 1].weight).toBeGreaterThanOrEqual(d.hits[i].weight)
    }
  })

  it('giờ Mặt Trăng đổi cung nằm trong ngày và đúng cung', () => {
    let found = 0
    for (let day = 1; day <= 10; day++) {
      const d = computeTransits(natalAn, { y: 2026, m: 1, d: day }, 'Asia/Ho_Chi_Minh')
      if (!d.moon.ingress) continue
      found++
      const [hh, mm] = d.moon.ingress.at.split(':').map(Number)
      const ms = Date.UTC(2026, 0, day, hh, mm) - 7 * 3600000
      const before = signOf(eclipticLon(A.Body.Moon, A.MakeTime(new Date(ms - 5 * 60000))))
      const after = signOf(eclipticLon(A.Body.Moon, A.MakeTime(new Date(ms + 5 * 60000))))
      expect(after.key).toBe(d.moon.ingress.to.key)
      expect(before.key).not.toBe(after.key)
    }
    expect(found).toBeGreaterThanOrEqual(3) // ~2.3 ngày đổi cung một lần
  })

  it('không rõ giờ sinh: không so với Mặt Trăng gốc, ASC, MC; không có nhà', () => {
    const d = computeTransits(natalNoTime, { y: 2026, m: 12, d: 10 }, 'Asia/Ho_Chi_Minh')
    expect(d.hits.some((h) => h.natal === 'moon' || h.natal === 'asc' || h.natal === 'mc')).toBe(false)
    expect(d.moon.natalHouse).toBeNull()
    expect(d.limits.join(' ')).toMatch(/Chưa rõ giờ sinh/)
  })

  it('sắc thái góc chiếu', () => {
    expect(toneOf('mars', 'square')).toBe('care')
    expect(toneOf('venus', 'trine')).toBe('good')
    expect(toneOf('jupiter', 'conjunction')).toBe('good')
    expect(toneOf('saturn', 'conjunction')).toBe('neutral')
  })

  it('lời đọc: ổn định, có nên làm/nên tránh, không nói chuyện nhạy cảm', () => {
    for (let day = 1; day <= 60; day++) {
      const dt = new Date(Date.UTC(2026, 0, day))
      const date = { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }
      const a = readTransitDay(computeTransits(natalAn, date, 'Asia/Ho_Chi_Minh'))
      const b = readTransitDay(computeTransits(natalAn, date, 'Asia/Ho_Chi_Minh'))
      expect(a).toEqual(b)
      expect(a.doList.length).toBeGreaterThanOrEqual(2)
      expect(a.avoidList.length).toBeGreaterThanOrEqual(1)
      const text = [a.title, a.message, a.moonLine, ...a.doList, ...a.avoidList].join(' ')
      expect(text).not.toMatch(/bệnh|tai nạn|tử vong|chết|phá sản|%/i)
    }
  })
})
