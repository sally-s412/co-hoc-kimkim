/**
 * Các khối hiển thị theo kỳ dùng chung cho Hôm nay và Vận trình — một nguồn dữ liệu duy nhất
 * (lịch cổ + nhật chi Bát Tự của hồ sơ), không tự tạo số liệu.
 */
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRANCHES } from '../engines/canchi'
import { dayInfo, hourRange } from '../engines/almanac'
import type { Profile } from '../profiles/profiles'
import { scorePeriod } from './score'
import { sameDay, weekday, ymdKey } from './period'
import type { Insight, InsightTheme, YMD } from './types'
import { IcBriefcase, IcHeart, IcNext, IcPulse, IcWallet } from '../design-system/icons'

const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

/** Giờ hiện tại theo múi giờ hồ sơ (0–23). */
function localHour(timeZone: string, now = new Date()) {
  const h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone }).format(now))
  return Number.isFinite(h) ? h : now.getHours()
}
const branchOfHour = (h: number) => Math.floor(((h + 1) % 24) / 2)

/** Dải 12 giờ âm lịch trong ngày: giờ Hoàng đạo (lịch cổ, chung cho mọi người) và giờ hiện tại. */
export function HourStrip({ date, timeZone, isToday }: { date: YMD; timeZone: string; isToday: boolean }) {
  const info = dayInfo(date.d, date.m, date.y)
  const good = new Set(info.goodHours.map((g) => g.branch))
  const [now, setNow] = useState(() => localHour(timeZone))
  useEffect(() => {
    if (!isToday) return
    const t = window.setInterval(() => setNow(localHour(timeZone)), 60_000)
    return () => window.clearInterval(t)
  }, [isToday, timeZone])
  const cur = isToday ? branchOfHour(now) : -1
  const [sel, setSel] = useState<number>(cur >= 0 ? cur : branchOfHour(9))
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = track.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (el && track.current) track.current.scrollLeft = el.offsetLeft - track.current.clientWidth / 2 + el.offsetWidth / 2
  }, [])
  const selGood = good.has(BRANCHES[sel])
  return (
    <div className="hstrip">
      <div className="hstrip-track" ref={track} role="group" aria-label="Các giờ trong ngày">
        {BRANCHES.map((b, i) => {
          const g = good.has(b)
          return (
            <button key={b} type="button" className={`hour ${g ? 'good' : ''} ${i === cur ? 'now' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)} aria-label={`Giờ ${b}, ${hourRange(i)}${g ? ', Hoàng đạo' : ''}${i === cur ? ', bây giờ' : ''}`}>
              <small>{hourRange(i).slice(0, 5)}</small>
              <b>{b}</b>
              <i aria-hidden="true" />
            </button>
          )
        })}
      </div>
      <p className="hstrip-note" aria-live="polite">
        <b>Giờ {BRANCHES[sel]}</b> · {hourRange(sel)} · {selGood ? 'giờ Hoàng đạo' : 'giờ thường'}
        {sel === cur && ' · bây giờ'}
        <span>Giờ Hoàng đạo theo lịch cổ, chung cho mọi người — dùng để chọn lúc khởi việc nhẹ nhàng.</span>
      </p>
    </div>
  )
}

/** Tông ngày theo Độ thuận (cùng thang với vòng %): từ 62% thuận, dưới 48% cần lưu ý. */
const toneOf = (score: number) => (score >= 62 ? 'good' : score < 48 ? 'care' : 'neutral')
const TONE_WORD = { good: 'ngày thuận', care: 'ngày cần lưu ý', neutral: 'ngày bình hoà' }

export function WeekStrip({ profile, anchor, today }: { profile: Profile; anchor: YMD; today: YMD }) {
  const sc = scorePeriod(profile, 'week', anchor)
  if (!sc) return null
  return (
    <nav className="week-strip" aria-label="Các ngày trong tuần">
      {sc.days.map(({ date: d, score }) => {
        const tone = toneOf(score)
        return (
          <Link key={ymdKey(d)} to={`/van-trinh?ky=day&ngay=${ymdKey(d)}&p=${profile.id}`} className={`${tone} ${sameDay(d, today) ? 'today' : ''}`} aria-label={`Ngày ${d.d}/${d.m}, độ thuận ${score}%, ${TONE_WORD[tone]}`}>
            <span>{WD[weekday(d)]}</span>
            <b>{d.d}</b>
            <i aria-hidden="true" />
          </Link>
        )
      })}
    </nav>
  )
}

export function MonthGrid({ profile, anchor, today }: { profile: Profile; anchor: YMD; today: YMD }) {
  const sc = scorePeriod(profile, 'month', anchor)
  if (!sc) return null
  const start = sc.days[0].date
  const lead = (weekday(start) + 6) % 7 // tuần bắt đầu Thứ Hai
  return (
    <div className="month-grid" role="grid" aria-label={`Tháng ${start.m}/${start.y}`}>
      <div className="mg-head" role="row">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => <span key={w} role="columnheader">{w}</span>)}</div>
      <div className="mg-body" role="row">
        {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} className="mg-empty" aria-hidden="true" />)}
        {sc.days.map(({ date: d, score }) => {
          const tone = toneOf(score)
          const lunar = dayInfo(d.d, d.m, d.y).lunar
          return (
            <Link role="gridcell" key={ymdKey(d)} to={`/van-trinh?ky=day&ngay=${ymdKey(d)}&p=${profile.id}`} className={`mg-day ${tone} ${sameDay(d, today) ? 'today' : ''}`} aria-label={`Ngày ${d.d}/${d.m}, âm ${lunar.day}/${lunar.month}, độ thuận ${score}%, ${TONE_WORD[tone]}`}>
              <b>{d.d}</b>
              <small>{lunar.day === 1 ? `${lunar.day}/${lunar.month}` : lunar.day}</small>
              <i aria-hidden="true" />
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function ToneLegend() {
  return (
    <p className="legend">
      <span><i style={{ background: 'var(--good)' }} />thuận (từ 62%)</span>
      <span><i style={{ background: 'var(--care)' }} />cần lưu ý (dưới 48%)</span>
    </p>
  )
}

const THEME_ICON = { work: IcBriefcase, relation: IcHeart, money: IcWallet, rhythm: IcPulse } as const

/** Các hàng tổng quan theo lĩnh vực — chạm để mở phần giải thích. */
export function DomainRows({ insight, onOpen }: { insight: Insight; onOpen: (t: InsightTheme) => void }) {
  if (!insight.themes.length) return null
  return (
    <div className="domains">
      {insight.themes.map((t) => {
        const Icon = THEME_ICON[t.key]
        return (
          <button key={t.key} type="button" className="domain press" onClick={() => onOpen(t)}>
            <span className="domain-ico"><Icon /></span>
            <span className="domain-main">
              <b>{t.label}</b>
              <span>{t.summary}</span>
            </span>
            <IcNext className="domain-arrow" />
          </button>
        )
      })}
    </div>
  )
}
