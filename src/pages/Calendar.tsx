import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Disclosure, MethodBox, Notice, PageHead, Segmented, Stage } from '../design-system/ui'
import { useAssistantScreen } from '../ai/assistant'
import { IcBack, IcNext } from '../design-system/icons'
import { ALMANAC_METHOD, TRUC_NOTE, WEEKDAYS, dayInfo, type DayInfo } from '../engines/almanac'
import { LUNAR_METHOD, daysInSolarMonth, leapMonthOfYear, lunarMonthLength, lunarToSolar, solarToLunar, todayInZone } from '../engines/lunar'
import { LichTabs } from './Hubs'
import { ganzhiName, yearBranch, yearStem } from '../engines/canchi'

const KIND_LABEL = { official: 'Nghỉ lễ chính thức', traditional: 'Lễ truyền thống', commemorative: 'Ngày kỷ niệm' }

export function DayDetail({ info }: { info: DayInfo }) {
  return (
    <div className="stack">
      <div className="day-big">
        <div>
          <div className="eyebrow">{WEEKDAYS[info.solar.weekday]}</div>
          <div className="day-solar">{info.solar.day}</div>
          <div className="muted">tháng {info.solar.month}/{info.solar.year}</div>
        </div>
        <div className="day-lunar">
          <div className="eyebrow">Âm lịch</div>
          <div className="day-lunar-num">{info.lunar.day}</div>
          <div className="muted">tháng {info.lunar.month}{info.lunar.leap ? ' nhuận' : ''} · năm {info.yearCanChi}</div>
        </div>
      </div>
      {info.holidays.map((h) => (
        <div key={h.name} className={`holiday holiday-${h.kind}`}>
          <b>{h.name}</b> <span className="small">· {KIND_LABEL[h.kind]}</span>
          {h.note && <div className="small">{h.note}</div>}
        </div>
      ))}
      <dl className="kv">
        <dt>Ngày</dt><dd>{info.dayCanChi}</dd>
        <dt>Tháng</dt><dd>{info.monthCanChi}</dd>
        <dt>Tiết khí</dt><dd>{info.solarTerm.name}{info.solarTerm.startsToday ? ' (bắt đầu hôm nay)' : ''}</dd>
        <dt>Thần ngày</dt><dd>{info.god.good ? 'Hoàng đạo' : 'Hắc đạo'} · {info.god.name}</dd>
        <dt>Trực</dt><dd>{info.truc} <span className="small muted" style={{ fontWeight: 400 }}>— {TRUC_NOTE[info.truc]}</span></dd>
        {(info.tamNuong || info.nguyetKy) && (<><dt>Lưu ý dân gian</dt><dd>{[info.tamNuong && 'Tam nương', info.nguyetKy && 'Nguyệt kỵ'].filter(Boolean).join(', ')}</dd></>)}
      </dl>
      <div>
        <b>Giờ Hoàng đạo</b>
        <div className="hours">
          {info.goodHours.map((h) => <span key={h.branch} className="hour"><b>{h.branch}</b><small>{h.range}</small></span>)}
        </div>
      </div>
      <Link className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} to="/lich/chon-ngay">Chọn ngày cho một việc cụ thể</Link>
    </div>
  )
}

