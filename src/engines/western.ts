/**
 * Chiêm tinh phương Tây — bản đồ sao lúc sinh.
 * Quy ước (phổ biến nhất): hoàng đạo NHIỆT ĐỚI (Tropical), hệ nhà PLACIDUS; vĩ độ > 66° (Placidus không xác định)
 * chuyển sang Whole Sign và ghi rõ. Vị trí hành tinh: astronomy-engine (MIT), toạ độ địa tâm, hoàng đạo thật của ngày,
 * có hiệu chỉnh quang sai. Góc chiếu chính: hợp/xung/tam hợp/vuông/lục hợp với orb chuẩn.
 */
import * as A from 'astronomy-engine'
import { zoneOffsetMinutes } from './tz'

export const WESTERN_METHOD = {
  id: 'kimkim-western',
  version: '1.0',
  label: 'Chiêm tinh phương Tây · Tropical · nhà Placidus',
  source:
    'Vị trí hành tinh: thư viện astronomy-engine 2.1 (MIT, dựa trên VSOP87/NOVAS, sai số < 1 phút cung). Hoàng đạo nhiệt đới (điểm Xuân phân = 0° Bạch Dương). Nhà Placidus theo công thức bán cung; Whole Sign khi vĩ độ quá cao. Góc chiếu chính với orb 8° (hợp, xung, tam hợp), 7° (vuông), 6° (lục hợp).',
}

export const SIGNS = [
  { key: 'aries', vi: 'Bạch Dương', glyph: '♈', element: 'Lửa', mode: 'Tiên phong' },
  { key: 'taurus', vi: 'Kim Ngưu', glyph: '♉', element: 'Đất', mode: 'Kiên định' },
  { key: 'gemini', vi: 'Song Tử', glyph: '♊', element: 'Khí', mode: 'Linh hoạt' },
  { key: 'cancer', vi: 'Cự Giải', glyph: '♋', element: 'Nước', mode: 'Tiên phong' },
  { key: 'leo', vi: 'Sư Tử', glyph: '♌', element: 'Lửa', mode: 'Kiên định' },
  { key: 'virgo', vi: 'Xử Nữ', glyph: '♍', element: 'Đất', mode: 'Linh hoạt' },
  { key: 'libra', vi: 'Thiên Bình', glyph: '♎', element: 'Khí', mode: 'Tiên phong' },
  { key: 'scorpio', vi: 'Bọ Cạp', glyph: '♏', element: 'Nước', mode: 'Kiên định' },
  { key: 'sagittarius', vi: 'Nhân Mã', glyph: '♐', element: 'Lửa', mode: 'Linh hoạt' },
  { key: 'capricorn', vi: 'Ma Kết', glyph: '♑', element: 'Đất', mode: 'Tiên phong' },
  { key: 'aquarius', vi: 'Bảo Bình', glyph: '♒', element: 'Khí', mode: 'Kiên định' },
  { key: 'pisces', vi: 'Song Ngư', glyph: '♓', element: 'Nước', mode: 'Linh hoạt' },
] as const

export const BODIES = [
  { key: 'sun', vi: 'Mặt Trời', glyph: '☉', body: A.Body.Sun },
  { key: 'moon', vi: 'Mặt Trăng', glyph: '☽', body: A.Body.Moon },
  { key: 'mercury', vi: 'Sao Thuỷ', glyph: '☿', body: A.Body.Mercury },
  { key: 'venus', vi: 'Sao Kim', glyph: '♀', body: A.Body.Venus },
  { key: 'mars', vi: 'Sao Hoả', glyph: '♂', body: A.Body.Mars },
  { key: 'jupiter', vi: 'Sao Mộc', glyph: '♃', body: A.Body.Jupiter },
  { key: 'saturn', vi: 'Sao Thổ', glyph: '♄', body: A.Body.Saturn },
  { key: 'uranus', vi: 'Thiên Vương', glyph: '♅', body: A.Body.Uranus },
  { key: 'neptune', vi: 'Hải Vương', glyph: '♆', body: A.Body.Neptune },
  { key: 'pluto', vi: 'Diêm Vương', glyph: '♇', body: A.Body.Pluto },
] as const
export type BodyKey = (typeof BODIES)[number]['key']

export const ASPECTS = [
  { key: 'conjunction', vi: 'Hợp', angle: 0, orb: 8, glyph: '☌' },
  { key: 'opposition', vi: 'Xung', angle: 180, orb: 8, glyph: '☍' },
  { key: 'trine', vi: 'Tam hợp', angle: 120, orb: 8, glyph: '△' },
  { key: 'square', vi: 'Vuông', angle: 90, orb: 7, glyph: '□' },
  { key: 'sextile', vi: 'Lục hợp', angle: 60, orb: 6, glyph: '⚹' },
] as const

