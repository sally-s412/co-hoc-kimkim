import { usePrimaryProfile } from '../insight/usePrimary'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Disclosure, MethodBox, Notice, Segmented, SourceTag, Stage, useToast } from '../design-system/ui'
import { TransitFull } from './TransitPanel'
import { useSettings } from '../lib/settings'
import { localToday, parseYmd, ymdKey } from '../insight/period'
import { IcSave } from '../design-system/icons'
import { ProfileGate, ProfilePill } from './Profiles'
import { getProfile, profileLabel, resolveProfile } from '../profiles/profiles'
import { ASPECTS, BODIES, SIGNS, WESTERN_METHOD, computeWestern, fmtDeg, signOf, type WesternChart } from '../engines/western'
import { ASPECT_TEXT, BODY_TEXT, HOUSE_TEXT, SIGN_TEXT } from '../content/western'
import { addEntry } from '../journal/journal'
import { useAssistantScreen } from '../ai/assistant'

const RETURN = '/la-so/chiem-tinh'
const T = '︎' // ép hiển thị dạng chữ, không thành emoji trên iOS
const NAME: Record<string, string> = { asc: 'Cung Mọc (ASC)', mc: 'Thiên Đỉnh (MC)', ...Object.fromEntries(BODIES.map((b) => [b.key, b.vi])) }
const GLYPH: Record<string, string> = { asc: 'AC', mc: 'MC', ...Object.fromEntries(BODIES.map((b) => [b.key, b.glyph + T])) }

function Wheel({ chart }: { chart: WesternChart }) {
  const S = 340
  const c = S / 2
  const ref = chart.asc ?? 0
  const D = Math.PI / 180
  const pt = (lon: number, r: number) => {
    const th = Math.PI + (lon - ref) * D
    return [c + r * Math.cos(th), c - r * Math.sin(th)] as const
  }
  // dàn hành tinh tránh chồng nhau
  const sorted = [...chart.bodies].sort((a, b) => a.lon - b.lon)
  const placed: { key: string; glyph: string; lon: number; at: number }[] = []
  for (const b of sorted) {
    let at = b.lon
    const prev = placed[placed.length - 1]
    if (prev && at - prev.at < 9) at = prev.at + 9
    placed.push({ key: b.key, glyph: b.glyph + T, lon: b.lon, at })
  }
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="wheel" role="img" aria-label={`Bản đồ sao: ${chart.bodies.map((b) => `${b.vi} ở ${b.sign.vi}`).join(', ')}`}>
      <defs>
        <linearGradient id="wg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--pink)" />
        </linearGradient>
      </defs>
      <circle cx={c} cy={c} r={166} fill="var(--surface)" stroke="url(#wg)" strokeWidth={3} />
      <circle cx={c} cy={c} r={136} fill="none" stroke="var(--hairline-strong)" />
      <circle cx={c} cy={c} r={70} fill="var(--surface-2)" stroke="var(--hairline)" />
      {SIGNS.map((s, i) => {
        const [x1, y1] = pt(i * 30, 136)
        const [x2, y2] = pt(i * 30, 166)
        const [gx, gy] = pt(i * 30 + 15, 151)
        return (
          <g key={s.key}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--hairline-strong)" />
            <text x={gx} y={gy} textAnchor="middle" dominantBaseline="central" fontSize="15" fill={['Lửa', 'Khí'].includes(s.element) ? 'var(--primary)' : 'var(--pink)'}>{s.glyph + T}</text>
          </g>
        )
      })}
      {chart.cusps?.map((cu, i) => {
        const [x1, y1] = pt(cu, 70)
        const [x2, y2] = pt(cu, 136)
        const [nx, ny] = pt(cu + 6, 78)
        const axis = i === 0 || i === 3 || i === 6 || i === 9
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={axis ? 'var(--text)' : 'var(--hairline-strong)'} strokeWidth={axis ? 1.6 : 1} />
            <text x={nx} y={ny} fontSize="9" textAnchor="middle" dominantBaseline="central" fill="var(--text-3)">{i + 1}</text>
          </g>
        )
      })}
      {chart.aspects.filter((a) => a.a !== 'asc' && a.a !== 'mc' && a.b !== 'asc' && a.b !== 'mc' && a.type.key !== 'conjunction').map((a, i) => {
        const la = chart.bodies.find((b) => b.key === a.a)!.lon
        const lb = chart.bodies.find((b) => b.key === a.b)!.lon
        const [x1, y1] = pt(la, 70)
        const [x2, y2] = pt(lb, 70)
        const soft = a.type.key === 'trine' || a.type.key === 'sextile'
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={soft ? 'var(--good)' : 'var(--care)'} strokeOpacity={0.55} strokeWidth={1.2} />
      })}
      {placed.map((p) => {
        const [x, y] = pt(p.at, 116)
        const [tx, ty] = pt(p.lon, 136)
        const [ux, uy] = pt(p.lon, 128)
        return (
          <g key={p.key}>
            <line x1={tx} y1={ty} x2={ux} y2={uy} stroke="var(--text)" strokeWidth={1.4} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="16" fill="var(--text)">{p.glyph}</text>
          </g>
        )
      })}
      {chart.asc !== null && (() => { const [x, y] = pt(chart.asc!, 52); return <text x={x} y={y} fontSize="10" fontWeight="700" textAnchor="middle" dominantBaseline="central" fill="var(--primary)">ASC</text> })()}
      {chart.mc !== null && (() => { const [x, y] = pt(chart.mc!, 52); return <text x={x} y={y} fontSize="10" fontWeight="700" textAnchor="middle" dominantBaseline="central" fill="var(--primary)">MC</text> })()}
    </svg>
  )
}

