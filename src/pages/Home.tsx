import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Mascot } from '../brand/Mascot'
import { IcBan, IcCalendar, IcChat, IcCheck, IcNext } from '../design-system/icons'
import { AutoHeight, Segmented, Sheet } from '../design-system/ui'
import { dayInfo, WEEKDAYS } from '../engines/almanac'
import { KIND_LABEL, useJournal } from '../journal/journal'
import { profileLabel } from '../profiles/profiles'
import { useAssistant, useAssistantScreen } from '../ai/assistant'
import { useSettings } from '../lib/settings'
import { genericDay } from '../insight/engine'
import { localToday, periodLabel, ymdKey } from '../insight/period'
import { useInsight } from '../insight/store'
import { usePrimaryProfile } from '../insight/usePrimary'
import { StatusBadges, WordCard } from '../insight/InsightView'
import { DomainRows, HourStrip, MonthGrid, ToneLegend, WeekStrip } from '../insight/PeriodViews'
import { PERIODS, readPeriod, rememberPeriod, themeBasis } from '../insight/periodPref'
import type { InsightTheme, Period } from '../insight/types'
import { scorePeriod } from '../insight/score'
import { ScoreBreakdown, ScoreRing } from '../insight/ScoreView'

const PERIOD_WORD: Record<Period, string> = { day: 'hôm nay', week: 'tuần này', month: 'tháng này' }

