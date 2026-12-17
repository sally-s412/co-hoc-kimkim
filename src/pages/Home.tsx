import { useEffect, useMemo, useState, type ReactElement, type SVGProps } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Mascot } from '../brand/Mascot'
import { IcBan, IcBriefcase, IcCalendar, IcCalendarCheck, IcChat, IcCheck, IcCoin, IcHeart, IcNext, IcPulse, IcStar, IcWallet } from '../design-system/icons'
import { Sheet } from '../design-system/ui'
import { dayInfo, WEEKDAYS } from '../engines/almanac'
import { profileLabel } from '../profiles/profiles'
import { useAssistant, useAssistantScreen } from '../ai/assistant'
import { useSettings } from '../lib/settings'
import { localToday, ymdKey } from '../insight/period'
import { useInsight } from '../insight/store'
import { usePrimaryProfile } from '../insight/usePrimary'
import { StatusBadges, WordCard } from '../insight/InsightView'
import { HourStrip } from '../insight/PeriodViews'
import { themeBasis } from '../insight/periodPref'
import type { InsightTheme } from '../insight/types'
import { scorePeriod } from '../insight/score'
import { ScoreBreakdown, ScoreRing } from '../insight/ScoreView'

const DOMAIN: Record<InsightTheme['key'], { label: string; hue: string; icon: (p: SVGProps<SVGSVGElement>) => ReactElement }> = {
  work: { label: 'Công việc', hue: 'blue', icon: IcBriefcase },
  relation: { label: 'Quan hệ', hue: 'rose', icon: IcHeart },
  money: { label: 'Tài chính', hue: 'amber', icon: IcWallet },
  rhythm: { label: 'Sức khoẻ, nhịp sống', hue: 'teal', icon: IcPulse },
}

