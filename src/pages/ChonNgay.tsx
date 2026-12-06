import { useMemo, useState } from 'react'
import { Disclosure, MethodBox, Notice, Stage, Segmented, downloadBlob, useToast } from '../design-system/ui'
import { useAssistantScreen } from '../ai/assistant'
import { AskKimKim } from '../ai/AssistantPanel'
import { IcDownload, IcSave } from '../design-system/icons'
import { LichTabs } from './Hubs'
import { ProfilePicker } from './Profiles'
import { ALMANAC_METHOD, PURPOSES, WEEKDAYS, makeIcs, searchDates, type DateCandidate, type Purpose } from '../engines/almanac'
import { todayInZone } from '../engines/lunar'
import { getProfile, profileLabel, resolveProfile } from '../profiles/profiles'
import { ganzhiName, yearBranch, yearStem } from '../engines/canchi'
import { addEntry } from '../journal/journal'

const TIER = {
  'nhieu-thuan': { label: 'Thuận theo nhiều tiêu chí', cls: 'badge-ngoc' },
  'can-nhac': { label: 'Có điểm cần cân nhắc', cls: 'badge-dong' },
  'nen-tranh': { label: 'Nên tránh theo các tiêu chí này', cls: 'badge-son' },
} as const
const pad = (n: number) => String(n).padStart(2, '0')

