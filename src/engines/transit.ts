/**
 * Vận hạn chiêm tinh theo ngày (transit): vị trí thật của các hành tinh trong một ngày dương lịch,
 * theo múi giờ chọn, so với bản đồ sao gốc.
 *
 * Quy ước:
 * - Ngày = 00:00 → 24:00 giờ địa phương. Vị trí "trong ngày" lấy lúc 12:00.
 * - Góc chiếu chính (hợp, lục hợp, vuông, tam hợp, xung). Một góc được tính nếu nó CHÍNH XÁC trong ngày
 *   (đổi dấu giữa 00:00 và 24:00), hoặc lệch tại 12:00 không quá orb transit: Mặt Trời/Thuỷ/Kim/Hoả/Mộc/Thổ 2°,
 *   Thiên Vương/Hải Vương/Diêm Vương 1.5°. Mặt Trăng chỉ tính khi chính xác trong ngày (đi ~13°/ngày).
 * - Điểm gốc: 10 thiên thể + ASC/MC; không rõ giờ sinh thì bỏ Mặt Trăng gốc, ASC, MC và nhà.
 */
import * as A from 'astronomy-engine'
import { ASPECTS, BODIES, eclipticLon, houseOf, norm360, signOf, type BodyKey, type WesternChart } from './western'
import { zoneOffsetMinutes } from './tz'

export const TRANSIT_METHOD = {
  id: 'kimkim-transit',
  version: '1.0',
  label: 'Vận hạn chiêm tinh theo ngày · transit so với bản đồ gốc',
  source:
    'Vị trí hành tinh trong ngày: astronomy-engine (MIT), hoàng đạo nhiệt đới, như bản đồ gốc. Góc chiếu chính; orb transit 2° (Mặt Trời → Sao Thổ), 1.5° (ba hành tinh ngoài); Mặt Trăng chỉ khi chính xác trong ngày. Ngày tính theo múi giờ đã chọn.',
}

export type Tone = 'good' | 'neutral' | 'care'
export type NatalPoint = BodyKey | 'asc' | 'mc'

export interface YMDLike { y: number; m: number; d: number }

export interface TransitHit {
  transit: BodyKey
  natal: NatalPoint
  aspect: (typeof ASPECTS)[number]
  /** lệch lúc 12:00 (độ) */
  orb: number
  /** chính xác trong khoảng 00:00–24:00 */
  exactToday: boolean
  /** giờ địa phương lúc chính xác, nếu trong ngày */
  exactAt?: string
  applying: boolean
  /** hành tinh chậm (Mộc → Diêm Vương): ảnh hưởng kéo dài nhiều ngày/tuần */
  slow: boolean
  tone: Tone
  weight: number
}

export interface TransitDay {
  date: YMDLike
  timeZone: string
  noonUtc: Date
  sky: { key: BodyKey; vi: string; glyph: string; lon: number; sign: ReturnType<typeof signOf>; retrograde: boolean; natalHouse: number | null }[]
  moon: { sign: ReturnType<typeof signOf>; natalHouse: number | null; phase: { name: string; angle: number }; ingress?: { at: string; to: ReturnType<typeof signOf> } }
  hits: TransitHit[]
  retrograde: BodyKey[]
  limits: string[]
}

const ORB: Record<BodyKey, number> = { sun: 2, moon: 0, mercury: 2, venus: 2, mars: 2, jupiter: 2, saturn: 2, uranus: 1.5, neptune: 1.5, pluto: 1.5 }
const T_WEIGHT: Record<BodyKey, number> = { moon: 1, sun: 2, mercury: 2, venus: 2, mars: 3, jupiter: 3.5, saturn: 4.5, uranus: 4, neptune: 3.5, pluto: 4 }
const N_WEIGHT: Record<NatalPoint, number> = { sun: 1.25, moon: 1.2, asc: 1.2, mc: 1.1, mercury: 1, venus: 1, mars: 1, jupiter: 0.8, saturn: 0.8, uranus: 0.5, neptune: 0.5, pluto: 0.5 }
const A_WEIGHT: Record<string, number> = { conjunction: 1, opposition: 0.9, square: 0.9, trine: 0.75, sextile: 0.55 }
const SLOW = new Set<BodyKey>(['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'])
const BENEFIC = new Set<BodyKey>(['sun', 'moon', 'mercury', 'venus', 'jupiter'])

const norm180 = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180

/** Hàm có dấu, bằng 0 khi góc chiếu chính xác. */
function aspectFn(angle: number, tLon: number, nLon: number): number {
  const sep = norm180(tLon - nLon)
  if (angle === 0) return sep
  if (angle === 180) return norm180(sep - 180)
  return Math.abs(sep) - angle
}

export function toneOf(transit: BodyKey, aspect: string): Tone {
  if (aspect === 'trine' || aspect === 'sextile') return 'good'
  if (aspect === 'square' || aspect === 'opposition') return 'care'
  return BENEFIC.has(transit) ? 'good' : 'neutral'
}

const PHASES = ['Trăng non', 'Trăng lưỡi liềm đầu tháng', 'Thượng huyền', 'Trăng gần tròn', 'Trăng tròn', 'Trăng khuyết dần', 'Hạ huyền', 'Trăng lưỡi liềm cuối tháng']
export const phaseName = (angle: number) => PHASES[Math.floor(norm360(angle + 22.5) / 45) % 8]