export default function Home() {
  const [s] = useSettings()
  const [params] = useSearchParams()
  const ai = useAssistant()
  const today = localToday(s.timeZone)
  const info = dayInfo(today.d, today.m, today.y)
  const { profile, own } = usePrimaryProfile(params.get('mau') ? 'sample-an' : null)
  const dayInsight = useInsight(profile, 'day', today, s.timeZone)
  const name = profile && !profile.sample ? profileLabel(profile) : null
  const [sheet, setSheet] = useState<null | { kind: 'word' } | { kind: 'score'; period: 'day' } | { kind: 'theme'; theme: InsightTheme }>(null)
  const todayKey = ymdKey(today)
  const pid = profile?.id
  const prev = profile?.revision
  const dayScore = useMemo(() => (profile ? scorePeriod(profile, 'day', today) : null), [pid, prev, todayKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const weekScore = useMemo(() => (profile ? scorePeriod(profile, 'week', today) : null), [pid, prev, todayKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.title = 'Hôm nay · KimKim Cổ Học'
  }, [])

  useAssistantScreen(
    {
      screen: 'home',
      title: 'Hôm nay',
      facts: { today: ymdKey(today) },
      prefetch: [{ name: 'get_calendar_day', input: { date: ymdKey(today) } }],
      suggestions: ['Hôm nay theo lịch âm có gì đáng chú ý?', 'Giờ hoàng đạo hôm nay là những giờ nào, nghĩa là gì?', 'Tìm ngày xuất hành trong tháng tới'],
    },
    [info.jd],
  )

  const lunarText = `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm lịch`
  const sampleOnly = profile?.sample && own.length === 0

  const week = weekScore?.days ?? []
  const SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

  return (
    <div className="home-v4">
      <header className="hv-greet enter">
        <span className="mascot-enter"><Mascot size={34} mood="smile" label="Kim Kim tiên sinh" /></span>
        <p className="hv-hello">{name ? <>Chào <b>{name}</b></> : 'Chào bạn'}</p>
        <button type="button" className="icon-btn hv-ask" onClick={() => ai.openAssistant()} aria-label="Hỏi KimKim">
          <IcChat />
        </button>
      </header>

      <div className="hv-grid">
        <div className="hv-main">
          <div className="hv-title enter enter-2">
            <h1>Hôm nay</h1>
            <p>{WEEKDAYS[info.solar.weekday]}, {info.solar.day}/{info.solar.month} <span aria-hidden="true">·</span> {lunarText}</p>
          </div>

          {sampleOnly && (
            <p className="hv-sample enter enter-2">
              Đang xem <b>hồ sơ mẫu</b>. <Link to="/la-so/ho-so/moi?next=%2F">Thêm ngày sinh của bạn</Link>
            </p>
          )}

          {profile && dayInsight && dayInsight.status !== 'unavailable' ? (
            <>
              <div className="hero-card hv-word enter enter-2">
                <button type="button" className="hero-main hv-word-main" onClick={() => setSheet({ kind: 'word' })} aria-haspopup="dialog">
                  <span className="hero-kicker">
                    <span className="mascot-enter" key={dayInsight.id}><Mascot size={26} mood="smile" /></span>
                    Lời tiên sinh
                    {dayInsight.status === 'demo' && <span className="badge badge-demo">Mẫu</span>}
                  </span>
                  <span className="hero-title hv-word-title">{dayInsight.title}</span>
                  <span className="hero-line">{dayInsight.message}</span>
                  <span className="hero-more">Xem chi tiết <IcNext /></span>
                </button>
                {dayScore && (
                  <button type="button" className="hero-ring hv-ring press" onClick={() => setSheet({ kind: 'score', period: 'day' })} aria-haspopup="dialog" aria-label={`Độ thuận hôm nay ${dayScore.score}%, ${dayScore.bandLabel}. Xem cách tính`}>
                    <ScoreRing score={dayScore.score} label={dayScore.bandLabel} size={84} stroke={7} />
                    <small>Độ thuận</small>
                  </button>
                )}
              </div>

              <div className="dd2 enter enter-3">
                <button type="button" className="c-teal" onClick={() => setSheet({ kind: 'word' })}>
                  <span className="ico-chip sm" aria-hidden="true"><IcCheck /></span>
                  <span className="t"><small>Nên làm</small><span>{dayInsight.do[0]}</span></span>
                  {dayInsight.do.length > 1 && <span className="n">+{dayInsight.do.length - 1}</span>}
                </button>
                <button type="button" className="c-coral" onClick={() => setSheet({ kind: 'word' })}>
                  <span className="ico-chip sm" aria-hidden="true"><IcBan /></span>
                  <span className="t"><small>Nên tránh</small><span>{dayInsight.avoid[0]}</span></span>
                  {dayInsight.avoid.length > 1 && <span className="n">+{dayInsight.avoid.length - 1}</span>}
                </button>
              </div>
            </>
          ) : profile && dayInsight ? (
            <WordCard insight={dayInsight} profile={profile} />
          ) : (
            <section className="hero-card hero-cold enter enter-2" aria-labelledby="cold-h">
              <div className="hero-main">
                <span className="hero-kicker"><Mascot size={26} mood="wink" /> Lời tiên sinh</span>
                <h2 id="cold-h" className="hero-title">Cho tiên sinh biết ngày sinh của bạn</h2>
                <span className="hero-line">Để có lời nhắn, vòng Độ thuận và ngày tốt theo lá số. Không rõ giờ sinh vẫn được.</span>
                <div className="btn-row" style={{ marginTop: 14 }}>
                  <Link className="btn hero-btn" to="/la-so/ho-so/moi?next=%2F">Thêm ngày sinh</Link>
                  <Link className="btn hero-btn-ghost" to="/?mau=1">Xem thử</Link>
                </div>
              </div>
            </section>
          )}

          <nav className="quick enter enter-3" aria-label="Lối tắt">
            <Link to="/lich/chon-ngay" className="c-amber"><span className="ico-chip"><IcCalendarCheck /></span>Chọn ngày</Link>
            <Link to="/la-so" className="c-violet"><span className="ico-chip"><IcStar /></span>Lá số</Link>
            <Link to="/gieo-que" className="c-coral"><span className="ico-chip"><IcCoin /></span>Gieo quẻ</Link>
            <Link to="/lich" className="c-teal"><span className="ico-chip"><IcCalendar /></span>Lịch âm</Link>
          </nav>

          {week.length > 0 && (
            <section className="enter enter-4" aria-labelledby="wk-h">
              <div className="blk-h"><h2 id="wk-h">Tuần này</h2><Link to={`/van-trinh?ky=week${profile?.sample ? `&p=${profile.id}` : ''}`}>Chi tiết</Link></div>
              <div className="week7">
                {week.map((d) => {
                  const wd = new Date(Date.UTC(d.date.y, d.date.m - 1, d.date.d)).getUTCDay()
                  const tone = d.score >= 62 ? 'good' : d.score < 48 ? 'care' : ''
                  const isToday = ymdKey(d.date) === todayKey
                  return (
                    <Link key={ymdKey(d.date)} to={`/van-trinh?ngay=${ymdKey(d.date)}${profile?.sample ? `&p=${profile.id}` : ''}`} className={`${tone} ${isToday ? 'today' : ''}`} aria-label={`${SHORT[wd]} ${d.date.d}/${d.date.m}: Độ thuận ${d.score}%`}>
                      <span>{SHORT[wd]}</span>
                      <span className="bar" aria-hidden="true"><i style={{ height: `${d.score}%` }} /></span>
                      <span className="num">{d.date.d}</span>
                      <span className="sc">{d.score}</span>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
        </div>

        <div className="hv-side">
          {dayInsight && dayInsight.themes.length > 0 && profile && (
            <section className="enter enter-4" aria-labelledby="dom-h">
              <div className="blk-h"><h2 id="dom-h">Theo lĩnh vực</h2></div>
              <div className="dom-grid">
                {dayInsight.themes.map((t) => {
                  const L = DOMAIN[t.key]
                  return (
                    <button key={t.key} type="button" className={`domain c-${L.hue}`} onClick={() => setSheet({ kind: 'theme', theme: t })}>
                      <span className="ico-chip sm"><L.icon /></span>
                      <b>{L.label}</b>
                      <p>{t.summary}</p>
                    </button>
                  )
                })}
              </div>
            </section>
          )}

          <section className="enter enter-4" aria-labelledby="hr-h">
            <div className="blk-h"><h2 id="hr-h">Giờ tốt hôm nay</h2><Link to="/lich">Lịch âm</Link></div>
            <div className="hv-hours"><HourStrip date={today} timeZone={s.timeZone} isToday /></div>
          </section>
        </div>
      </div>

      <p className="small muted hv-foot">Tham khảo để suy ngẫm, không phải lời tiên đoán chắc chắn.</p>

      {sheet?.kind === 'word' && profile && dayInsight && (
        <Sheet title="Lời tiên sinh hôm nay" onClose={() => setSheet(null)}>
          <WordCard insight={dayInsight} profile={profile} flat />
        </Sheet>
      )}
      {sheet?.kind === 'score' && dayScore && (
        <Sheet title="Độ thuận hôm nay" onClose={() => setSheet(null)}>
          <ScoreBreakdown s={dayScore} />
        </Sheet>
      )}
      {sheet?.kind === 'theme' && dayInsight && profile && (
        <Sheet title={sheet.theme.label} onClose={() => setSheet(null)}>
          <div className="theme-sheet">
            <p className="theme-sheet-lead">{sheet.theme.summary}</p>
            <h3>Vì sao tiên sinh nói vậy</h3>
            <ul className="basis">
              {themeBasis(dayInsight, sheet.theme).map((b) => <li key={b.id}>{b.fact}</li>)}
            </ul>
            <p className="small muted">Mỗi lĩnh vực đọc từ cùng nhóm thập thần của hôm nay — là gợi ý để suy ngẫm, không phải dự đoán chắc chắn.</p>
            <StatusBadges insight={dayInsight} profile={profile} />
            <div className="btn-row" style={{ marginTop: 14 }}>
              <Link className="btn btn-secondary btn-sm" to={`/van-trinh${profile.sample ? `?p=${profile.id}` : ''}`}>Xem vận trình <IcNext /></Link>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}
