import { describe, expect, it } from 'vitest'
import * as A from 'astronomy-engine'
import { Origin, Horoscope } from 'circular-natal-horoscope-js'
import { angles, computeWestern, houseOf, norm360, placidusCusps, signOf } from './western'

const D = Math.PI / 180
const diff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

describe('chiêm tinh — đối chiếu nguồn độc lập', () => {
  it('Meeus ví dụ 25.a: Mặt Trời 13/10/1992 0h ≈ 199.906° (Thiên Bình)', () => {
    const c = computeWestern({ year: 1992, month: 10, day: 13, hour: 0, minute: 0, timeZone: 'UTC', latitude: 0, longitude: 0 })
    const sun = c.bodies.find((b) => b.key === 'sun')!
    expect(diff(sun.lon, 199.906)).toBeLessThan(0.01)
    expect(sun.sign.vi).toBe('Thiên Bình')
  })

  const cases = [
    { y: 1992, m: 8, d: 15, h: 7, mi: 30, lat: 21.03, lon: 105.85, tz: 'Asia/Ho_Chi_Minh' },
    { y: 1985, m: 1, d: 3, h: 22, mi: 10, lat: 40.71, lon: -74.0, tz: 'America/New_York' },
    { y: 1970, m: 11, d: 30, h: 15, mi: 45, lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' },
  ]
  it.each(cases)('khớp thư viện circular-natal-horoscope-js: $y-$m-$d', (c) => {
    const w = computeWestern({ year: c.y, month: c.m, day: c.d, hour: c.h, minute: c.mi, timeZone: c.tz, latitude: c.lat, longitude: c.lon })
    const hs = new Horoscope({
      origin: new Origin({ year: c.y, month: c.m - 1, date: c.d, hour: c.h, minute: c.mi, latitude: c.lat, longitude: c.lon }),
      houseSystem: 'placidus', zodiac: 'tropical', aspectPoints: [], aspectWithPoints: [], aspectTypes: [], customOrbs: {}, language: 'en',
    })
    expect(diff(w.asc!, hs.Ascendant.ChartPosition.Ecliptic.DecimalDegrees)).toBeLessThan(0.02)
    expect(diff(w.mc!, hs.Midheaven.ChartPosition.Ecliptic.DecimalDegrees)).toBeLessThan(0.02)
    for (const b of w.bodies) {
      expect(diff(b.lon, hs.CelestialBodies[b.key].ChartPosition.Ecliptic.DecimalDegrees)).toBeLessThan(0.02)
      if (b.key !== 'sun' && b.key !== 'moon') expect(b.retrograde).toBe(hs.CelestialBodies[b.key].isRetrograde)
    }
    // ở vĩ độ thấp/trung bình, hai cách tính Placidus khớp tới ~0.1°
    w.cusps!.forEach((x, i) => expect(diff(x, hs.Houses[i].ChartPosition.StartPosition.Ecliptic.DecimalDegrees)).toBeLessThan(0.15))
  })
})

describe('Placidus & góc', () => {
  it('xích đạo, RAMC = 0 → MC 0° Bạch Dương, ASC 0° Cự Giải', () => {
    const a = angles(0, 0, 23.44)
    expect(diff(a.mc, 0)).toBeLessThan(1e-9)
    expect(diff(a.asc, 90)).toBeLessThan(1e-9)
  })
  it('đỉnh nhà thoả định nghĩa bán cung (sai < 1e-5°) ở London', () => {
    const t = A.MakeTime(new Date('2000-06-21T02:05:00Z'))
    const eps = A.e_tilt(t).tobl
    const lat = 51.51
    const ramc = norm360(A.SiderealTime(t) * 15 - 0.13)
    const c = placidusCusps(ramc, lat, eps)!
    for (const [i, frac, above] of [[10, 1 / 3, true], [11, 2 / 3, true], [1, 1 / 3, false], [2, 2 / 3, false]] as const) {
      const ra = norm360(Math.atan2(Math.sin(c[i] * D) * Math.cos(eps * D), Math.cos(c[i] * D)) / D)
      const dsa = Math.acos(-Math.tan(lat * D) * Math.tan(Math.asin(Math.sin(eps * D) * Math.sin(c[i] * D)))) / D
      const expected = above ? dsa * frac : 180 - (180 - dsa) * (1 - frac)
      expect(Math.abs(norm360(ra - ramc) - expected)).toBeLessThan(1e-5)
    }
    for (let i = 0; i < 6; i++) expect(diff(c[i + 6], c[i] + 180)).toBeLessThan(1e-9)
  })
  it('vĩ độ cực → Whole Sign, có cảnh báo', () => {
    const w = computeWestern({ year: 1990, month: 1, day: 1, hour: 12, minute: 0, timeZone: 'Europe/Oslo', latitude: 70, longitude: 20 })
    expect(w.houseSystem).toBe('whole-sign')
    expect(w.warnings.join(' ')).toMatch(/Whole Sign/)
  })
  it('houseOf bao vòng 360°', () => {
    const cusps = [350, 20, 50, 80, 110, 140, 170, 200, 230, 260, 290, 320]
    expect(houseOf(355, cusps)).toBe(1)
    expect(houseOf(5, cusps)).toBe(1)
    expect(houseOf(345, cusps)).toBe(12)
  })
})

describe('thiếu dữ liệu', () => {
  it('không rõ giờ → không ASC/nhà, Mặt Trăng dạng khoảng, không dùng Mặt Trăng trong góc chiếu', () => {
    const w = computeWestern({ year: 1998, month: 12, day: 2, hour: null, minute: null, timeZone: 'Asia/Ho_Chi_Minh', latitude: 16.05, longitude: 108.22 })
    expect(w.asc).toBeNull()
    expect(w.cusps).toBeNull()
    expect(w.bodies.every((b) => b.house === null)).toBe(true)
    const moon = w.bodies.find((b) => b.key === 'moon')!
    expect(moon.range).toBeDefined()
    expect(diff(moon.range!.from, moon.range!.to)).toBeGreaterThan(10)
    expect(w.aspects.some((a) => a.a === 'moon' || a.b === 'moon')).toBe(false)
  })
  it('thiếu toạ độ → cảnh báo, không nhà', () => {
    const w = computeWestern({ year: 1998, month: 12, day: 2, hour: 9, minute: 0, timeZone: 'Asia/Ho_Chi_Minh' })
    expect(w.cusps).toBeNull()
    expect(w.warnings.join(' ')).toMatch(/toạ độ/)
  })
  it('signOf', () => {
    expect(signOf(0).vi).toBe('Bạch Dương')
    expect(signOf(359.9).vi).toBe('Song Ngư')
    expect(signOf(-1).vi).toBe('Song Ngư')
  })
})
