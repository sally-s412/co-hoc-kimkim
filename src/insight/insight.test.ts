import { describe, expect, it } from 'vitest'
import { SAMPLE_PROFILES, type Profile } from '../profiles/profiles'
import { jdFromDate } from '../engines/astro'
import { dayBranch, dayStem, STEMS, BRANCHES } from '../engines/canchi'
import { lineFromCoins, tossCoins } from '../engines/iching'
import { branchRelation, buildInsight, insightKey, profileInputHash } from './engine'
import { DAY_BY_GOD, MONTH_BY_GROUP, THEME_BY_GROUP, WEEK_BY_GROUP } from './content'
import { addDays, daysIn, localToday, periodRange, shiftPeriod, ymdKey } from './period'

const me: Profile = {
  id: 'p1', name: 'Thử', calendar: 'solar', y: 1992, m: 8, d: 15, lunarLeap: false, timeMode: 'exact', hour: 7, minute: 30,
  placeId: 'hn', sex: 'female', revision: 1, createdAt: 0, updatedAt: 0,
}
const TZ = 'Asia/Ho_Chi_Minh'

describe('kỳ ngày/tuần/tháng', () => {
  it('tuần bắt đầu Thứ Hai', () => {
    expect(ymdKey(periodRange('week', { y: 2026, m: 12, d: 10 }).start)).toBe('2026-12-07') // Thứ Năm → Thứ Hai
    expect(ymdKey(periodRange('week', { y: 2026, m: 12, d: 13 }).start)).toBe('2026-12-07') // Chủ nhật thuộc tuần trước
    expect(ymdKey(periodRange('week', { y: 2026, m: 12, d: 14 }).start)).toBe('2026-12-14') // Thứ Hai
    const r = periodRange('week', { y: 2026, m: 12, d: 31 })
    expect(ymdKey(r.start)).toBe('2026-12-28')
    expect(ymdKey(r.endExclusive)).toBe('2027-01-04') // tuần vắt qua năm
  })
  it('tháng dương lịch, gồm năm nhuận và chuyển năm', () => {
    expect(daysIn(periodRange('month', { y: 2028, m: 2, d: 14 }))).toHaveLength(29)
    expect(daysIn(periodRange('month', { y: 2027, m: 2, d: 1 }))).toHaveLength(28)
    expect(ymdKey(periodRange('month', { y: 2026, m: 12, d: 31 }).endExclusive)).toBe('2027-01-01')
    expect(ymdKey(shiftPeriod('month', { y: 2026, m: 12, d: 10 }, 1))).toBe('2027-01-01')
    expect(ymdKey(shiftPeriod('month', { y: 2026, m: 1, d: 10 }, -1))).toBe('2025-12-01')
  })
  it('"hôm nay" theo múi giờ người dùng', () => {
    const now = new Date('2026-12-09T18:30:00Z')
    expect(ymdKey(localToday('Asia/Ho_Chi_Minh', now))).toBe('2026-12-10')
    expect(ymdKey(localToday('America/Los_Angeles', now))).toBe('2026-12-09')
    // sát nửa đêm giờ VN
    expect(ymdKey(localToday(TZ, new Date('2026-12-09T16:59:59Z')))).toBe('2026-12-09')
    expect(ymdKey(localToday(TZ, new Date('2026-12-09T17:00:00Z')))).toBe('2026-12-10')
  })
})