export default function ChonNgayPage() {
  const t = todayInZone()
  const toast = useToast()
  const [purpose, setPurpose] = useState<Purpose>('khai-truong')
  const [start, setStart] = useState(`${t.year}-${pad(t.month)}-${pad(t.day)}`)
  const [span, setSpan] = useState<'14' | '30' | '60' | '90'>('30')
  const [personal, setPersonal] = useState<'none' | 'profile' | 'year'>('none')
  const [pid, setPid] = useState<string | undefined>()
  const [yearInput, setYearInput] = useState<number | undefined>()
  const [filter, setFilter] = useState<'good' | 'all'>('good')
  const [run, setRun] = useState(false)

  const p = PURPOSES.find((x) => x.id === purpose)!
  const prof = personal === 'profile' ? getProfile(pid) : undefined
  const rp = prof ? resolveProfile(prof) : null
  const birthYear = personal === 'year' ? yearInput : rp?.ok ? rp.lunar.y : undefined
  const [sy, sm, sd] = start.split('-').map(Number)
  const startValid = sy >= 1900 && sy <= 2099 && sm >= 1 && sd >= 1

  const results = useMemo<DateCandidate[] | null>(() => {
    if (!run || !startValid) return null
    return searchDates({ d: sd, m: sm, y: sy }, Number(span), purpose, birthYear && birthYear >= 1900 && birthYear <= 2100 ? birthYear : undefined)
  }, [run, sd, sm, sy, span, purpose, birthYear, startValid])

  const shown = results ? (filter === 'good' ? results.filter((r) => r.tier !== 'nen-tranh') : results).sort((a, b) => (filter === 'good' ? b.goodCount - b.badCount - (a.goodCount - a.badCount) || a.info.jd - b.info.jd : a.info.jd - b.info.jd)) : null
  const ageLabel = birthYear ? `tuổi ${ganzhiName(yearStem(birthYear), yearBranch(birthYear))}` : null

  const exportIcs = async (c: DateCandidate) => {
    const s = c.info.solar
    const desc = `${p.label} — gợi ý từ KimKim Cổ Học.\n` + c.criteria.map((x) => `${x.effect === 'good' ? '+' : x.effect === 'bad' ? '−' : '·'} ${x.label}: ${x.explain}`).join('\n') + `\nGiờ Hoàng đạo: ${c.info.goodHours.map((h) => `${h.branch} ${h.range}`).join(', ')}`
    const ok = await downloadBlob(new Blob([makeIcs(`${p.label} (dự kiến)`, s.day, s.month, s.year, desc)], { type: 'text/calendar' }), `kimkim-${purpose}-${s.year}${pad(s.month)}${pad(s.day)}.ics`)
    toast(ok ? 'Đã tải tệp lịch .ics — mở bằng ứng dụng lịch để thêm sự kiện.' : 'Chưa tải được tệp .ics.')
  }

  const endIso = (() => { const e = new Date(Date.UTC(sy, sm - 1, sd + Number(span) - 1)); return `${e.getUTCFullYear()}-${pad(e.getUTCMonth() + 1)}-${pad(e.getUTCDate())}` })()
  useAssistantScreen(
    {
      screen: 'chon-ngay',
      title: `Chọn ngày · ${p.label}`,
      profileIds: personal === 'profile' && pid ? [pid] : [],
      facts: { purpose, start_date: start, end_date: endIso, personal: personal === 'year' && birthYear ? `năm sinh âm ${birthYear}` : personal },
      suggestions: [`Tìm ngày ${p.label.toLowerCase()} trong khoảng này và giải thích vì sao`, 'Ngày Hoàng đạo nhưng xung tuổi thì nên hiểu thế nào?', 'Trực và Hoàng đạo khác nhau thế nào?'],
    },
    [purpose, start, span, personal, pid, birthYear],
  )

  return (
    <>
      <Stage scene="gate" title="Chọn ngày" eyebrow="Lịch" compact><LichTabs /></Stage>
      <div className="ai-entry"><AskKimKim variant="ghost" label="Tìm ngày cho một việc" question={`Tìm ngày ${p.label.toLowerCase()} từ ${start} đến ${endIso}, giải thích tiêu chí thuận và điều cần cân nhắc của vài ngày tốt nhất.`} /></div>
      <div className="panel stack">
        <div className="field">
          <span className="field-label">1. Việc bạn định làm</span>
          <div className="chips" role="group" aria-label="Mục đích">
            {PURPOSES.map((x) => <button key={x.id} className="chip" aria-pressed={purpose === x.id} onClick={() => { setPurpose(x.id); setRun(false) }}>{x.label}</button>)}
          </div>
          <span className="hint">{p.desc}</span>
        </div>
        <div className="row-2 stack-mobile">
          <div className="field">
            <label htmlFor="cn-start">2. Từ ngày</label>
            <input id="cn-start" type="date" className="input" min="1900-01-01" max="2099-12-31" value={start} onChange={(e) => { setStart(e.target.value); setRun(false) }} />
          </div>
          <div className="field">
            <span className="field-label">Trong khoảng</span>
            <Segmented label="Khoảng ngày" value={span} onChange={(v) => { setSpan(v); setRun(false) }} options={[{ id: '14', label: '2 tuần' }, { id: '30', label: '30 ngày' }, { id: '60', label: '60' }, { id: '90', label: '90' }]} />
          </div>
        </div>
        <div className="field">
          <span className="field-label">3. Xét thêm tuổi người chủ sự <span className="muted small">(không bắt buộc)</span></span>
          <Segmented label="Tuổi" value={personal} onChange={(v) => { setPersonal(v); setRun(false) }} options={[{ id: 'none', label: 'Không' }, { id: 'profile', label: 'Từ hồ sơ' }, { id: 'year', label: 'Nhập năm sinh' }]} />
          {personal === 'profile' && <ProfilePicker label="Hồ sơ người chủ sự" value={pid} onChange={(id) => { setPid(id); setRun(false) }} returnTo="/lich/chon-ngay" />}
          {personal === 'year' && <input aria-label="Năm sinh âm lịch" className="input" type="number" min={1900} max={2100} value={yearInput ?? ''} onChange={(e) => { setYearInput(e.target.value ? parseInt(e.target.value, 10) : undefined); setRun(false) }} placeholder="Năm sinh âm lịch, ví dụ 1990" />}
          {ageLabel && <span className="hint">Sẽ xét ngày xung/hợp với {ageLabel}{prof ? ` (${profileLabel(prof)})` : ''}.</span>}
        </div>
        <button className="btn btn-primary btn-block" disabled={!startValid} onClick={() => setRun(true)}>Tìm ngày</button>
      </div>

      {shown && (
        <section style={{ marginTop: 20 }} aria-labelledby="cn-res">
          <div className="btn-row" style={{ justifyContent: 'space-between' }}>
            <h2 id="cn-res" style={{ margin: 0 }}>Kết quả cho {p.label.toLowerCase()}</h2>
            <Segmented label="Lọc" value={filter} onChange={setFilter} options={[{ id: 'good', label: 'Nên xem' }, { id: 'all', label: 'Tất cả theo ngày' }]} />
          </div>
          <Notice>Xếp theo số tiêu chí thuận trừ tiêu chí nên tránh — không phải "tỷ lệ may mắn". Các tiêu chí đôi khi mâu thuẫn; KimKim ghi rõ để bạn tự cân nhắc.</Notice>
          {shown.length === 0 ? (
            <p className="empty">Không có ngày nào tránh được hết các tiêu chí xấu trong khoảng này. Thử mở rộng khoảng ngày hoặc xem "Tất cả".</p>
          ) : (
            <ul className="list date-list">
              {shown.map((c) => {
                const s = c.info.solar
                return (
                  <li key={c.info.jd} className="date-item">
                    <Disclosure
                      title={
                        <span className="date-sum">
                          <span className="date-num"><b>{s.day}/{s.month}</b><small>{WEEKDAYS[s.weekday]}</small></span>
                          <span className="li-main">
                            <span className={`badge ${TIER[c.tier].cls}`}>{TIER[c.tier].label}</span>
                            <span className="small muted" style={{ display: 'block' }}>Âm {c.info.lunar.day}/{c.info.lunar.month}{c.info.lunar.leap ? 'N' : ''} · {c.info.dayCanChi}{c.conflict ? ' · có tiêu chí trái chiều' : ''}</span>
                          </span>
                        </span>
                      }
                    >
                      <ul className="crit-list">
                        {c.criteria.map((x) => (
                          <li key={x.key} className={`crit crit-${x.effect}`}>
                            <b>{x.effect === 'good' ? 'Thuận' : x.effect === 'bad' ? 'Nên tránh' : 'Trung tính'} · {x.label}</b>
                            <span className="badge" style={{ marginLeft: 6 }}>{x.scope === 'general' ? 'lịch chung' : 'theo tuổi'}</span>
                            <p className="small">{x.explain}</p>
                          </li>
                        ))}
                      </ul>
                      {c.conflict && <p className="small"><b>Vì sao trái chiều?</b> Mỗi tiêu chí đến từ một hệ quy tắc khác nhau. Nhiều người ưu tiên tránh tiêu chí "nên tránh" trước, rồi mới xét tiêu chí thuận.</p>}
                      <p className="small">Giờ Hoàng đạo: {c.info.goodHours.map((h) => `${h.branch} (${h.range})`).join(', ')}</p>
                      <div className="btn-row">
                        <button className="btn btn-secondary btn-sm" onClick={() => { addEntry({ kind: 'date', title: `${p.label}: ${s.day}/${s.month}/${s.year}`, subtitle: TIER[c.tier].label, profileRefs: prof ? [{ id: prof.id, revision: prof.revision }] : undefined, data: { lines: c.criteria.map((x) => ({ h: x.label, t: x.explain })) } }); toast('Đã lưu ngày vào Sổ tay.') }}><IcSave /> Lưu</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => exportIcs(c)}><IcDownload /> Xuất .ics</button>
                      </div>
                    </Disclosure>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
      <Disclosure title="Tiêu chí được dùng & giới hạn">
        <ul className="small">
          <li><b>Lịch chung</b> (áp dụng cho mọi người): 12 thần Hoàng/Hắc đạo; Thập nhị trực (với {p.label.toLowerCase()}: thuận {p.good.join(', ')}; tránh {p.bad.join(', ')}); Tam nương; Nguyệt kỵ.</li>
          <li><b>Theo tuổi</b> (chỉ khi bạn chọn): ngày có chi xung với chi năm sinh (lục xung, kèm thiên khắc nếu can cũng xung); ngày tam hợp/lục hợp.</li>
          <li>KimKim chưa dùng các hệ "sao tốt xấu" theo Ngọc Hạp thông thư hay Nhị thập bát tú, vì các sách chép khác nhau nhiều.</li>
          <li>Không có ngày nào "chắc chắn tốt". Thời tiết, sức khoẻ, sự sẵn sàng của mọi người cũng là tiêu chí quan trọng.</li>
        </ul>
        <MethodBox method={ALMANAC_METHOD} />
      </Disclosure>
    </>
  )
}
