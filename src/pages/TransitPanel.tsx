/** Vận hạn chiêm tinh theo ngày — bản đầy đủ (trang Chiêm tinh) và thẻ gọn (Vận trình › Ngày). */
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { IcBack, IcCheck, IcNext, IcSave, IcWarn } from '../design-system/icons'
import { Disclosure, MethodBox, Notice, SourceTag, useToast } from '../design-system/ui'
import { computeWestern, fmtDeg } from '../engines/western'
import { computeTransits, TRANSIT_METHOD, type TransitHit } from '../engines/transit'
import { hitAdvice, hitSentence, pointName, readTransitDay } from '../content/transit'
import { resolveProfile, profileLabel, type Profile } from '../profiles/profiles'
import { addDays, localToday, sameDay, shortDay, ymdKey } from '../insight/period'
import type { YMD } from '../insight/types'
import { addEntry } from '../journal/journal'

const T = '︎'

function useTransitDay(profile: Profile | null, date: YMD, timeZone: string) {
  const r = profile ? resolveProfile(profile) : null
  return useMemo(() => {
    if (!profile || !r?.ok) return null
    const natal = computeWestern({ year: r.solar.y, month: r.solar.m, day: r.solar.d, hour: r.hour, minute: r.minute, timeZone: r.timeZone, latitude: r.latitude, longitude: r.longitude })
    const day = computeTransits(natal, date, timeZone)
    return { natal, day, reading: readTransitDay(day) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, profile?.revision, date.y, date.m, date.d, timeZone])
}

function HitItem({ h }: { h: TransitHit }) {
  const detail = h.exactToday ? `chính xác lúc ${h.exactAt}` : `lệch ${h.orb}° · ${h.applying ? 'đang tiến lại gần' : 'đang tách ra'}`
  return (
    <li className={`hl hl-${h.tone}`}>
      <span className="hl-dot" aria-hidden="true" />
      <div>
        <b>{h.aspect.glyph + T} {hitSentence(h)}</b>
        <span>{hitAdvice(h)}. <i>({h.aspect.vi} · {detail})</i></span>
      </div>
    </li>
  )
}

export function TransitCard({ profile, date, timeZone }: { profile: Profile; date: YMD; timeZone: string }) {
  const t = useTransitDay(profile, date, timeZone)
  if (!t) return null
  const { reading } = t
  return (
    <section className="word" aria-labelledby="tr-card">
      <div className="word-hero word-hero-astro">
        <div className="word-kicker"><span aria-hidden="true" style={{ fontSize: 22 }}>{'☽' + T}</span> Chiêm tinh {sameDay(date, localToday(timeZone)) ? 'hôm nay' : shortDay(date)}</div>
        <h2 id="tr-card">{reading.title}</h2>
        <p className="word-msg">“{reading.message}”</p>
      </div>
      <div className="word-body">
        <p className="small" style={{ marginTop: 0 }}>{reading.moonLine}</p>
        <div className="dodont">
          <div className="dd dd-do"><h3><IcCheck width={18} /> Nên làm</h3><ul>{reading.doList.slice(0, 2).map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div className="dd dd-avoid"><h3><IcWarn width={18} /> Nên tránh</h3><ul>{reading.avoidList.slice(0, 2).map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <div className="src-row"><SourceTag kind="calc">Transit: vị trí hành tinh thật</SourceTag><SourceTag kind="curated">Lời: KimKim biên soạn</SourceTag></div>
        <p className="small muted">Nguồn riêng, tách khỏi Lời tiên sinh (Bát Tự) — hai hệ có thể nói khác nhau.</p>
        <Link className="btn btn-secondary btn-sm" to={`/la-so/chiem-tinh?p=${profile.id}&xem=van-han&ngay=${ymdKey(date)}`}>Xem đầy đủ vận hạn chiêm tinh</Link>
      </div>
    </section>
  )
}

export function TransitFull({ profile, date, timeZone, onDate }: { profile: Profile; date: YMD; timeZone: string; onDate: (d: YMD | null) => void }) {
  const t = useTransitDay(profile, date, timeZone)
  const toast = useToast()
  const today = localToday(timeZone)
  if (!t) return <Notice tone="son">Không tính được vận hạn cho hồ sơ này.</Notice>
  const { day, reading } = t
  return (
    <div className="layers">
      <div className="period-bar">
        <div className="period-nav">
          <button className="icon-btn" onClick={() => onDate(addDays(date, -1))} aria-label="Ngày trước"><IcBack /></button>
          <span className="label" aria-live="polite">{shortDay(date)}/{date.y}</span>
          <button className="icon-btn" onClick={() => onDate(addDays(date, 1))} aria-label="Ngày sau"><IcNext /></button>
        </div>
        {!sameDay(date, today) && <button className="btn btn-ghost btn-sm" onClick={() => onDate(null)}>Về hôm nay</button>}
      </div>
      {day.limits.map((l) => <Notice key={l}>{l}</Notice>)}

      <section className="word" aria-labelledby="tr-full">
        <div className="word-hero word-hero-astro">
          <div className="word-kicker"><span aria-hidden="true" style={{ fontSize: 22 }}>{'☽' + T}</span> Vận hạn chiêm tinh · {profileLabel(profile)}</div>
          <h2 id="tr-full">{reading.title}</h2>
          <p className="word-msg">“{reading.message}”</p>
        </div>
        <div className="word-body">
          <p className="small" style={{ marginTop: 0 }}>{reading.moonLine}</p>
          <div className="dodont">
            <div className="dd dd-do"><h3><IcCheck width={18} /> Nên làm</h3><ul>{reading.doList.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="dd dd-avoid"><h3><IcWarn width={18} /> Nên tránh</h3><ul>{reading.avoidList.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
          <div className="src-row"><SourceTag kind="calc">Transit: vị trí hành tinh thật</SourceTag><SourceTag kind="curated">Lời: KimKim biên soạn</SourceTag></div>
        </div>
      </section>

      <section aria-labelledby="tr-today">
        <h2 id="tr-today" className="section-title">Điểm nhấn trong ngày</h2>
        {reading.today.length ? <ul className="hl-list">{reading.today.map((h, i) => <HitItem key={i} h={h} />)}</ul> : <p className="small muted">Mặt Trăng và các hành tinh nhanh không tạo góc chiếu sát nào với bản đồ gốc trong ngày này.</p>}
      </section>
      <section aria-labelledby="tr-bg">
        <h2 id="tr-bg" className="section-title">Nền dài hạn</h2>
        <p className="small muted" style={{ marginTop: 0 }}>Hành tinh chậm (Mộc → Diêm Vương) giữ một góc chiếu nhiều ngày đến vài tuần — là bối cảnh, không phải chuyện của riêng hôm nay.</p>
        {reading.background.length ? <ul className="hl-list">{reading.background.map((h, i) => <HitItem key={i} h={h} />)}</ul> : <p className="small muted">Không có hành tinh chậm nào chạm sát bản đồ gốc lúc này.</p>}
      </section>

      <Disclosure title="Bầu trời trong ngày (12:00)">
        <ul className="small" style={{ paddingLeft: '1.2em', margin: 0 }}>
          {day.sky.map((s) => (
            <li key={s.key}><b>{s.glyph + T} {s.vi}</b> ở {s.sign.vi} {fmtDeg(s.lon)}{s.retrograde ? ' · nghịch hành' : ''}{s.natalHouse ? ` · nhà ${s.natalHouse} của bạn` : ''}</li>
          ))}
        </ul>
        {day.hits.length > reading.today.length + reading.background.length && (
          <p className="small muted">Tổng {day.hits.length} góc chiếu trong orb; hiển thị những góc mạnh nhất. Các góc còn lại: {day.hits.slice(0, 12).filter((h) => !reading.today.includes(h) && !reading.background.includes(h)).map((h) => `${h.transit === 'moon' ? 'Trăng' : pointName(h.transit)} ${h.aspect.vi.toLowerCase()} ${pointName(h.natal)}`).join(', ')}.</p>
        )}
      </Disclosure>

      <div className="btn-row">
        <button className="btn btn-secondary" onClick={() => {
          addEntry({ kind: 'note', title: `Vận hạn chiêm tinh · ${shortDay(date)}/${date.y}`, subtitle: reading.message, link: `/la-so/chiem-tinh?p=${profile.id}&xem=van-han&ngay=${ymdKey(date)}`, profileRefs: [{ id: profile.id, revision: profile.revision }], data: { lines: [{ h: reading.title, t: reading.message }, { h: 'Mặt Trăng', t: reading.moonLine }, { h: 'Nên làm', t: reading.doList.join('; ') }, { h: 'Nên tránh', t: reading.avoidList.join('; ') }] } })
          toast('Đã lưu vào nhật ký.')
        }}><IcSave /> Lưu</button>
      </div>
      <MethodBox method={TRANSIT_METHOD} extra={[`Múi giờ của ngày: ${timeZone}. Vị trí lúc 12:00 = ${day.noonUtc.toISOString().slice(0, 16).replace('T', ' ')} UTC.`, 'Mô tả xu hướng để tự soi chiếu; không dự đoán sự kiện.']} />
    </div>
  )
}
