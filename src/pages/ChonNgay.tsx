import { useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Disclosure, MethodBox, Segmented, downloadBlob, useToast } from '../design-system/ui'
import { useAssistantScreen } from '../ai/assistant'
import { IcCalendarCheck, IcCar, IcDownload, IcGrad, IcHouse, IcPen, IcPlane, IcPlus, IcRing, IcSave, IcShovel, IcStore } from '../design-system/icons'
import { LichTabs } from './Hubs'
import { ALMANAC_METHOD, PURPOSES, makeIcs, type Purpose } from '../engines/almanac'
import { profileLabel, resolveProfile, useProfiles, SAMPLE_PROFILES } from '../profiles/profiles'
import { ganzhiName, yearBranch, yearStem } from '../engines/canchi'
import { addEntry } from '../journal/journal'
import { useSettings } from '../lib/settings'
import { localToday, ymdKey } from '../insight/period'
import { pickDays, rankDays, type PickedDay } from '../insight/pickDays'
import { ScoreRing } from '../insight/ScoreView'
import { usePrimaryProfile } from '../insight/usePrimary'

type Hue = 'blue' | 'rose' | 'amber' | 'teal' | 'violet' | 'coral'
const LOOK: Record<Purpose, { icon: ReactNode; hue: Hue; short: string }> = {
  'khai-truong': { icon: <IcStore />, hue: 'amber', short: 'Khai trương' },
  'ky-ket': { icon: <IcPen />, hue: 'blue', short: 'Ký hợp đồng' },
  'xuat-hanh': { icon: <IcPlane />, hue: 'teal', short: 'Xuất hành' },
  'cuoi-hoi': { icon: <IcRing />, hue: 'rose', short: 'Cưới hỏi' },
  'nhap-trach': { icon: <IcHouse />, hue: 'violet', short: 'Về nhà mới' },
  'dong-tho': { icon: <IcShovel />, hue: 'coral', short: 'Động thổ' },
  'mua-sam': { icon: <IcCar />, hue: 'blue', short: 'Mua xe, nhà' },
  'thi-cu': { icon: <IcGrad />, hue: 'teal', short: 'Thi, phỏng vấn' },
}
const ORDER: Purpose[] = ['khai-truong', 'ky-ket', 'xuat-hanh', 'cuoi-hoi', 'nhap-trach', 'dong-tho', 'mua-sam', 'thi-cu']
const TIER = {
  'nhieu-thuan': { label: 'Rất hợp', hue: 'teal' as Hue },
  'can-nhac': { label: 'Cân nhắc', hue: 'amber' as Hue },
  'nen-tranh': { label: 'Nên tránh', hue: 'coral' as Hue },
}
const pad = (n: number) => String(n).padStart(2, '0')
const NONE = '__none__'