export function CalendarPage() {
  const t = todayInZone()
  const [cursor, setCursor] = useState({ m: t.month, y: t.year })
  const [sel, setSel] = useState({ d: t.day, m: t.month, y: t.year })
  const [view, setView] = useState<'month' | 'day'>('month')

  const cells = useMemo(() => {
    const first = new Date(Date.UTC(cursor.y, cursor.m - 1, 1)).getUTCDay()
    const lead = (first + 6) % 7 // tuần bắt đầu Thứ hai
    const n = daysInSolarMonth(cursor.m, cursor.y)
    const out: (DayInfo | null)[] = Array(lead).fill(null)
    for (let d = 1; d <= n; d++) out.push(dayInfo(d, cursor.m, cursor.y))
    while (out.length % 7) out.push(null)
    return out
  }, [cursor])
  const selInfo = dayInfo(sel.d, sel.m, sel.y)
  const moveMonth = (delta: number) => {
    let m = cursor.m + delta, y = cursor.y
    if (m < 1) { m = 12; y-- }
    if (m > 12) { m = 1; y++ }
    if (y < 1900 || y > 2100) return
    setCursor({ m, y })
  }
  const moveDay = (delta: number) => {
    const dt = new Date(Date.UTC(sel.y, sel.m - 1, sel.d + delta))
    const n = { d: dt.getUTCDate(), m: dt.getUTCMonth() + 1, y: dt.getUTCFullYear() }
    setSel(n)
    setCursor({ m: n.m, y: n.y })
  }
  const goToday = () => { setSel({ d: t.day, m: t.month, y: t.year }); setCursor({ m: t.month, y: t.year }) }
  const firstLunar = cells.find((c) => c)!.lunar
  const lastLunar = [...cells].reverse().find((c) => c)!.lunar

  const selIso = `${sel.y}-${String(sel.m).padStart(2, '0')}-${String(sel.d).padStart(2, '0')}`
  useAssistantScreen(
    { screen: 'calendar', title: `Lịch âm · ${sel.d}/${sel.m}/${sel.y}`, prefetch: [{ name: 'get_calendar_day', input: { date: selIso } }], suggestions: ['Ngày đang chọn có gì đáng chú ý theo lịch âm?', 'Trực của ngày này nghĩa là gì?', 'Giờ hoàng đạo của ngày này dùng thế nào?'] },
    [selIso],
  )

  return (
    <>
      <Stage scene="gate" title="Lịch âm" eyebrow="Lịch" compact>
        <LichTabs />
      </Stage>
      <div className="cal-toolbar">
        <Segmented label="Kiểu xem" value={view} onChange={setView} options={[{ id: 'month', label: 'Tháng' }, { id: 'day', label: 'Ngày' }]} />
        <button className="btn btn-secondary btn-sm" onClick={goToday}>Hôm nay</button>
      </div>
      {view === 'month' ? (
        <div className="cal-layout">
          <section className="panel cal-panel" aria-labelledby="cal-title">
            <div className="cal-nav">
              <button className="icon-btn" onClick={() => moveMonth(-1)} aria-label="Tháng trước"><IcBack /></button>
              <div style={{ textAlign: 'center' }}>
                <h2 id="cal-title" style={{ margin: 0, fontSize: '1.25rem' }}>Tháng {cursor.m}/{cursor.y}</h2>
                <div className="small muted">Âm lịch: tháng {firstLunar.month}{firstLunar.leap ? 'N' : ''}{firstLunar.month !== lastLunar.month || firstLunar.leap !== lastLunar.leap ? ` – ${lastLunar.month}${lastLunar.leap ? 'N' : ''}` : ''} · {ganzhiName(yearStem(lastLunar.year), yearBranch(lastLunar.year))}</div>
              </div>
              <button className="icon-btn" onClick={() => moveMonth(1)} aria-label="Tháng sau"><IcNext /></button>
            </div>
            <div className="cal-grid" role="grid" aria-label={`Lịch tháng ${cursor.m} năm ${cursor.y}`}>
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => <div key={w} className="cal-wd" role="columnheader">{w}</div>)}
              {cells.map((c, i) => c ? (
                <button
                  key={i}
                  role="gridcell"
                  className={`cal-cell ${c.solar.day === t.day && c.solar.month === t.month && c.solar.year === t.year ? 'today' : ''} ${c.solar.day === sel.d && c.solar.month === sel.m && c.solar.year === sel.y ? 'selected' : ''} ${c.solar.weekday === 0 ? 'sun' : ''}`}
                  aria-selected={c.solar.day === sel.d && c.solar.month === sel.m && c.solar.year === sel.y}
                  aria-label={`${c.solar.day}/${c.solar.month}, âm ${c.lunar.day}/${c.lunar.month}${c.lunar.leap ? ' nhuận' : ''}${c.holidays.length ? ', ' + c.holidays.map((h) => h.name).join(', ') : ''}`}
                  onClick={() => setSel({ d: c.solar.day, m: c.solar.month, y: c.solar.year })}
                >
                  <span className="cs">{c.solar.day}</span>
                  <span className={`cl ${c.lunar.day === 1 ? 'first' : ''}`}>{c.lunar.day === 1 ? `${c.lunar.day}/${c.lunar.month}${c.lunar.leap ? 'N' : ''}` : c.lunar.day}</span>
                  {c.holidays.length > 0 && <span className={`dot dot-${c.holidays[0].kind}`} aria-hidden="true" />}
                  {c.god.good && <span className="hd" aria-hidden="true" />}
                </button>
              ) : <div key={i} className="cal-empty" />)}
            </div>
            <p className="small muted cal-legend"><span className="dot dot-official" /> nghỉ lễ <span className="dot dot-traditional" /> lễ truyền thống <span className="hd-legend" /> ngày Hoàng đạo</p>
          </section>
          <section className="panel" aria-label="Chi tiết ngày đã chọn"><DayDetail info={selInfo} /></section>
        </div>
      ) : (
        <section className="panel">
          <div className="cal-nav">
            <button className="icon-btn" onClick={() => moveDay(-1)} aria-label="Ngày trước"><IcBack /></button>
            <b>{selInfo.solar.day}/{selInfo.solar.month}/{selInfo.solar.year}</b>
            <button className="icon-btn" onClick={() => moveDay(1)} aria-label="Ngày sau"><IcNext /></button>
          </div>
          <DayDetail info={selInfo} />
        </section>
      )}
      <Disclosure title="Nguồn & phương pháp">
        <MethodBox method={LUNAR_METHOD} extra={[ALMANAC_METHOD.label + ' — ' + ALMANAC_METHOD.source, '12 thần Hoàng/Hắc đạo tính theo tháng âm lịch; Trực tính theo tháng tiết khí (ngày giao tiết tính sang tháng mới).', 'Ngày lễ âm lịch không áp dụng cho tháng nhuận.', 'Múi giờ mặc định: Asia/Ho_Chi_Minh.']} />
      </Disclosure>
    </>
  )
}

