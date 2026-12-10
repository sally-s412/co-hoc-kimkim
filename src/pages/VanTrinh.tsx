import { Suspense, lazy, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Mascot } from '../brand/Mascot'
import { IcBack, IcNext } from '../design-system/icons'
import { Segmented } from '../design-system/ui'
import { useSettings } from '../lib/settings'
import { SAMPLE_PROFILES, profileLabel } from '../profiles/profiles'
import { branchRelation } from '../insight/engine'
import { BRANCH_MOD } from '../insight/content'
import { addDays, compareYmd, daysIn, localToday, parseYmd, periodLabel, periodRange, sameDay, shiftPeriod, weekday, ymdKey } from '../insight/period'
import { useInsight } from '../insight/store'
import { usePrimaryProfile } from '../insight/usePrimary'
import { ThemesList, WordCard } from '../insight/InsightView'
import { baziFor } from '../profiles/profiles'
import { jdFromDate } from '../engines/astro'
import { dayBranch } from '../engines/canchi'
import type { Period } from '../insight/types'
import { useAssistantScreen } from '../ai/assistant'

const TransitCard = lazy(() => import('./TransitPanel').then((m) => ({ default: m.TransitCard })))

const PERIODS: { id: Period; label: string }[] = [
  { id: 'day', label: 'Ngày' },
  { id: 'week', label: 'Tuần' },
  { id: 'month', label: 'Tháng' },
]

export default function VanTrinhPage() {
  const [s] = useSettings()
  const [params, setParams] = useSearchParams()
  const today = localToday(s.timeZone)
  const period = (['day', 'week', 'month'].includes(params.get('ky') ?? '') ? params.get('ky') : 'day') as Period
  const anchor = parseYmd(params.get('ngay') ?? '') ?? today
  const { profile, own } = usePrimaryProfile(params.get('p'))
  const insight = useInsight(profile, period, anchor, s.timeZone)

  useEffect(() => {
    document.title = 'Vận trình · KimKim Cổ Học'
  }, [])
  useAssistantScreen(
    { screen: 'van-trinh', title: 'Vận trình', facts: { period, start: insight?.localStart ?? '' }, suggestions: ['Thập thần là gì và vì sao dùng để đọc ngày?', 'Lục xung, lục hợp nghĩa là gì?'] },
    [period, insight?.id],
  )

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)))
    setParams(next, { replace: true })
  }
  const go = (n: number) => set({ ngay: ymdKey(shiftPeriod(period, anchor, n)) })
  const isCurrent = sameDay(periodRange(period, anchor).start, periodRange(period, today).start)

  if (!profile) {
    return (
      <div>
        <header className="today-head"><Mascot size={52} mood="think" label="Kim Kim tiên sinh" /><div><h1>Vận trình</h1><div className="sub">Ngày · tuần · tháng theo hồ sơ của bạn</div></div></header>
        <section className="word">
          <div className="word-hero"><h2>Ta cần ngày sinh của bạn</h2></div>
          <div className="word-body">
          <p>Vận trình được tính từ nhật chủ Bát Tự trong hồ sơ. Không có hồ sơ, ta không viết lời luận giả.</p>
          <div className="btn-row">
            <Link className="btn btn-primary" to="/la-so/ho-so/moi?next=%2Fvan-trinh">Tạo hồ sơ</Link>
            <Link className="btn btn-ghost" to="/van-trinh?p=sample-an">Xem thử hồ sơ mẫu</Link>
          </div>
          </div>
        </section>
      </div>
    )
  }

  const bazi = period === 'week' ? baziFor(profile) : null
  const week = period === 'week' ? daysIn(periodRange('week', anchor)) : []

  return (
    <div>
      <header className="today-head">
        <Mascot size={52} mood="think" label="Kim Kim tiên sinh" />
        <div>
          <h1>Vận trình</h1>
          <div className="sub">Mỗi kỳ có nội dung riêng — tuần bắt đầu Thứ Hai, tháng theo dương lịch.</div>
        </div>
      </header>

      <div className="period-bar">
        <Segmented label="Kỳ" value={period} options={PERIODS} onChange={(v) => set({ ky: v })} />
        <label className="sr-only" htmlFor="vt-profile">Hồ sơ</label>
        <select id="vt-profile" value={profile.id} onChange={(e) => set({ p: e.target.value })} style={{ minHeight: 44, borderRadius: 12, padding: '0 10px', border: '1px solid var(--hairline-strong)' }}>
          {own.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
          {SAMPLE_PROFILES.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
        </select>
      </div>
      <div className="period-bar">
        <div className="period-nav">
          <button className="icon-btn" onClick={() => go(-1)} aria-label="Kỳ trước"><IcBack /></button>
          <span className="label" aria-live="polite">{periodLabel(period, anchor)}</span>
          <button className="icon-btn" onClick={() => go(1)} aria-label="Kỳ sau"><IcNext /></button>
        </div>
        {!isCurrent && <button className="btn btn-ghost btn-sm" onClick={() => set({ ngay: null })}>Về {period === 'day' ? 'hôm nay' : period === 'week' ? 'tuần này' : 'tháng này'}</button>}
      </div>

      {period === 'week' && bazi && (
        <nav className="week-strip" aria-label="Các ngày trong tuần">
          {week.map((d) => {
            const rel = branchRelation(dayBranch(jdFromDate(d.d, d.m, d.y)), bazi.day.branch)
            const tone = BRANCH_MOD[rel].tone
            return (
              <Link key={ymdKey(d)} to={`/van-trinh?ky=day&ngay=${ymdKey(d)}&p=${profile.id}`} className={`${tone} ${sameDay(d, today) ? 'today' : ''}`} aria-label={`Xem ngày ${d.d}/${d.m}${tone === 'good' ? ', ngày hợp' : tone === 'care' ? ', ngày cần lưu ý' : ''}`}>
                <span>{['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][weekday(d)]}</span>
                <b>{d.d}</b>
                <i aria-hidden="true" />
              </Link>
            )
          })}
        </nav>
      )}
      {period === 'week' && bazi && (
        <p className="legend"><span><i style={{ background: 'var(--good)' }} />hợp với nhật chi</span><span><i style={{ background: 'var(--care)' }} />xung/hình/hại — nên lưu ý</span></p>
      )}

      {insight && (
        <div className="home2">
          <div className="stack">
            <WordCard insight={insight} profile={profile} />
          </div>
          <div className="stack col-side">
            {insight.highlights.length > 0 && (
              <section aria-labelledby="hl-h">
                <h2 id="hl-h" className="section-title">{period === 'month' ? 'Các giai đoạn trong tháng' : 'Ngày nổi bật'}</h2>
                <ul className="hl-list">
                  {insight.highlights.map((h) => (
                    <li key={h.label} className={`hl hl-${h.tone}`}>
                      <span className="hl-dot" aria-hidden="true" />
                      <div><b>{h.label}</b><span>{h.note}</span></div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {period === 'week' && insight.highlights.length === 0 && <p className="small muted">Tuần này không có ngày hợp/xung đáng kể với nhật chi của bạn.</p>}
            {period === 'day' && <Suspense fallback={null}><TransitCard profile={profile} date={anchor} timeZone={s.timeZone} /></Suspense>}
            <ThemesList insight={insight} />
            {period === 'day' && compareYmd(anchor, addDays(today, 0)) !== 0 && <p className="small muted">Bạn đang xem một ngày khác hôm nay.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