const DEG = Math.PI / 180
export const norm360 = (x: number) => ((x % 360) + 360) % 360
export const signOf = (lon: number) => SIGNS[Math.floor(norm360(lon) / 30)]
export function fmtDeg(lon: number) {
  const inSign = norm360(lon) % 30
  let d = Math.floor(inSign)
  let m = Math.round((inSign - d) * 60)
  if (m === 60) { d += 1; m = 0 }
  return `${d}°${String(m).padStart(2, '0')}′`
}

export interface WesternInput {
  year: number
  month: number
  day: number
  /** null = không rõ giờ: tính tại 12:00 địa phương, KHÔNG tính nhà/ASC, Mặt Trăng ghi dạng khoảng */
  hour: number | null
  minute: number | null
  timeZone: string
  latitude?: number
  longitude?: number
}

export interface Placement {
  key: BodyKey
  vi: string
  glyph: string
  lon: number
  sign: (typeof SIGNS)[number]
  degree: string
  retrograde: boolean
  house: number | null
  /** khi không rõ giờ: khoảng kinh độ có thể trong ngày */
  range?: { from: number; to: number; signs: string[] }
}

export interface AspectHit {
  a: BodyKey | 'asc' | 'mc'
  b: BodyKey | 'asc' | 'mc'
  type: (typeof ASPECTS)[number]
  orb: number
}

export interface WesternChart {
  utc: Date
  zodiac: 'tropical'
  houseSystem: 'placidus' | 'whole-sign' | null
  bodies: Placement[]
  asc: number | null
  mc: number | null
  cusps: number[] | null
  aspects: AspectHit[]
  warnings: string[]
}

export function eclipticLon(body: A.Body, t: A.AstroTime): number {
  if (body === A.Body.Sun) return A.SunPosition(t).elon
  const v = A.GeoVector(body, t, true)
  const r = A.RotateVector(A.Rotation_EQJ_ECT(t), v)
  return norm360(A.SphereFromVector(r).lon)
}

/** Điểm hoàng đạo có xích kinh cho trước */
const lonFromRa = (ra: number, eps: number) => norm360(Math.atan2(Math.sin(ra * DEG), Math.cos(ra * DEG) * Math.cos(eps * DEG)) / DEG)

export function angles(ramc: number, lat: number, eps: number) {
  const mc = norm360(Math.atan2(Math.sin(ramc * DEG), Math.cos(ramc * DEG) * Math.cos(eps * DEG)) / DEG)
  const asc = norm360(Math.atan2(Math.cos(ramc * DEG), -(Math.sin(ramc * DEG) * Math.cos(eps * DEG) + Math.tan(lat * DEG) * Math.sin(eps * DEG))) / DEG)
  return { mc, asc }
}

/** Cung nhà Placidus (12 đỉnh, đỉnh 1 = ASC). null nếu không xác định (vĩ độ cực). */
export function placidusCusps(ramc: number, lat: number, eps: number): number[] | null {
  if (Math.abs(lat) >= 66) return null
  const { mc, asc } = angles(ramc, lat, eps)
  const tanPhi = Math.tan(lat * DEG)
  const cusp = (frac: number, above: boolean): number | null => {
    let lon = above ? norm360(mc + 30 * frac * 3) : norm360(mc + 180 - 30 * (1 - frac) * 3)
    for (let i = 0; i < 50; i++) {
      const dec = Math.asin(Math.sin(eps * DEG) * Math.sin(lon * DEG))
      const x = -tanPhi * Math.tan(dec)
      if (Math.abs(x) > 1) return null
      const dsa = Math.acos(x) / DEG // bán cung ngày
      const nsa = 180 - dsa
      const ra = above ? ramc + dsa * frac : ramc + 180 - nsa * (1 - frac)
      const next = lonFromRa(norm360(ra), eps)
      if (Math.abs(((next - lon + 540) % 360) - 180) < 1e-7) return next
      lon = next
    }
    return lon
  }
  const c11 = cusp(1 / 3, true)
  const c12 = cusp(2 / 3, true)
  const c2 = cusp(1 / 3, false)
  const c3 = cusp(2 / 3, false)
  if ([c11, c12, c2, c3].some((x) => x === null)) return null
  const c = [asc, c2!, c3!, norm360(mc + 180), 0, 0, norm360(asc + 180), 0, 0, mc, c11!, c12!]
  c[4] = norm360(c11! + 180)
  c[5] = norm360(c12! + 180)
  c[7] = norm360(c2! + 180)
  c[8] = norm360(c3! + 180)
  return c
}

export function houseOf(lon: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i]
    const b = cusps[(i + 1) % 12]
    const span = norm360(b - a)
    if (norm360(lon - a) < span) return i + 1
  }
  return 12
}