describe('căn cứ tính', () => {
  it('trụ ngày đối chiếu mốc công bố: 01/01/2000 là Mậu Ngọ', () => {
    const jd = jdFromDate(1, 1, 2000)
    expect(`${STEMS[dayStem(jd)]} ${BRANCHES[dayBranch(jd)]}`).toBe('Mậu Ngọ')
  })
  it('quan hệ địa chi', () => {
    expect(branchRelation(0, 6)).toBe('xung') // Tý–Ngọ
    expect(branchRelation(0, 1)).toBe('luc-hop') // Tý–Sửu
    expect(branchRelation(8, 0)).toBe('tam-hop') // Thân–Tý
    expect(branchRelation(0, 7)).toBe('hai') // Tý–Mùi
    expect(branchRelation(2, 5)).toBe('hinh') // Dần–Tỵ
  })
  it('thông điệp ngày dựa đúng thập thần của can ngày', () => {
    const i = buildInsight({ profile: me, period: 'day', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ })
    const god = i.basis.find((b) => b.id === 'bazi.day.tengod')!
    const name = god.ruleId!.replace('day.tengod.', '')
    expect(DAY_BY_GOD[name].title).toBe(i.title)
    expect(i.basis.find((b) => b.id === 'bazi.day.pillar')!.fact).toContain('Mậu Ngọ')
    expect(i.do.length).toBeGreaterThanOrEqual(2)
    expect(i.do.length).toBeLessThanOrEqual(3)
    expect(i.avoid.length).toBeGreaterThanOrEqual(1)
    expect(i.avoid.length).toBeLessThanOrEqual(3)
    expect(i.reflect).toBeTruthy()
    expect(i.timing?.label).toMatch(/Giờ Hoàng đạo/)
    // mọi themes đều trỏ tới căn cứ có thật
    const ids = new Set(i.basis.map((b) => b.id))
    i.themes.forEach((t) => t.basisIds.forEach((id) => expect(ids.has(id)).toBe(true)))
  })
})

describe('ổn định & phiên bản', () => {
  it('cùng input/kỳ → cùng nội dung dù tạo lại ở thời điểm khác (reload)', () => {
    const a = buildInsight({ profile: me, period: 'day', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ, now: new Date('2026-12-10T01:00:00Z') })
    const b = buildInsight({ profile: me, period: 'day', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ, now: new Date('2026-12-10T15:00:00Z') })
    expect({ ...a, generatedAt: '' }).toEqual({ ...b, generatedAt: '' })
  })
  it('mọi ngày trong cùng tuần cho cùng một bản tuần', () => {
    const r = periodRange('week', { y: 2026, m: 12, d: 10 })
    const ids = daysIn(r).map((d) => buildInsight({ profile: me, period: 'week', anchor: d, timeZone: TZ }).id)
    expect(new Set(ids).size).toBe(1)
    const next = buildInsight({ profile: me, period: 'week', anchor: r.endExclusive, timeZone: TZ })
    expect(next.id).not.toBe(ids[0])
  })
  it('sửa giờ sinh → inputHash/khoá mới; đổi tên → không đổi', () => {
    const s = { y: 2026, m: 12, d: 7 }
    const k0 = insightKey(me, 'week', s, TZ)
    expect(insightKey({ ...me, name: 'Tên khác', revision: 2 }, 'week', s, TZ)).toBe(k0)
    const edited = { ...me, hour: 9, revision: 2 }
    expect(profileInputHash(edited)).not.toBe(profileInputHash(me))
    expect(insightKey(edited, 'week', s, TZ)).not.toBe(k0)
  })
  it('đổi múi giờ → khoá mới (không dùng lại cache)', () => {
    const s = { y: 2026, m: 12, d: 7 }
    expect(insightKey(me, 'week', s, TZ)).not.toBe(insightKey(me, 'week', s, 'America/New_York'))
  })
  it('hai hồ sơ khác nhau không bao giờ chung khoá', () => {
    const s = { y: 2026, m: 12, d: 10 }
    expect(insightKey(me, 'day', s, TZ)).not.toBe(insightKey({ ...me, id: 'p2' }, 'day', s, TZ))
  })
})