function localUtc(date: YMDLike, h: number, timeZone: string): Date {
  const off = zoneOffsetMinutes(timeZone, date.y, date.m, date.d, h, 0)
  return new Date(Date.UTC(date.y, date.m - 1, date.d, h, 0) - off * 60000)
}
function hhmm(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat('vi-VN', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(Math.round(ms / 60000) * 60000))
}

/** Tìm thời điểm f đổi dấu trong [a, b] (ms) bằng chia đôi. */
function bisect(f: (ms: number) => number, a: number, b: number): number {
  let fa = f(a)
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2
    const fm = f(m)
    if (fa * fm <= 0) b = m
    else { a = m; fa = fm }
  }
  return (a + b) / 2
}

export function computeTransits(natal: WesternChart, date: YMDLike, timeZone: string): TransitDay {
  const limits: string[] = []
  const start = localUtc(date, 0, timeZone).getTime()
  const nextDay = new Date(Date.UTC(date.y, date.m - 1, date.d + 1))
  const end = localUtc({ y: nextDay.getUTCFullYear(), m: nextDay.getUTCMonth() + 1, d: nextDay.getUTCDate() }, 0, timeZone).getTime()
  const noon = localUtc(date, 12, timeZone)
  const tN = A.MakeTime(noon)
  const lonAt = (body: A.Body, ms: number) => eclipticLon(body, A.MakeTime(new Date(ms)))

  const natalTimeKnown = !natal.bodies[1].range
  if (!natalTimeKnown) limits.push('Chưa rõ giờ sinh: không so với Mặt Trăng gốc, Cung Mọc, Thiên Đỉnh và không xác định nhà.')
  else if (!natal.cusps) limits.push('Thiếu toạ độ nơi sinh: không xác định Cung Mọc và nhà.')
  const points: { key: NatalPoint; lon: number }[] = natal.bodies.filter((b) => natalTimeKnown || b.key !== 'moon').map((b) => ({ key: b.key, lon: b.lon }))
  if (natal.asc !== null) points.push({ key: 'asc', lon: natal.asc })
  if (natal.mc !== null) points.push({ key: 'mc', lon: natal.mc })

  const sky = BODIES.map((b) => {
    const lon = eclipticLon(b.body, tN)
    const ls = lonAt(b.body, start)
    const le = lonAt(b.body, end)
    const retrograde = b.key !== 'sun' && b.key !== 'moon' && norm180(le - ls) < 0
    return { key: b.key, vi: b.vi, glyph: b.glyph, lon, ls, le, body: b.body, sign: signOf(lon), retrograde, natalHouse: natal.cusps ? houseOf(lon, natal.cusps) : null }
  })

  const hits: TransitHit[] = []
  for (const s of sky) {
    for (const p of points) {
      for (const asp of ASPECTS) {
        const fS = aspectFn(asp.angle, s.ls, p.lon)
        const fE = aspectFn(asp.angle, s.le, p.lon)
        const fN = aspectFn(asp.angle, s.lon, p.lon)
        const exactToday = fS * fE <= 0 && Math.abs(fS) < 20 && Math.abs(fE) < 20
        const orb = Math.abs(fN)
        if (!exactToday && (s.key === 'moon' || orb > ORB[s.key])) continue
        let exactAt: string | undefined
        if (exactToday) exactAt = hhmm(bisect((ms) => aspectFn(asp.angle, lonAt(s.body, ms), p.lon), start, end), timeZone)
        const fLater = aspectFn(asp.angle, lonAt(s.body, noon.getTime() + 3 * 3600000), p.lon)
        const tone = toneOf(s.key, asp.key)
        const closeness = exactToday ? 1.3 : 1 - orb / (ORB[s.key] + 1)
        hits.push({
          transit: s.key, natal: p.key, aspect: asp, orb: Math.round(orb * 100) / 100, exactToday, exactAt,
          applying: Math.abs(fLater) < orb, slow: SLOW.has(s.key), tone,
          weight: Math.round(T_WEIGHT[s.key] * N_WEIGHT[p.key] * A_WEIGHT[asp.key] * closeness * 1000) / 1000,
        })
      }
    }
  }
  hits.sort((a, b) => b.weight - a.weight || a.orb - b.orb)

  const moonS = sky[1]
  const sS = signOf(moonS.ls)
  const sE = signOf(moonS.le)
  let ingress: TransitDay['moon']['ingress']
  if (sS.key !== sE.key) {
    const boundary = Math.ceil(norm360(moonS.ls) / 30) * 30
    const at = bisect((ms) => norm180(lonAt(A.Body.Moon, ms) - boundary), start, end)
    ingress = { at: hhmm(at, timeZone), to: sE }
  }
  const phaseAngle = A.MoonPhase(tN)

  return {
    date, timeZone, noonUtc: noon,
    sky: sky.map(({ key, vi, glyph, lon, sign, retrograde, natalHouse }) => ({ key, vi, glyph, lon, sign, retrograde, natalHouse })),
    moon: { sign: moonS.sign, natalHouse: moonS.natalHouse, phase: { name: phaseName(phaseAngle), angle: Math.round(phaseAngle) }, ingress },
    hits,
    retrograde: sky.filter((s) => s.retrograde).map((s) => s.key),
    limits,
  }
}