export function ConvertPage() {
  const t = todayInZone()
  const [dir, setDir] = useState<'s2l' | 'l2s'>('s2l')
  const [sd, setSd] = useState({ d: t.day, m: t.month, y: t.year })
  const [ld, setLd] = useState(() => { const l = solarToLunar(t.day, t.month, t.year); return { d: l.day, m: l.month, y: l.year, leap: l.leap } })

  const s2l = useMemo(() => {
    if (!(sd.y >= 1900 && sd.y <= 2100 && sd.m >= 1 && sd.m <= 12 && sd.d >= 1 && sd.d <= daysInSolarMonth(sd.m, sd.y))) return null
    return dayInfo(sd.d, sd.m, sd.y)
  }, [sd])
  const leapM = ld.y >= 1900 && ld.y <= 2100 ? leapMonthOfYear(ld.y) : 0
  const l2s = useMemo(() => {
    if (!(ld.y >= 1900 && ld.y <= 2100)) return { err: 'Năm từ 1900 đến 2100.' }
    const s = lunarToSolar(ld.d, ld.m, ld.y, ld.leap)
    if (!s) {
      if (ld.leap) return { err: `Năm ${ld.y} ${leapM ? `chỉ nhuận tháng ${leapM}` : 'không có tháng nhuận'}.` }
      return { err: `Tháng ${ld.m} âm năm ${ld.y} chỉ có ${lunarMonthLength(ld.m, ld.y, false)} ngày.` }
    }
    return { info: dayInfo(s.day, s.month, s.year) }
  }, [ld, leapM])

  const num = (v: number, on: (n: number) => void, label: string, max: number) => (
    <div className="field">
      <label>{label}<input className="input" type="number" inputMode="numeric" min={1} max={max} value={Number.isNaN(v) ? '' : v} onChange={(e) => on(parseInt(e.target.value, 10))} /></label>
    </div>
  )

  return (
    <>
      <PageHead title="Đổi ngày âm – dương" eyebrow="Lịch"><LichTabs /></PageHead>
      <div className="panel stack">
        <Segmented label="Chiều chuyển đổi" value={dir} onChange={setDir} options={[{ id: 's2l', label: 'Dương → Âm' }, { id: 'l2s', label: 'Âm → Dương' }]} />
        {dir === 's2l' ? (
          <>
            <div className="row-3">
              {num(sd.d, (n) => setSd({ ...sd, d: n }), 'Ngày', 31)}
              {num(sd.m, (n) => setSd({ ...sd, m: n }), 'Tháng', 12)}
              {num(sd.y, (n) => setSd({ ...sd, y: n }), 'Năm', 2100)}
            </div>
            {s2l ? (
              <div className="convert-out" aria-live="polite">
                <div className="eyebrow">Âm lịch</div>
                <div className="convert-big">{s2l.lunar.day}/{s2l.lunar.month}{s2l.lunar.leap ? ' (nhuận)' : ''}/{s2l.lunar.year}</div>
                <div className="muted">Ngày {s2l.dayCanChi}, tháng {s2l.monthCanChi}, năm {s2l.yearCanChi}</div>
              </div>
            ) : <Notice tone="son">Ngày dương lịch không hợp lệ (hỗ trợ 1900–2100).</Notice>}
          </>
        ) : (
          <>
            <div className="row-3">
              {num(ld.d, (n) => setLd({ ...ld, d: n }), 'Ngày', 30)}
              {num(ld.m, (n) => setLd({ ...ld, m: n }), 'Tháng', 12)}
              {num(ld.y, (n) => setLd({ ...ld, y: n }), 'Năm', 2100)}
            </div>
            <label className="check">
              <input type="checkbox" checked={ld.leap} onChange={(e) => setLd({ ...ld, leap: e.target.checked })} />
              <span>Tháng nhuận <span className="small muted" style={{ display: 'block' }}>{leapM ? `Năm ${ld.y} có tháng ${leapM} nhuận.` : `Năm ${ld.y} không có tháng nhuận.`}</span></span>
            </label>
            {'info' in l2s && l2s.info ? (
              <div className="convert-out" aria-live="polite">
                <div className="eyebrow">Dương lịch</div>
                <div className="convert-big">{WEEKDAYS[l2s.info.solar.weekday]}, {l2s.info.solar.day}/{l2s.info.solar.month}/{l2s.info.solar.year}</div>
                <div className="muted">Ngày {l2s.info.dayCanChi}</div>
              </div>
            ) : <Notice tone="son">{l2s.err}</Notice>}
          </>
        )}
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>Tính theo thuật toán thiên văn cho âm lịch Việt Nam (UTC+7; UTC+8 với các năm trước 1968). Không dùng AI để đổi ngày.</p>
    </>
  )
}
