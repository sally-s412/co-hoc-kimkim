/**
 * Chọn ngày cho một việc THEO LÁ SỐ.
 *
 * Mỗi ngày được xét theo:
 *  - Lịch chung: Hoàng/Hắc đạo, Trực hợp với việc, Tam nương, Nguyệt kỵ (evaluateDate);
 *  - Tuổi (chi năm sinh âm lịch): xung / hợp (evaluateDate);
 *  - Lá số Bát Tự: chi ngày so với NHẬT CHI (chi của trụ ngày sinh) — hợp thì thuận, xung/hình/hại thì nên tránh;
 *  - Độ thuận (score.ts) để xếp hạng các ngày cùng mức.
 * Không có "tỷ lệ may mắn": mỗi ngày kèm danh sách căn cứ cụ thể.
 */
import { dayInfo, evaluateDate, type Criterion, type DateCandidate, type Purpose } from '../engines/almanac'
import { BRANCHES } from '../engines/canchi'
import { baziFor, resolveProfile, type Profile } from '../profiles/profiles'
import { branchRelation } from './engine'
import { BRANCH_REL_LABEL, type BranchRel } from './content'
import { addDays } from './period'
import { scoreDay } from './score'
import type { YMD } from './types'

export interface PickedDay extends DateCandidate {
  date: YMD
  /** Độ thuận (5–95) nếu có lá số, null nếu chỉ có năm sinh hoặc không có hồ sơ. */
  score: number | null
  natalRel: BranchRel | null
}

const GOOD_REL: BranchRel[] = ['luc-hop', 'tam-hop']
const BAD_REL: BranchRel[] = ['xung', 'hinh', 'hai']

const tierOf = (goodCount: number, badCount: number): DateCandidate['tier'] =>
  badCount === 0 && goodCount >= 2 ? 'nhieu-thuan' : badCount >= 2 || (badCount >= 1 && goodCount === 0) ? 'nen-tranh' : 'can-nhac'

export interface PickInput { start: YMD; days: number; purpose: Purpose; profile?: Profile | null; birthYear?: number }

export function pickDays({ start, days, purpose, profile, birthYear }: PickInput): PickedDay[] {
  const bazi = profile ? baziFor(profile) : null
  const rp = profile ? resolveProfile(profile) : null
  const year = birthYear ?? (rp?.ok ? rp.lunar.y : undefined)
  const natal = bazi?.day.branch
  const out: PickedDay[] = []
  for (let i = 0; i < days; i++) {
    const date = addDays(start, i)
    const info = dayInfo(date.d, date.m, date.y)
    const base = evaluateDate(info, purpose, year)
    const criteria: Criterion[] = [...base.criteria]
    let natalRel: BranchRel | null = null
    if (natal !== undefined) {
      natalRel = branchRelation(info.dayBranch, natal)
      const label = BRANCH_REL_LABEL[natalRel]
      if (GOOD_REL.includes(natalRel)) {
        criteria.push({ key: 'nhatchi', label: `${label} với lá số`, effect: 'good', scope: 'personal', explain: `Chi ngày ${BRANCHES[info.dayBranch]} ${label.toLowerCase()} với nhật chi ${BRANCHES[natal]} (chi trụ ngày sinh trong Bát Tự của bạn) — thuận cho người chủ sự.` })
      } else if (BAD_REL.includes(natalRel)) {
        criteria.push({ key: 'nhatchi', label: `${label} với lá số`, effect: 'bad', scope: 'personal', explain: `Chi ngày ${BRANCHES[info.dayBranch]} ${label.toLowerCase()} với nhật chi ${BRANCHES[natal]} (chi trụ ngày sinh trong Bát Tự của bạn) — nên tránh việc lớn.` })
      }
    }
    const goodCount = criteria.filter((x) => x.effect === 'good').length
    const badCount = criteria.filter((x) => x.effect === 'bad').length
    out.push({
      ...base,
      criteria,
      goodCount,
      badCount,
      tier: tierOf(goodCount, badCount),
      conflict: goodCount > 0 && badCount > 0,
      date,
      natalRel,
      score: natal !== undefined ? scoreDay(date, natal, year).score : null,
    })
  }
  return out
}

const TIER_ORDER = { 'nhieu-thuan': 0, 'can-nhac': 1, 'nen-tranh': 2 } as const
/** Ngày nên xem trước: mức tốt hơn, nhiều tiêu chí thuận hơn, ít tiêu chí xấu hơn, Độ thuận cao hơn, rồi ngày sớm hơn. */
export function rankDays(days: PickedDay[]): PickedDay[] {
  return [...days].sort((a, b) =>
    TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
    (b.goodCount - b.badCount) - (a.goodCount - a.badCount) ||
    (b.score ?? 0) - (a.score ?? 0) ||
    a.info.jd - b.info.jd)
}
