/**
 * Bộ tạo Lời tiên sinh & Vận trình — xác định (deterministic), có phiên bản, có căn cứ.
 *
 * Hệ dùng: Bát Tự (Tử Bình) — "lưu nhật/lưu nguyệt": so can ngày/can tháng với NHẬT CHỦ của hồ sơ để ra THẬP THẦN,
 * và so địa chi ngày/tháng với NHẬT CHI gốc (lục hợp, tam hợp, xung, hình, hại).
 * Kèm lịch cổ (Hoàng/Hắc đạo, giờ Hoàng đạo) như tiêu chí CHUNG, ghi rõ không cá nhân hoá.
 *
 * Giới hạn có chủ đích (ghi trong `limitations`): chưa xét thân vượng/nhược, dụng thần, đại vận, lưu niên Tử Vi.
 * Không có AI trong đường tạo thông điệp này.
 */
import { BAZI_METHOD, computeBazi } from '../engines/bazi'
import { ALMANAC_METHOD, dayInfo } from '../engines/almanac'
import { jdFromDate } from '../engines/astro'
import {
  BRANCHES, STEMS, branchesClash, branchesCombine, branchesHarm, branchesPunish, branchesTriple, dayBranch, dayStem, tenGod,
} from '../engines/canchi'
import { baziFor, resolveProfile, type Profile } from '../profiles/profiles'
import {
  BRANCH_MOD, BRANCH_REL_LABEL, DAY_BY_GOD, GENERIC_DAY, GROUP_LABEL, GROUP_OF, KNOWLEDGE_VERSION, MONTH_BY_GROUP, THEME_BY_GROUP, THEME_LABEL,
  WEEK_BY_GROUP, type BranchRel, type GodGroup,
} from './content'
import { addDays, daysIn, periodRange, shortDay, ymdKey } from './period'
import type { BasisFact, Highlight, Insight, InsightTheme, Period, YMD } from './types'

export const ENGINE_VERSION = `${BAZI_METHOD.id}@${BAZI_METHOD.version}+${ALMANAC_METHOD.id}@${ALMANAC_METHOD.version}`
export const RULESET_VERSION = 'kk-insight-rules-1.0'
export const PROMPT_VERSION = 'none'
export const LOCAL_USER = 'local-device'

export const INSIGHT_METHOD = {
  id: 'kimkim-insight',
  version: '1.0',
  label: 'Lời tiên sinh · Bát Tự lưu nhật/lưu nguyệt (thập thần + quan hệ địa chi) và lịch cổ',
  source:
    'Thập thần theo Tử Bình (so can với nhật chủ). Quan hệ địa chi: lục hợp, tam hợp, lục xung, lục hại, tương hình. Lời nhắn do KimKim biên soạn theo từng quy tắc; không dùng AI.',
}