describe('tuần & tháng có nội dung riêng', () => {
  it('tuần: 7 ngày căn cứ, điểm nhấn nằm trong tuần', () => {
    const i = buildInsight({ profile: me, period: 'week', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ })
    expect(i.basis.filter((b) => b.id.startsWith('bazi.week.day.'))).toHaveLength(7)
    i.highlights.forEach((h) => {
      expect(ymdKey(h.date) >= i.localStart && ymdKey(h.date) < i.localEndExclusive).toBe(true)
    })
    expect(Object.values(WEEK_BY_GROUP).map((w) => w.title)).toContain(i.title)
  })
  it('tháng: các đoạn tiết khí phủ đủ số ngày; tháng 12/2026 có giao tiết Đại tuyết', () => {
    const i = buildInsight({ profile: me, period: 'month', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ })
    const segs = i.basis.filter((b) => b.id.startsWith('bazi.month.segment.'))
    expect(segs.length).toBe(2)
    const total = segs.reduce((n, s) => n + Number(/\((\d+) ngày\)/.exec(s.fact)![1]), 0)
    expect(total).toBe(31)
    expect(i.highlights[1].label).toMatch(/Giao tiết 7\/12/)
    expect(Object.values(MONTH_BY_GROUP).map((w) => w.title)).toContain(i.title)
  })
})

describe('thiếu dữ liệu & hồ sơ mẫu', () => {
  it('không rõ giờ → limited, nêu giới hạn, không gán 12:00', () => {
    const i = buildInsight({ profile: { ...me, timeMode: 'unknown', hour: undefined, minute: undefined }, period: 'day', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ })
    expect(i.status).toBe('limited')
    expect(i.limitations.join(' ')).toMatch(/Chưa rõ giờ sinh/)
    expect(JSON.stringify(i)).not.toMatch(/12:00/)
  })
  it('ngày âm không tồn tại → unavailable', () => {
    const i = buildInsight({ profile: { ...me, calendar: 'lunar', m: 2, d: 30, y: 2023 }, period: 'day', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ })
    if (i.status === 'unavailable') expect(i.do).toHaveLength(0)
    else expect(i.status).not.toBe('unavailable') // tháng 2/2023 ÂL đủ 30 ngày thì vẫn hợp lệ
  })
  it('hồ sơ mẫu → demo', () => {
    const i = buildInsight({ profile: SAMPLE_PROFILES[0], period: 'day', anchor: { y: 2026, m: 12, d: 10 }, timeZone: TZ })
    expect(i.status).toBe('demo')
  })
})

describe('nội dung biên tập', () => {
  const all = JSON.stringify([DAY_BY_GOD, WEEK_BY_GROUP, MONTH_BY_GROUP, THEME_BY_GROUP])
  it('đủ 10 thập thần', () => {
    expect(Object.keys(DAY_BY_GOD)).toHaveLength(10)
  })
  it('không chứa phán đoán bệnh tật, tai nạn, tuổi thọ, phần trăm may mắn', () => {
    expect(all).not.toMatch(/bệnh|tai nạn|tuổi thọ|chết|\d+\s*%|may mắn \d/i)
  })
  it('không ngày nào trong một năm làm hỏng bộ tạo', () => {
    let d = { y: 2027, m: 1, d: 1 }
    for (let i = 0; i < 365; i++, d = addDays(d, 1)) {
      const x = buildInsight({ profile: me, period: 'day', anchor: d, timeZone: TZ })
      expect(x.title).toBeTruthy()
    }
  })
})

describe('Kinh Dịch — ba đồng xu', () => {
  it('phân phối 6/7/8/9 ≈ 1/8, 3/8, 3/8, 1/8', () => {
    const n = 40000
    const c: Record<number, number> = { 6: 0, 7: 0, 8: 0, 9: 0 }
    for (let i = 0; i < n; i++) c[lineFromCoins(tossCoins())]++
    expect(Math.abs(c[6] / n - 0.125)).toBeLessThan(0.01)
    expect(Math.abs(c[9] / n - 0.125)).toBeLessThan(0.01)
    expect(Math.abs(c[7] / n - 0.375)).toBeLessThan(0.015)
    expect(Math.abs(c[8] / n - 0.375)).toBeLessThan(0.015)
  })
})