function aspectsOf(points: { key: AspectHit['a']; lon: number }[]): AspectHit[] {
  const out: AspectHit[] = []
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++) {
      if ((points[i].key === 'asc' || points[i].key === 'mc') && (points[j].key === 'asc' || points[j].key === 'mc')) continue
      const d = Math.abs(((points[i].lon - points[j].lon + 540) % 360) - 180)
      for (const t of ASPECTS) {
        const orb = Math.abs(d - t.angle)
        if (orb <= t.orb) out.push({ a: points[i].key, b: points[j].key, type: t, orb: Math.round(orb * 10) / 10 })
      }
    }
  return out.sort((x, y) => x.orb - y.orb)
}

export function computeWestern(input: WesternInput): WesternChart {
  const warnings: string[] = []
  const timeKnown = input.hour !== null && input.minute !== null
  const h = timeKnown ? input.hour! : 12
  const mi = timeKnown ? input.minute! : 0
  const off = zoneOffsetMinutes(input.timeZone, input.year, input.month, input.day, h, mi)
  const utc = new Date(Date.UTC(input.year, input.month - 1, input.day, h, mi) - off * 60000)
  const t = A.MakeTime(utc)

  const latOk = typeof input.latitude === 'number' && Number.isFinite(input.latitude) && Math.abs(input.latitude) <= 90
  const lonOk = typeof input.longitude === 'number' && Number.isFinite(input.longitude) && Math.abs(input.longitude) <= 180
  let asc: number | null = null
  let mc: number | null = null
  let cusps: number[] | null = null
  let houseSystem: WesternChart['houseSystem'] = null
  if (timeKnown && latOk && lonOk) {
    const eps = A.e_tilt(t).tobl
    const ramc = norm360(A.SiderealTime(t) * 15 + input.longitude!)
    const an = angles(ramc, input.latitude!, eps)
    asc = an.asc
    mc = an.mc
    cusps = placidusCusps(ramc, input.latitude!, eps)
    houseSystem = 'placidus'
    if (!cusps) {
      const s = Math.floor(asc / 30) * 30
      cusps = Array.from({ length: 12 }, (_, i) => norm360(s + 30 * i))
      houseSystem = 'whole-sign'
      warnings.push('Vĩ độ nơi sinh quá cao, hệ Placidus không xác định được — dùng hệ Whole Sign.')
    }
  } else if (!timeKnown) {
    warnings.push('Chưa rõ giờ sinh: không tính Cung Mọc (ASC), Thiên Đỉnh (MC) và 12 nhà. Vị trí tính tại 12:00; Mặt Trăng đi ~13°/ngày nên ghi dạng khoảng.')
  } else {
    warnings.push('Thiếu toạ độ nơi sinh: không tính được Cung Mọc và nhà. Chọn thành phố có sẵn hoặc nhập kinh độ, vĩ độ.')
  }

  const dayStart = A.MakeTime(new Date(Date.UTC(input.year, input.month - 1, input.day, 0, 0) - zoneOffsetMinutes(input.timeZone, input.year, input.month, input.day, 0, 0) * 60000))
  const dayEnd = dayStart.AddDays(1)

  const bodies: Placement[] = BODIES.map((b) => {
    const lon = eclipticLon(b.body, t)
    const before = b.key === 'sun' || b.key === 'moon' ? lon : eclipticLon(b.body, t.AddDays(-0.5))
    const after = b.key === 'sun' || b.key === 'moon' ? lon : eclipticLon(b.body, t.AddDays(0.5))
    const retrograde = b.key !== 'sun' && b.key !== 'moon' && ((after - before + 540) % 360) - 180 < 0
    const p: Placement = { key: b.key, vi: b.vi, glyph: b.glyph, lon, sign: signOf(lon), degree: fmtDeg(lon), retrograde, house: cusps ? houseOf(lon, cusps) : null }
    if (!timeKnown) {
      const from = eclipticLon(b.body, dayStart)
      const to = eclipticLon(b.body, dayEnd)
      const sFrom = signOf(from).vi
      const sTo = signOf(to).vi
      if (b.key === 'moon' || sFrom !== sTo) p.range = { from, to, signs: sFrom === sTo ? [sFrom] : [sFrom, sTo] }
    }
    return p
  })

  const pts: { key: AspectHit['a']; lon: number }[] = bodies.filter((b) => timeKnown || b.key !== 'moon').map((b) => ({ key: b.key, lon: b.lon }))
  if (asc !== null) pts.push({ key: 'asc', lon: asc })
  if (mc !== null) pts.push({ key: 'mc', lon: mc })
  return { utc, zodiac: 'tropical', houseSystem, bodies, asc, mc, cusps, aspects: aspectsOf(pts), warnings }
}