function DayCard({ c, purposeLabel, profileRef, onSaved }: { c: PickedDay; purposeLabel: string; profileRef?: { id: string; revision: number }; onSaved: (msg: string) => void }) {
  const [open, setOpen] = useState(false)
  const s = c.info.solar
  const t = TIER[c.tier]
  const reasons = c.criteria.filter((x) => x.effect === (c.tier === 'nen-tranh' ? 'bad' : 'good')).sort((a, b) => Number(b.scope === 'personal') - Number(a.scope === 'personal')).map((x) => x.label.replace(/ \(.+\)$/, ''))
  const exportIcs = async () => {
    const desc = `${purposeLabel} — gợi ý từ KimKim Cổ Học.\n` + c.criteria.map((x) => `${x.effect === 'good' ? '+' : x.effect === 'bad' ? '−' : '·'} ${x.label}: ${x.explain}`).join('\n') + `\nGiờ Hoàng đạo: ${c.info.goodHours.map((h) => `${h.branch} ${h.range}`).join(', ')}`
    const ok = await downloadBlob(new Blob([makeIcs(`${purposeLabel} (dự kiến)`, s.day, s.month, s.year, desc)], { type: 'text/calendar' }), `kimkim-${s.year}${pad(s.month)}${pad(s.day)}.ics`)
    onSaved(ok ? 'Đã tải tệp lịch .ics.' : 'Chưa tải được tệp .ics.')
  }
  return (
    <li className={`day-card c-${t.hue}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="dnum"><b>{s.day}/{s.month}</b><small>{s.weekday === 0 ? 'CN' : `Thứ ${s.weekday + 1}`}</small></span>
        <span className="dmid">
          <span className="tag">{t.label}</span>
          <span className="why">{reasons.length ? reasons.slice(0, 2).join(' · ') : `Âm ${c.info.lunar.day}/${c.info.lunar.month} · ${c.info.dayCanChi}`}</span>
        </span>
        {c.score !== null ? <ScoreRing score={c.score} label="" size={48} stroke={4} /> : <span className="small muted">{c.goodCount}+ / {c.badCount}−</span>}
      </button>
      {open && (
        <div className="detail">
          <p className="small muted" style={{ margin: 0 }}>Âm lịch {c.info.lunar.day}/{c.info.lunar.month}{c.info.lunar.leap ? ' nhuận' : ''} · ngày {c.info.dayCanChi}{c.score !== null ? ` · Độ thuận ${c.score}%` : ''}</p>
          <ul className="crit2">
            {c.criteria.map((x) => (
              <li key={x.key} className={x.effect}>
                <span className="m" aria-hidden="true">{x.effect === 'good' ? '+' : x.effect === 'bad' ? '−' : '·'}</span>
                <span><b>{x.label}</b>{x.scope === 'personal' ? ' · theo bạn' : ''}<small>{x.explain}</small></span>
              </li>
            ))}
          </ul>
          <p className="small" style={{ margin: 0 }}><b>Giờ tốt:</b> {c.info.goodHours.map((h) => `${h.branch} (${h.range})`).join(', ')}</p>
          <div className="btn-row">
            <button className="btn btn-secondary btn-sm" onClick={() => { addEntry({ kind: 'date', title: `${purposeLabel}: ${s.day}/${s.month}/${s.year}`, subtitle: t.label, profileRefs: profileRef ? [profileRef] : undefined, data: { lines: c.criteria.map((x) => ({ h: x.label, t: x.explain })) } }); onSaved('Đã lưu ngày vào Sổ tay.') }}><IcSave /> Lưu</button>
            <button className="btn btn-secondary btn-sm" onClick={exportIcs}><IcDownload /> Thêm vào lịch</button>
          </div>
        </div>
      )}
    </li>
  )
}

export default function ChonNgayPage() {
  const [settings] = useSettings()
  const today = localToday(settings.timeZone)
  const toast = useToast()
  const [profiles] = useProfiles()
  const { profile: primary } = usePrimaryProfile()
  const [purpose, setPurpose] = useState<Purpose>('khai-truong')
  const [span, setSpan] = useState<'30' | '60' | '90'>('30')
  const [start, setStart] = useState(`${today.y}-${pad(today.m)}-${pad(today.d)}`)
  const [sp] = useSearchParams()
  const [pid, setPid] = useState<string | undefined>(sp.get('p') ?? undefined)
  const [showAll, setShowAll] = useState(false)

  const all = [...profiles, ...SAMPLE_PROFILES]
  const chosenId = pid ?? primary?.id ?? NONE
  const prof = chosenId === NONE ? undefined : all.find((p) => p.id === chosenId)
  const rp = prof ? resolveProfile(prof) : null
  const age = rp?.ok ? `tuổi ${ganzhiName(yearStem(rp.lunar.y), yearBranch(rp.lunar.y))}` : null
  const p = PURPOSES.find((x) => x.id === purpose)!
  const [sy, sm, sd] = start.split('-').map(Number)
  const valid = sy >= 1900 && sy <= 2099 && sm >= 1 && sd >= 1

  const days = useMemo(() => (valid ? pickDays({ start: { y: sy, m: sm, d: sd }, days: Number(span), purpose, profile: prof }) : []), [valid, sy, sm, sd, span, purpose, prof])
  const ranked = useMemo(() => rankDays(days).filter((d) => d.tier !== 'nen-tranh'), [days])
  const best = ranked.slice(0, 5)
  const goodN = days.filter((d) => d.tier === 'nhieu-thuan').length
  const avoidN = days.filter((d) => d.tier === 'nen-tranh').length

  const endIso = (() => { const e = new Date(Date.UTC(sy, sm - 1, sd + Number(span) - 1)); return `${e.getUTCFullYear()}-${pad(e.getUTCMonth() + 1)}-${pad(e.getUTCDate())}` })()
  useAssistantScreen(
    {
      screen: 'chon-ngay',
      title: `Chọn ngày · ${p.label}`,
      profileIds: prof ? [prof.id] : [],
      facts: { purpose, start_date: start, end_date: endIso, personal: prof ? 'bát tự + tuổi' : 'none' },
      suggestions: [`Trong ${span} ngày tới, ngày nào hợp ${p.label.toLowerCase()} nhất với tôi và vì sao?`, 'Ngày Hoàng đạo nhưng xung tuổi thì nên hiểu thế nào?', 'Nhật chi là gì?'],
    },
    [purpose, start, span, chosenId],
  )
  const profileRef = prof && !prof.sample ? { id: prof.id, revision: prof.revision } : undefined

  return (
    <>
      <header className="page-head">
        <h1>Chọn ngày tốt</h1>
        <p className="sub">Theo việc bạn định làm và lá số của bạn.</p>
      </header>
      <LichTabs />

      <div className="blk-h" style={{ marginTop: 16 }}><h2>Bạn định làm gì?</h2></div>
      <div className="purpose-grid" role="group" aria-label="Việc định làm">
        {ORDER.map((id) => (
          <button key={id} type="button" className={`c-${LOOK[id].hue}`} aria-pressed={purpose === id} onClick={() => { setPurpose(id); setShowAll(false) }}>
            <span className="ico-chip">{LOOK[id].icon}</span>
            {LOOK[id].short}
          </button>
        ))}
      </div>

      <div className="stack" style={{ marginTop: 16, gap: 10 }}>
        <label className="pick-who">
          <span className="ico-chip sm c-violet"><IcCalendarCheck /></span>
          <span className="grow">
            <b>{prof ? `Theo lá số của ${profileLabel(prof)}` : 'Chỉ theo lịch chung'}</b>
            <small>{prof ? `Bát Tự (nhật chi) + ${age ?? 'tuổi'} + lịch chung` : 'Không xét tuổi và lá số'}</small>
          </span>
          <select className="input input-sm" aria-label="Xét theo hồ sơ" value={chosenId} onChange={(e) => setPid(e.target.value)} style={{ maxWidth: 130 }}>
            {profiles.map((x) => <option key={x.id} value={x.id}>{profileLabel(x)}</option>)}
            <optgroup label="Hồ sơ mẫu">{SAMPLE_PROFILES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>
            <option value={NONE}>Không xét</option>
          </select>
        </label>
        {profiles.length === 0 && <Link className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} to="/la-so/ho-so/moi?next=%2Flich%2Fchon-ngay"><IcPlus /> Thêm ngày sinh của bạn</Link>}
        <Segmented label="Khoảng ngày" block value={span} onChange={(v) => { setSpan(v); setShowAll(false) }} options={[{ id: '30', label: '30 ngày' }, { id: '60', label: '60 ngày' }, { id: '90', label: '90 ngày' }]} />
        <Disclosure title={`Bắt đầu từ ${sd}/${sm}/${sy}`}>
          <input aria-label="Từ ngày" type="date" className="input" min="1900-01-01" max="2099-12-31" value={start} onChange={(e) => e.target.value && setStart(e.target.value)} />
          {start !== ymdKey(today) && <button className="btn btn-ghost btn-sm" onClick={() => setStart(ymdKey(today))}>Từ hôm nay</button>}
        </Disclosure>
      </div>

      <section aria-labelledby="cn-best" style={{ marginTop: 22 }}>
        <div className="blk-h">
          <h2 id="cn-best">Ngày tốt nhất cho {LOOK[purpose].short.toLowerCase()}</h2>
        </div>
        <p className="small muted" style={{ margin: '0 0 10px' }}>{goodN} ngày rất hợp · {avoidN} ngày nên tránh trong {span} ngày.</p>
        {best.length ? (
          <ul className="best">
            {best.map((c) => <DayCard key={c.info.jd} c={c} purposeLabel={p.label} profileRef={profileRef} onSaved={toast} />)}
          </ul>
        ) : (
          <p className="empty">Không có ngày nào tránh được hết tiêu chí xấu. Thử khoảng 60 hoặc 90 ngày.</p>
        )}
        <button className="btn btn-ghost btn-block" onClick={() => setShowAll(!showAll)} aria-expanded={showAll}>{showAll ? 'Ẩn lịch đầy đủ' : `Xem cả ${span} ngày theo thứ tự`}</button>
        {showAll && (
          <ul className="best" style={{ marginTop: 10 }}>
            {days.map((c) => <DayCard key={c.info.jd} c={c} purposeLabel={p.label} profileRef={profileRef} onSaved={toast} />)}
          </ul>
        )}
      </section>

      <Disclosure title="Cách KimKim chọn ngày">
        <ul className="small">
          <li><b>Lịch chung:</b> Hoàng/Hắc đạo; Trực (với {p.label.toLowerCase()}: hợp {p.good.join(', ')}, tránh {p.bad.join(', ')}); Tam nương; Nguyệt kỵ.</li>
          <li><b>Theo lá số</b> (khi chọn hồ sơ): chi ngày so với <b>nhật chi</b> trong Bát Tự (lục hợp, tam hợp là thuận; xung, hình, hại là nên tránh) và với chi năm sinh (tuổi).</li>
          <li>Xếp hạng: ngày không có tiêu chí xấu và nhiều tiêu chí thuận lên trước; cùng mức thì xét Độ thuận (vòng %).</li>
          <li>Đây là quy ước lịch cổ, không phải lời bảo đảm. Sức khoẻ, thời tiết và sự sẵn sàng của mọi người quan trọng hơn.</li>
        </ul>
        <MethodBox method={ALMANAC_METHOD} />
      </Disclosure>
    </>
  )
}