/** FNV-1a 32-bit, đủ cho khoá cache cục bộ (không phải băm bảo mật). */
export function fnv1a(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

/** Băm các trường đầu vào có ảnh hưởng tới tính toán (không gồm tên gọi). */
export function profileInputHash(p: Profile): string {
  const canon = JSON.stringify([
    p.calendar, p.y, p.m, p.d, p.lunarLeap, p.timeMode, p.hour ?? null, p.minute ?? null, p.approxBranch ?? null,
    p.placeId, p.customTimeZone ?? null, p.customLongitude ?? null, p.sex ?? null, !!p.trueSolarTime,
  ])
  return fnv1a(canon) + fnv1a('kk:' + canon)
}

export function insightKey(p: Profile, period: Period, start: YMD, timeZone: string): string {
  return [LOCAL_USER, p.id, period, ymdKey(start), timeZone, profileInputHash(p), ENGINE_VERSION, RULESET_VERSION, KNOWLEDGE_VERSION, PROMPT_VERSION].join('|')
}

export function branchRelation(a: number, natal: number): BranchRel {
  if (branchesClash(a, natal)) return 'xung'
  if (branchesPunish(a, natal)) return 'hinh'
  if (branchesHarm(a, natal)) return 'hai'
  if (branchesCombine(a, natal)) return 'luc-hop'
  if (branchesTriple(a, natal)) return 'tam-hop'
  if (a === natal) return 'dong'
  return 'none'
}

const pick = <T,>(arr: T[], seed: string) => arr[parseInt(fnv1a(seed).slice(0, 6), 16) % arr.length]
const uniq = (a: string[]) => Array.from(new Set(a))

function themesFor(group: GodGroup, basisIds: string[]): InsightTheme[] {
  return (['work', 'relation', 'money', 'rhythm'] as const).map((key) => ({ key, label: THEME_LABEL[key], summary: THEME_BY_GROUP[group][key], basisIds }))
}

interface DayFact {
  date: YMD
  stem: number
  branch: number
  god: string
  group: GodGroup
  rel: BranchRel
}

function dayFact(date: YMD, dm: number, natalBranch: number): DayFact {
  const jd = jdFromDate(date.d, date.m, date.y)
  const stem = dayStem(jd)
  const branch = dayBranch(jd)
  const god = tenGod(dm, stem)
  return { date, stem, branch, god, group: GROUP_OF[god], rel: branchRelation(branch, natalBranch) }
}

/** Trụ tháng (lưu nguyệt) của một ngày: tính bằng engine Bát Tự tại 12:00 giờ địa phương. */
function monthPillarOn(date: YMD, timeZone: string) {
  const b = computeBazi({ year: date.y, month: date.m, day: date.d, hour: 12, minute: 0, timeZone })
  return { stem: b.month.stem, branch: b.month.branch, label: b.month.label }
}

export interface BuildArgs {
  profile: Profile
  period: Period
  anchor: YMD
  timeZone: string
  now?: Date
}

export function buildInsight({ profile, period, anchor, timeZone, now = new Date() }: BuildArgs): Insight {
  const range = periodRange(period, anchor)
  const inputHash = profileInputHash(profile)
  const key = insightKey(profile, period, range.start, timeZone)
  const base = {
    id: fnv1a(key) + fnv1a('id:' + key),
    userId: LOCAL_USER,
    profileId: profile.id,
    profileRevision: profile.revision,
    period,
    localStart: ymdKey(range.start),
    localEndExclusive: ymdKey(range.endExclusive),
    timeZone,
    inputHash,
    engineVersion: ENGINE_VERSION,
    rulesetVersion: RULESET_VERSION,
    knowledgeVersion: KNOWLEDGE_VERSION,
    promptVersion: PROMPT_VERSION,
    generatedAt: now.toISOString(),
  }

  const resolved = resolveProfile(profile)
  const bazi = resolved.ok ? baziFor(profile) : null
  if (!bazi) {
    return {
      ...base,
      status: 'unavailable',
      title: 'Chưa tính được',
      message: 'Hồ sơ này chưa đủ dữ liệu hợp lệ để tính. Bạn kiểm tra lại ngày sinh trong hồ sơ nhé.',
      do: [], avoid: [], reflect: '', themes: [], highlights: [], basis: [],
      limitations: [resolved.error ?? 'Không tính được Bát Tự từ hồ sơ này.'],
    }
  }

  const dm = bazi.dayMaster.stem
  const natalBranch = bazi.day.branch
  const seed = `${inputHash}|${period}|${ymdKey(range.start)}`

  const limitations: string[] = [
    'Lớp cơ bản: chỉ xét thập thần của can ngày/tháng so với nhật chủ và quan hệ địa chi với nhật chi. Chưa xét thân vượng/nhược, dụng thần, đại vận; chưa có lưu niên Tử Vi.',
  ]
  if (profile.timeMode === 'unknown') limitations.push('Chưa rõ giờ sinh: không dùng trụ giờ. Nhật chủ vẫn xác định được từ ngày sinh.')
  if (profile.timeMode === 'approx') limitations.push('Giờ sinh là khung ước lượng: phần này không phụ thuộc trụ giờ nên không đổi.')
  for (const w of bazi.warnings) if (/trụ ngày|giao tiết|Tý/.test(w)) limitations.push(w)
  if (profile.sample) limitations.push('Đây là hồ sơ mẫu — kết quả minh hoạ cách đọc, không phải của bạn.')

  const status: Insight['status'] = profile.sample ? 'demo' : limitations.length > 1 ? 'limited' : 'ready'

  const natalBasis: BasisFact = {
    id: 'bazi.natal.daymaster',
    system: 'bazi',
    fact: `Nhật chủ ${STEMS[dm]} (${bazi.dayMaster.element}${bazi.dayMaster.yang ? ', dương' : ', âm'}), nhật chi ${BRANCHES[natalBranch]} — trụ ngày sinh ${bazi.day.label}.`,
  }

  if (period === 'day') {
    const f = dayFact(range.start, dm, natalBranch)
    const block = DAY_BY_GOD[f.god]
    const mod = BRANCH_MOD[f.rel]
    const info = dayInfo(f.date.d, f.date.m, f.date.y)
    const basis: BasisFact[] = [
      natalBasis,
      { id: 'bazi.day.pillar', system: 'bazi', fact: `Ngày ${shortDay(f.date)} là ngày ${STEMS[f.stem]} ${BRANCHES[f.branch]}.` },
      { id: 'bazi.day.tengod', system: 'bazi', fact: `Can ngày ${STEMS[f.stem]} so với nhật chủ ${STEMS[dm]} là ${f.god} (${GROUP_LABEL[f.group]}).`, ruleId: `day.tengod.${f.god}` },
      { id: 'bazi.day.branch', system: 'bazi', fact: `Chi ngày ${BRANCHES[f.branch]} với nhật chi ${BRANCHES[natalBranch]}: ${BRANCH_REL_LABEL[f.rel]}. ${mod.note}`, ruleId: `branch.${f.rel}` },
      { id: 'almanac.day.god', system: 'almanac', fact: `Lịch cổ (chung cho mọi người): ngày ${info.god.good ? 'Hoàng' : 'Hắc'} đạo (${info.god.name}), trực ${info.truc}.` },
    ]
    return {
      ...base,
      status,
      title: block.title,
      message: pick(block.messages, seed + 'm'),
      do: uniq([...block.do.slice(0, 2), ...(mod.do ? [mod.do] : [])]).slice(0, 3),
      avoid: uniq([...(mod.avoid ? [mod.avoid] : []), ...block.avoid]).slice(0, 3),
      reflect: pick(block.reflect, seed + 'r'),
      themes: themesFor(f.group, ['bazi.day.tengod']),
      highlights: [],
      timing: {
        label: 'Giờ Hoàng đạo: ' + info.goodHours.map((h) => `${h.branch} ${h.range}`).join(' · '),
        note: 'Quy tắc lịch chung theo chi ngày — không riêng cho hồ sơ.',
        basisIds: ['almanac.day.goodhours'],
      },
      basis: [...basis, { id: 'almanac.day.goodhours', system: 'almanac', fact: `Giờ Hoàng đạo ngày ${info.dayCanChi}: ${info.goodHours.map((h) => h.branch).join(', ')}.` }],
      limitations,
    }
  }

  if (period === 'week') {
    const facts = daysIn(range).map((d) => dayFact(d, dm, natalBranch))
    const order: GodGroup[] = []
    const count = new Map<GodGroup, number>()
    for (const f of facts) {
      if (!count.has(f.group)) order.push(f.group)
      count.set(f.group, (count.get(f.group) ?? 0) + 1)
    }
    const dominant = [...order].sort((a, b) => count.get(b)! - count.get(a)!)[0]
    const w = WEEK_BY_GROUP[dominant]
    const highlights: Highlight[] = facts
      .filter((f) => BRANCH_MOD[f.rel].tone !== 'neutral')
      .map((f) => ({
        date: f.date,
        label: `${shortDay(f.date)} · ${STEMS[f.stem]} ${BRANCHES[f.branch]}`,
        note: `${BRANCH_REL_LABEL[f.rel]} với nhật chi — ${BRANCH_MOD[f.rel].note}`,
        tone: BRANCH_MOD[f.rel].tone,
        basisIds: [`bazi.week.day.${ymdKey(f.date)}`],
      }))
    const basis: BasisFact[] = [
      natalBasis,
      {
        id: 'bazi.week.dominant',
        system: 'bazi',
        fact: `Trong 7 ngày, nhóm ${GROUP_LABEL[dominant]} xuất hiện ${count.get(dominant)} ngày — nhiều nhất.`,
        ruleId: `week.dominant.${dominant}`,
      },
      ...facts.map((f) => ({
        id: `bazi.week.day.${ymdKey(f.date)}`,
        system: 'bazi' as const,
        fact: `${shortDay(f.date)}: ${STEMS[f.stem]} ${BRANCHES[f.branch]} — ${f.god}; ${BRANCH_REL_LABEL[f.rel]}.`,
        ruleId: `day.tengod.${f.god}`,
      })),
    ]
    return {
      ...base,
      status,
      title: w.title,
      message: w.message,
      do: w.priorities,
      avoid: w.avoid,
      reflect: w.review,
      themes: themesFor(dominant, ['bazi.week.dominant']),
      highlights,
      basis,
      limitations,
    }
  }

  // month
  const days = daysIn(range)
  const segments: { from: YMD; stem: number; branch: number; label: string; days: number }[] = []
  for (const d of days) {
    const mp = monthPillarOn(d, timeZone)
    const last = segments[segments.length - 1]
    if (last && last.stem === mp.stem && last.branch === mp.branch) last.days++
    else segments.push({ from: d, ...mp, days: 1 })
  }
  const main = [...segments].sort((a, b) => b.days - a.days)[0]
  const mainGod = tenGod(dm, main.stem)
  const group = GROUP_OF[mainGod]
  const mb = MONTH_BY_GROUP[group]
  const mainRel = branchRelation(main.branch, natalBranch)
  const dayFacts = days.map((d) => dayFact(d, dm, natalBranch))
  const goodDays = dayFacts.filter((f) => f.rel === 'luc-hop' || f.rel === 'tam-hop').length
  const careDays = dayFacts.filter((f) => f.rel === 'xung' || f.rel === 'hinh' || f.rel === 'hai').length
  const highlights: Highlight[] = segments.map((s, i) => {
    const g = tenGod(dm, s.stem)
    return {
      date: s.from,
      label: i === 0 ? `Từ ${s.from.d}/${s.from.m}: tháng ${s.label}` : `Giao tiết ${s.from.d}/${s.from.m}: sang tháng ${s.label}`,
      note: `${g} — ${GROUP_LABEL[GROUP_OF[g]]}. ${s.days} ngày trong tháng dương này.`,
      tone: 'neutral',
      basisIds: [`bazi.month.segment.${i}`],
    }
  })
  const basis: BasisFact[] = [
    natalBasis,
    ...segments.map((s, i) => ({
      id: `bazi.month.segment.${i}`,
      system: 'bazi' as const,
      fact: `Từ ${s.from.d}/${s.from.m} (${s.days} ngày): trụ tháng ${s.label}; can ${STEMS[s.stem]} so với nhật chủ là ${tenGod(dm, s.stem)}. Tháng Bát Tự đổi theo tiết khí, không theo ngày 1 dương lịch.`,
      ruleId: `month.tengod.${tenGod(dm, s.stem)}`,
    })),
    { id: 'bazi.month.branch', system: 'bazi', fact: `Chi tháng chính ${BRANCHES[main.branch]} với nhật chi ${BRANCHES[natalBranch]}: ${BRANCH_REL_LABEL[mainRel]}.`, ruleId: `branch.${mainRel}` },
    { id: 'bazi.month.days', system: 'bazi', fact: `Trong tháng có ${goodDays} ngày hợp và ${careDays} ngày xung/hình/hại với nhật chi.` },
  ]
  return {
    ...base,
    status,
    title: mb.title,
    message: BRANCH_MOD[mainRel].tone === 'neutral' ? mb.trend : `${mb.trend} ${BRANCH_MOD[mainRel].note}`,
    do: [mb.opportunity, ...(BRANCH_MOD[mainRel].do ? [BRANCH_MOD[mainRel].do!] : [])],
    avoid: [mb.caution, ...(BRANCH_MOD[mainRel].avoid ? [BRANCH_MOD[mainRel].avoid!] : [])],
    reflect: mb.goal,
    themes: themesFor(group, ['bazi.month.segment.' + segments.indexOf(main)]),
    highlights,
    basis: [...basis, { id: 'bazi.month.deep', system: 'bazi', fact: mb.deep }],
    limitations: [...limitations, `Kỳ tháng theo dương lịch (${ymdKey(range.start)} → trước ${ymdKey(range.endExclusive)}); tháng Bát Tự tính theo tiết khí nên một tháng dương có thể gồm hai tháng Bát Tự.`],
  }
}

/** Lời tiên sinh chung khi chưa có hồ sơ — chỉ dựa vào lịch, ghi rõ không cá nhân. */
export function genericDay(anchor: YMD) {
  const info = dayInfo(anchor.d, anchor.m, anchor.y)
  return { info, message: info.god.good ? GENERIC_DAY.good : GENERIC_DAY.bad }
}

export const nextDayOf = (a: YMD) => addDays(a, 1)
