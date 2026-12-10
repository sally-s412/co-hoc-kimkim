/**
 * "Độ thuận" — điểm 0–100 cho một ngày (và trung bình cho tuần/tháng), tính MINH BẠCH từ các căn cứ đã có trong app.
 * Không phải xác suất hay "phần trăm may mắn": là tổng điểm có trọng số của các quy tắc lịch cổ + quan hệ chi với hồ sơ.
 * Mỗi yếu tố được liệt kê kèm số điểm cộng/trừ để người dùng tự kiểm.
 *
 *   Nền 60
 *   + Chi ngày với nhật chi Bát Tự (cá nhân):  lục hợp +14 · tam hợp +10 · trùng chi +3 · hại −8 · hình −12 · xung −18
 *   + Chi ngày với chi năm sinh âm lịch (tuổi):  tam/lục hợp +6 · xung −8 · thiên khắc địa xung −12
 *   + Thần ngày (lịch chung):                     Hoàng đạo +8 · Hắc đạo −8
 *   + Trực (lịch chung):                          Thành/Khai/Định/Mãn +5 · Phá/Nguy/Bế −6 · còn lại 0
 *   + Tam nương −6 · Nguyệt kỵ −6 (lịch chung)
 *   → làm tròn, giới hạn 5–95 (không có ngày "tuyệt đối").
 * Không dùng thập thần để chấm điểm: muốn biết thập thần nào "tốt" cho từng người cần xác định dụng thần — app chưa làm.
 */
import { BRANCHES, STEMS, branchesClash, branchesCombine, branchesTriple, ganzhiName, stemsClash, yearBranch, yearStem } from '../engines/canchi'
import { dayInfo } from '../engines/almanac'
import { baziFor, resolveProfile, type Profile } from '../profiles/profiles'
import { branchRelation } from './engine'
import { BRANCH_REL_LABEL } from './content'
import { daysIn, periodRange } from './period'
import type { Period, YMD } from './types'

export const SCORE_VERSION = 'kk-thuan-1.0'
export const SCORE_BASE = 60

export interface ScoreFactor {
  id: string
  label: string
  points: number
  scope: 'personal' | 'general'
  note: string
}
export interface DayScore {
  date: YMD
  score: number
  factors: ScoreFactor[]
}
export type ScoreBand = 'rat-thuan' | 'thuan' | 'binh' | 'cham' | 'luu-y'
export interface PeriodScore {
  period: Period
  score: number
  band: ScoreBand
  bandLabel: string
  days: DayScore[]
  /** với kỳ ngày: các yếu tố của chính ngày đó; tuần/tháng: rỗng */
  factors: ScoreFactor[]
  goodDays: number
  careDays: number
  version: string
}

const REL_POINTS: Record<string, number> = { 'luc-hop': 14, 'tam-hop': 10, dong: 3, hai: -8, hinh: -12, xung: -18, none: 0 }
const TRUC_GOOD = ['Thành', 'Khai', 'Định', 'Mãn']
const TRUC_BAD = ['Phá', 'Nguy', 'Bế']

export function bandOf(score: number): { band: ScoreBand; label: string } {
  if (score >= 75) return { band: 'rat-thuan', label: 'Rất thuận' }
  if (score >= 62) return { band: 'thuan', label: 'Thuận' }
  if (score >= 48) return { band: 'binh', label: 'Bình hoà' }
  if (score >= 35) return { band: 'cham', label: 'Nên chậm' }
  return { band: 'luu-y', label: 'Cần lưu ý' }
}

const clamp = (n: number) => Math.max(5, Math.min(95, Math.round(n)))