export default function ChiemTinhPage() {
  const [sp, setSp] = useSearchParams()
  const { profile: primary } = usePrimaryProfile()
  const profile = getProfile(sp.get('p') ?? primary?.id)
  const toast = useToast()
  const [settings] = useSettings()
  const view = sp.get('xem') === 'van-han' ? 'van-han' : 'goc'
  const tDate = parseYmd(sp.get('ngay') ?? '') ?? localToday(settings.timeZone)
  const setQ = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp)
    Object.entries(patch).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)))
    setSp(next, { replace: true })
  }
  const r = profile ? resolveProfile(profile) : null
  const chart = useMemo(() => {
    if (!profile || !r?.ok) return null
    return computeWestern({ year: r.solar.y, month: r.solar.m, day: r.solar.d, hour: r.hour, minute: r.minute, timeZone: r.timeZone, latitude: r.latitude, longitude: r.longitude })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, profile?.revision])

  useAssistantScreen(
    { screen: 'chiem-tinh', title: profile ? `Chiêm tinh · ${profileLabel(profile)}` : 'Chiêm tinh', suggestions: ['Cung Mặt Trời, Mặt Trăng và Cung Mọc khác nhau thế nào?', 'Hệ nhà Placidus là gì?'] },
    [profile?.id, chart ? 1 : 0],
  )

  const stage = (
    <Stage scene="pond" title="Chiêm tinh" eyebrow="Bản đồ sao lúc sinh" back={{ to: '/kham-pha', label: 'Khám phá' }}>
      <p>Bầu trời lúc bạn chào đời, và các hành tinh đang chạm vào nó mỗi ngày.</p>
    </Stage>
  )
  if (!profile) return <>{stage}<ProfileGate module="bản đồ sao" returnTo={RETURN} needTime="optional" onPick={(id) => setSp({ p: id })} /></>
  const pill = (
    <>
      <ProfilePill profile={profile} onChange={(id) => setQ({ p: id })} returnTo={RETURN} />
      <Segmented label="Xem" value={view} options={[{ id: 'goc', label: 'Bản đồ gốc' }, { id: 'van-han', label: 'Vận hạn theo ngày' }]} onChange={(v) => setQ({ xem: v === 'goc' ? null : v })} />
    </>
  )
  if (!chart) return <>{stage}<div className="stack">{pill}<Notice tone="son">{r?.error ?? 'Không tính được.'}</Notice></div></>

  if (view === 'van-han') {
    return (
      <>
        {stage}
        <div className="layers">
          {pill}
          <TransitFull profile={profile} date={tDate} timeZone={settings.timeZone} onDate={(d) => setQ({ ngay: d ? ymdKey(d) : null })} />
        </div>
      </>
    )
  }

  const sun = chart.bodies[0]
  const moon = chart.bodies[1]
  const big3 = [
    { label: 'Mặt Trời', sign: sun.sign, note: 'bản ngã' },
    { label: 'Mặt Trăng', sign: moon.sign, note: moon.range && moon.range.signs.length > 1 ? `có thể ${moon.range.signs.join(' hoặc ')} — cần giờ sinh` : 'cảm xúc' },
    { label: 'Cung Mọc', sign: chart.asc !== null ? signOf(chart.asc) : null, note: chart.asc !== null ? 'cách bạn xuất hiện' : 'cần giờ & nơi sinh' },
  ]

  return (
    <>
      {stage}
      <div className="layers">
        {pill}
        {chart.warnings.map((w) => <Notice key={w}>{w}</Notice>)}

        <section className="astro-hero" aria-labelledby="big3">
          <h2 id="big3" className="sr-only">Bộ ba chính</h2>
          <div className="big3">
            {big3.map((b) => (
              <div key={b.label} className="big3-item">
                <span className="big3-glyph" aria-hidden="true">{b.sign ? b.sign.glyph + T : '?'}</span>
                <b>{b.sign ? b.sign.vi : '—'}</b>
                <small>{b.label} · {b.note}</small>
              </div>
            ))}
          </div>
          <Wheel chart={chart} />
          <div className="src-row"><SourceTag kind="calc" /><SourceTag kind="curated">Ý nghĩa: KimKim biên soạn</SourceTag></div>
        </section>

        <section aria-labelledby="pl-h">
          <h2 id="pl-h" className="section-title">Hành tinh</h2>
          <div className="group">
            {chart.bodies.map((b) => (
              <div key={b.key} className="row" style={{ cursor: 'default', alignItems: 'flex-start' }}>
                <span className="planet-glyph" aria-hidden="true">{b.glyph + T}</span>
                <span className="grow">
                  <b>{b.vi}</b> ở <b>{b.sign.vi}</b> {b.degree}{b.retrograde ? ' · nghịch hành' : ''}{b.house ? ` · nhà ${b.house}` : ''}
                  {b.range && <> <span className="badge">trong ngày: {fmtDeg(b.range.from)} {signOf(b.range.from).vi} → {fmtDeg(b.range.to)} {signOf(b.range.to).vi}</span></>}
                  <small>{BODY_TEXT[b.key].theme}: {BODY_TEXT[b.key].text} Ở {b.sign.vi}: {SIGN_TEXT[b.sign.key]}.{b.house ? ` Thể hiện qua: ${HOUSE_TEXT[b.house - 1].toLowerCase()}.` : ''}</small>
                </span>
              </div>
            ))}
          </div>
        </section>

        {chart.cusps && (
          <Disclosure title={`12 nhà (${chart.houseSystem === 'placidus' ? 'Placidus' : 'Whole Sign'})`}>
            <ol className="small" style={{ paddingLeft: '1.3em', margin: 0 }}>
              {chart.cusps.map((cu, i) => <li key={i}><b>{signOf(cu).vi} {fmtDeg(cu)}</b> — {HOUSE_TEXT[i]}</li>)}
            </ol>
          </Disclosure>
        )}

        <section aria-labelledby="as-h">
          <h2 id="as-h" className="section-title">Góc chiếu chính</h2>
          {chart.aspects.length ? (
            <ul className="hl-list">
              {chart.aspects.slice(0, 14).map((a, i) => (
                <li key={i} className={`hl hl-${a.type.key === 'trine' || a.type.key === 'sextile' ? 'good' : a.type.key === 'conjunction' ? 'neutral' : 'care'}`}>
                  <span className="hl-dot" aria-hidden="true" />
                  <div><b>{GLYPH[a.a]} {NAME[a.a]} {a.type.vi} {GLYPH[a.b]} {NAME[a.b]}</b><span>Lệch {a.orb}° · {ASPECT_TEXT[a.type.key]}</span></div>
                </li>
              ))}
            </ul>
          ) : <p className="small muted">Không có góc chiếu chính trong orb.</p>}
          <p className="small muted" style={{ marginTop: 8 }}>Orb: {ASPECTS.map((a) => `${a.vi} ${a.orb}°`).join(' · ')}.</p>
        </section>

        <div className="btn-row">
          <button className="btn btn-secondary" onClick={() => { addEntry({ kind: 'note', title: `Chiêm tinh · ${profileLabel(profile)}`, subtitle: `Mặt Trời ${sun.sign.vi} · Mặt Trăng ${moon.sign.vi}${chart.asc !== null ? ` · Mọc ${signOf(chart.asc).vi}` : ''}`, link: `${RETURN}?p=${profile.id}`, profileRefs: [{ id: profile.id, revision: profile.revision }] }); toast('Đã lưu vào nhật ký.') }}><IcSave /> Lưu</button>
        </div>

        <MethodBox method={WESTERN_METHOD} extra={[`Giờ UTC dùng để tính: ${chart.utc.toISOString().replace('T', ' ').slice(0, 16)}`, r?.latitude !== undefined ? `Toạ độ: ${r.latitude}°, ${r.longitude}° (${r.placeName})` : 'Chưa có toạ độ nơi sinh.', 'Chiêm tinh mô tả xu hướng để tự soi chiếu, không dự đoán sự kiện.']} />
      </div>
    </>
  )
}