export default function Home() {
  const [s] = useSettings()
  const [params, setParams] = useSearchParams()
  const ai = useAssistant()
  const today = localToday(s.timeZone)
  const info = dayInfo(today.d, today.m, today.y)
  const [journal] = useJournal()
  const { profile, own } = usePrimaryProfile(params.get('mau') ? 'sample-an' : null)
  const period = readPeriod(params)
  const dayInsight = useInsight(profile, 'day', today, s.timeZone)
  const periodInsight = useInsight(profile, period, today, s.timeZone)
  const recent = journal.slice(0, 2)
  const name = profile && !profile.sample ? profileLabel(profile) : null
  const [sheet, setSheet] = useState<null | { kind: 'word' } | { kind: 'score'; period: Period } | { kind: 'theme'; theme: InsightTheme }>(null)
  const todayKey = ymdKey(today)
  const pid = profile?.id
  const prev = profile?.revision
  const dayScore = useMemo(() => (profile ? scorePeriod(profile, 'day', today) : null), [pid, prev, todayKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const periodScore = useMemo(() => (profile ? scorePeriod(profile, period, today) : null), [pid, prev, todayKey, period]) // eslint-disable-line react-hooks/exhaustive-deps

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

  const setPeriod = (p: Period) => {
    rememberPeriod(p)
    const next = new URLSearchParams(params)
    if (p === 'day') next.delete('ky')
    else next.set('ky', p)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const lunarText = `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm lịch`
  const sampleOnly = profile?.sample && own.length === 0

  return (
    <div className="home-v3">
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
            <p>
              {WEEKDAYS[info.solar.weekday]}, {info.solar.day}/{info.solar.month}/{info.solar.year} <span aria-hidden="true">·</span> {lunarText}
            </p>
          </div>

          {sampleOnly && (
            <p className="hv-sample enter enter-2">
              Đang xem lời nhắn minh hoạ của <b>hồ sơ mẫu</b>. <Link to="/la-so/ho-so/moi?next=%2F">Tạo hồ sơ của bạn</Link>
            </p>
          )}

          {profile && dayInsight && dayInsight.status !== 'unavailable' ? (
            <>
              <div className="hv-word enter enter-2">
                <button type="button" className="hv-word-main" onClick={() => setSheet({ kind: 'word' })} aria-haspopup="dialog">
                  <span className="hv-word-kicker">
                    <span className="mascot-enter" key={dayInsight.id}><Mascot size={28} mood="smile" /></span>
                    Lời tiên sinh
                    {dayInsight.status === 'demo' && <span className="badge badge-demo">Mẫu</span>}
                  </span>
                  <span className="hv-word-title">{dayInsight.title}</span>
                  <span className="hv-word-msg">“{dayInsight.message}”</span>
                  <span className="hv-word-more">Đọc sâu & căn cứ <IcNext /></span>
                </button>
                {dayScore && (
                  <button type="button" className="hv-ring press" onClick={() => setSheet({ kind: 'score', period: 'day' })} aria-haspopup="dialog" aria-label={`Độ thuận hôm nay ${dayScore.score}%, ${dayScore.bandLabel}. Xem cách tính`}>
                    <ScoreRing score={dayScore.score} label={dayScore.bandLabel} />
                    <small>Độ thuận</small>
                  </button>
                )}
              </div>

              <div className="hv-dd enter enter-3">
                <button type="button" className="hv-dd-item do press" onClick={() => setSheet({ kind: 'word' })}>
                  <span className="hv-dd-ico" aria-hidden="true"><IcCheck /></span>
                  <span className="hv-dd-text">
                    <b>Nên làm</b>
                    <span>{dayInsight.do[0]}</span>
                    {dayInsight.do.length > 1 && <small>+{dayInsight.do.length - 1} gợi ý</small>}
                  </span>
                </button>
                <button type="button" className="hv-dd-item avoid press" onClick={() => setSheet({ kind: 'word' })}>
                  <span className="hv-dd-ico" aria-hidden="true"><IcBan /></span>
                  <span className="hv-dd-text">
                    <b>Nên tránh</b>
                    <span>{dayInsight.avoid[0]}</span>
                    {dayInsight.avoid.length > 1 && <small>+{dayInsight.avoid.length - 1} điều</small>}
                  </span>
                </button>
              </div>
            </>
          ) : profile && dayInsight ? (
            <WordCard insight={dayInsight} profile={profile} />
          ) : (
            <section className="hv-word hv-word-cold enter enter-2" aria-labelledby="cold-h">
              <span className="hv-word-kicker"><Mascot size={28} mood="wink" /> Lời tiên sinh</span>
              <h2 id="cold-h" className="hv-word-title">Ta chưa biết bạn là ai</h2>
              <p className="hv-word-msg">“{genericDay(today).message}”</p>
              <p className="small muted" style={{ margin: '4px 0 12px' }}>Thêm ngày sinh để có lời nhắn riêng. Dữ liệu lưu trên máy bạn, không cần tài khoản; không rõ giờ sinh vẫn tạo được.</p>
              <div className="btn-row">
                <Link className="btn btn-primary" to="/la-so/ho-so/moi?next=%2F">Tạo hồ sơ của tôi</Link>
                <Link className="btn btn-ghost" to="/?mau=1">Xem thử hồ sơ mẫu</Link>
              </div>
            </section>
          )}

          <section className="hv-period enter enter-3" aria-label="Nhịp theo kỳ">
            <Segmented label="Kỳ" value={period} options={PERIODS} onChange={setPeriod} block />
            <AutoHeight>
              <div className="swap-in" key={period}>
                {period === 'day' && <HourStrip date={today} timeZone={s.timeZone} isToday />}
                {period !== 'day' && !profile && (
                  <p className="hv-empty">Nhịp {PERIOD_WORD[period]} được tính từ nhật chi Bát Tự trong hồ sơ. <Link to="/la-so/ho-so/moi?next=%2F">Tạo hồ sơ</Link> để xem.</p>
                )}
                {period === 'week' && profile && (
                  <>
                    <WeekStrip profile={profile} anchor={today} today={today} />
                    <ToneLegend />
                    {periodInsight && periodInsight.highlights.length === 0 && <p className="hv-empty">Tuần này không có ngày hợp/xung đáng kể với nhật chi của bạn.</p>}
                  </>
                )}
                {period === 'month' && profile && (
                  <>
                    <MonthGrid profile={profile} anchor={today} today={today} />
                    <ToneLegend />
                  </>
                )}
                {period !== 'day' && periodScore && (
                  <button type="button" className="hv-period-score press" onClick={() => setSheet({ kind: 'score', period })} aria-haspopup="dialog">
                    <ScoreRing score={periodScore.score} label={periodScore.bandLabel} size={52} stroke={5} />
                    <span>
                      <b>Độ thuận {PERIOD_WORD[period]}: {periodScore.score}%</b>
                      <small>{periodScore.goodDays} ngày thuận · {periodScore.careDays} ngày cần lưu ý · xem cách tính</small>
                    </span>
                    <IcNext />
                  </button>
                )}
                {period !== 'day' && periodInsight && (
                  <Link className="hv-period-word press" to={`/van-trinh?ky=${period}${profile?.sample ? `&p=${profile.id}` : ''}`}>
                    <span>
                      <small>Lời tiên sinh {PERIOD_WORD[period]} · {periodLabel(period, today)}</small>
                      <b>{periodInsight.title}</b>
                    </span>
                    <IcNext />
                  </Link>
                )}
              </div>
            </AutoHeight>
          </section>
        </div>

        <div className="hv-side">
          {periodInsight && periodInsight.themes.length > 0 && (
            <section className="enter enter-4" aria-labelledby="dom-h">
              <h2 id="dom-h" className="hv-h2">Tổng quan {PERIOD_WORD[period]}</h2>
              <DomainRows insight={periodInsight} onOpen={(t) => setSheet({ kind: 'theme', theme: t })} />
            </section>
          )}

          <section className="enter enter-4" aria-labelledby="cal-h">
            <h2 id="cal-h" className="hv-h2">Lịch hôm nay</h2>
            <Link to="/lich" className="hv-cal press">
              <span className="hv-cal-num" aria-hidden="true"><b>{info.lunar.day}</b><small>th {info.lunar.month}{info.lunar.leap ? 'N' : ''}</small></span>
              <span className="hv-cal-meta">
                <b>Ngày {info.dayCanChi}</b>
                <span>{info.god.good ? 'Hoàng đạo' : 'Hắc đạo'} ({info.god.name}) · trực {info.truc} · tiết {info.solarTerm.name}</span>
                {info.holidays.length > 0 && <span className="hv-holiday">{info.holidays.map((h) => h.name).join(' · ')}</span>}
              </span>
              <IcCalendar className="hv-cal-ico" />
            </Link>
          </section>

          {recent.length > 0 && (
            <section className="enter enter-4" aria-labelledby="recent">
              <h2 id="recent" className="hv-h2">Gần đây trong nhật ký</h2>
              <div className="group">
                {recent.map((e) => (
                  <Link key={e.id} className="row" to={`/so-tay/${e.id}`}>
                    <span className="grow">{e.title}<small>{KIND_LABEL[e.kind]} · {new Date(e.createdAt).toLocaleDateString('vi-VN')}</small></span>
                    <IcNext width={18} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <Link to="/kham-pha" className="hv-explore press">
            <span><b>Khám phá công cụ</b><small>Tử Vi, Bát Tự, Chiêm tinh, Lịch, Chọn ngày…</small></span>
            <IcNext />
          </Link>
        </div>
      </div>

      <p className="small muted hv-foot">
        KimKim Cổ Học trình bày các phương pháp truyền thống để tham khảo và suy ngẫm — không phải lời tiên đoán chắc chắn, không thay thế tư vấn chuyên môn.
      </p>

      {sheet?.kind === 'word' && profile && dayInsight && (
        <Sheet title="Lời tiên sinh hôm nay" onClose={() => setSheet(null)}>
          <WordCard insight={dayInsight} profile={profile} flat />
        </Sheet>
      )}
      {sheet?.kind === 'score' && (sheet.period === 'day' ? dayScore : periodScore) && (
        <Sheet title={`Độ thuận ${PERIOD_WORD[sheet.period]}`} onClose={() => setSheet(null)}>
          <ScoreBreakdown s={(sheet.period === 'day' ? dayScore : periodScore)!} />
        </Sheet>
      )}
      {sheet?.kind === 'theme' && periodInsight && profile && (
        <Sheet title={sheet.theme.label} onClose={() => setSheet(null)}>
          <div className="theme-sheet">
            <p className="theme-sheet-lead">{sheet.theme.summary}</p>
            <h3>Vì sao tiên sinh nói vậy</h3>
            <ul className="basis">
              {themeBasis(periodInsight, sheet.theme).map((b) => <li key={b.id}>{b.fact}</li>)}
            </ul>
            <p className="small muted">Mỗi lĩnh vực đọc từ cùng nhóm thập thần của {PERIOD_WORD[period]} — là gợi ý để suy ngẫm, không phải dự đoán chắc chắn.</p>
            <StatusBadges insight={periodInsight} profile={profile} />
            <div className="btn-row" style={{ marginTop: 14 }}>
              <Link className="btn btn-secondary btn-sm" to={`/van-trinh?ky=${period}${profile.sample ? `&p=${profile.id}` : ''}`}>Xem vận trình {PERIOD_WORD[period]} <IcNext /></Link>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}