export function scoreDay(date: YMD, natalDayBranch: number, birthYearLunar?: number): DayScore {
  const info = dayInfo(date.d, date.m, date.y)
  const f: ScoreFactor[] = []
  const rel = branchRelation(info.dayBranch, natalDayBranch)
  if (REL_POINTS[rel]) {
    f.push({ id: `nhatchi.${rel}`, label: `${BRANCH_REL_LABEL[rel]} với nhật chi`, points: REL_POINTS[rel], scope: 'personal', note: `Chi ngày ${BRANCHES[info.dayBranch]} và nhật chi ${BRANCHES[natalDayBranch]} trong Bát Tự của bạn.` })
  }
  if (birthYearLunar) {
    const yb = yearBranch(birthYearLunar)
    const ys = yearStem(birthYearLunar)
    const age = `tuổi ${ganzhiName(ys, yb)}`
    if (branchesClash(info.dayBranch, yb)) {
      const both = stemsClash(info.dayStem, ys)
      f.push({ id: both ? 'tuoi.khac-xung' : 'tuoi.xung', label: both ? 'Thiên khắc địa xung với tuổi' : 'Ngày xung tuổi', points: both ? -12 : -8, scope: 'personal', note: `Chi ngày ${BRANCHES[info.dayBranch]} xung chi năm ${BRANCHES[yb]} (${age})${both ? `; can ${STEMS[info.dayStem]} khắc can ${STEMS[ys]}` : ''}.` })
    } else if (branchesTriple(info.dayBranch, yb) || branchesCombine(info.dayBranch, yb)) {
      f.push({ id: 'tuoi.hop', label: branchesTriple(info.dayBranch, yb) ? 'Tam hợp với tuổi' : 'Lục hợp với tuổi', points: 6, scope: 'personal', note: `Chi ngày ${BRANCHES[info.dayBranch]} hợp chi năm ${BRANCHES[yb]} (${age}).` })
    }
  }
  f.push({ id: info.god.good ? 'than.hoang-dao' : 'than.hac-dao', label: `${info.god.good ? 'Hoàng đạo' : 'Hắc đạo'} (${info.god.name})`, points: info.god.good ? 8 : -8, scope: 'general', note: 'Thần trực ngày theo bảng 12 thần — chung cho mọi người.' })
  const tp = TRUC_GOOD.includes(info.truc) ? 5 : TRUC_BAD.includes(info.truc) ? -6 : 0
  if (tp) f.push({ id: `truc.${info.truc}`, label: `Trực ${info.truc}`, points: tp, scope: 'general', note: 'Trực trong 12 trực — chung cho mọi người.' })
  if (info.tamNuong) f.push({ id: 'tam-nuong', label: 'Ngày Tam nương', points: -6, scope: 'general', note: `Mùng ${info.lunar.day} âm lịch — dân gian kiêng khởi việc lớn.` })
  if (info.nguyetKy) f.push({ id: 'nguyet-ky', label: 'Ngày Nguyệt kỵ', points: -6, scope: 'general', note: `Mùng ${info.lunar.day} âm lịch — dân gian kiêng đi xa, buôn bán.` })
  return { date, score: clamp(SCORE_BASE + f.reduce((s, x) => s + x.points, 0)), factors: f }
}

/** Độ thuận theo kỳ cho một hồ sơ. null nếu hồ sơ chưa tính được Bát Tự. */
export function scorePeriod(profile: Profile, period: Period, anchor: YMD): PeriodScore | null {
  const bazi = baziFor(profile)
  if (!bazi) return null
  const rp = resolveProfile(profile)
  const birthYear = rp.ok ? rp.lunar.y : undefined
  const days = daysIn(periodRange(period, anchor)).map((d) => scoreDay(d, bazi.day.branch, birthYear))
  const score = clamp(days.reduce((s, d) => s + d.score, 0) / days.length)
  const { band, label } = bandOf(score)
  return {
    period,
    score,
    band,
    bandLabel: label,
    days,
    factors: period === 'day' ? days[0].factors : [],
    goodDays: days.filter((d) => d.score >= 62).length,
    careDays: days.filter((d) => d.score < 48).length,
    version: SCORE_VERSION,
  }
}
