import { useMemo, useState } from 'react'
import { Disclosure, KimKimExplains, Notice, PageHead, Segmented, useToast } from '../design-system/ui'
import { IcSave, IcShare, IcSwap } from '../design-system/icons'
import { ProfilePicker } from './Profiles'
import { baziFor, getProfile, profileLabel, resolveProfile } from '../profiles/profiles'
import { CONTEXTS, PROMPTS, compareByBazi, compareByYear, type CompatContext, type MethodResult } from '../engines/compat'
import { ganzhiName, yearBranch, yearStem } from '../engines/canchi'
import { addEntry } from '../journal/journal'
import { ShareSheet } from '../sharing/share'

interface Side { mode: 'profile' | 'year'; profileId?: string; year?: number; label: string }

function SidePicker({ side, onChange, title, exclude }: { side: Side; onChange: (s: Side) => void; title: string; exclude?: string }) {
  return (
    <fieldset className="panel stack" style={{ margin: 0 }}>
      <legend className="sr-only">{title}</legend>
      <h2 style={{ fontSize: '1.15rem', margin: 0 }}>{title}</h2>
      <Segmented label={`Cách nhập ${title}`} value={side.mode} onChange={(m) => onChange({ ...side, mode: m })} options={[{ id: 'profile', label: 'Từ hồ sơ' }, { id: 'year', label: 'Chỉ biết năm sinh' }]} />
      {side.mode === 'profile' ? (
        <ProfilePicker label={`Hồ sơ ${title}`} value={side.profileId} onChange={(id) => onChange({ ...side, profileId: id })} returnTo="/la-so/tuong-hop" exclude={exclude} />
      ) : (
        <div className="field">
          <label htmlFor={`yr-${title}`}>Năm sinh âm lịch</label>
          <input id={`yr-${title}`} className="input" type="number" inputMode="numeric" min={1900} max={2100} value={side.year ?? ''} onChange={(e) => onChange({ ...side, year: e.target.value ? parseInt(e.target.value, 10) : undefined })} />
          <span className="hint">Năm tính theo Tết. Người sinh tháng 1–2 dương lịch có thể thuộc năm âm trước đó.{side.year && side.year >= 1900 && side.year <= 2100 ? ` → tuổi ${ganzhiName(yearStem(side.year), yearBranch(side.year))}` : ''}</span>
        </div>
      )}
    </fieldset>
  )
}

function MethodSection({ m, ctx }: { m: MethodResult; ctx: CompatContext }) {
  if (!m.available) {
    return (
      <section className="panel">
        <h2 style={{ fontSize: '1.2rem' }}>{m.title}</h2>
        <Notice>{m.missing}</Notice>
      </section>
    )
  }
  const harmony = m.observations.filter((o) => o.tone === 'harmony')
  const diff = m.observations.filter((o) => o.tone === 'difference')
  const neutral = m.observations.filter((o) => o.tone === 'neutral')
  return (
    <section className="panel reading compat-method">
      <div className="eyebrow">Phương pháp</div>
      <h2 style={{ fontSize: '1.3rem' }}>{m.title}</h2>
      <p className="small muted">{m.basis}</p>
      <div className="compat-cols">
        <div>
          <h3 className="h-ngoc">Điểm hoà hợp</h3>
          {harmony.length ? harmony.map((o) => <div key={o.title} className="obs obs-h"><b>{o.title}</b><p>{o.reason}</p></div>) : <p className="muted small">Không có điểm hoà hợp nổi bật theo các tiêu chí của phương pháp này.</p>}
        </div>
        <div>
          <h3 className="h-son">Khác biệt nên trò chuyện</h3>
          {diff.length ? diff.map((o) => <div key={o.title} className="obs obs-d"><b>{o.title}</b><p>{o.reason}</p></div>) : <p className="muted small">Không có điểm xung khắc nổi bật theo các tiêu chí của phương pháp này.</p>}
        </div>
      </div>
      {neutral.length > 0 && (
        <Disclosure title="Quan sát trung tính">
          {neutral.map((o) => <p key={o.title} className="small"><b>{o.title}:</b> {o.reason}</p>)}
        </Disclosure>
      )}
      <h3>Gợi ý trò chuyện</h3>
      <ul>
        {(diff.length ? PROMPTS[ctx].difference : []).concat(PROMPTS[ctx].harmony).slice(0, 3).map((q) => <li key={q}>{q}</li>)}
      </ul>
    </section>
  )
}

export default function CompatPage() {
  const [a, setA] = useState<Side>({ mode: 'profile', label: 'A' })
  const [b, setB] = useState<Side>({ mode: 'profile', label: 'B' })
  const [ctx, setCtx] = useState<CompatContext>('tinh-cam')
  const [shown, setShown] = useState(false)
  const [share, setShare] = useState(false)
  const toast = useToast()

  const pa = a.mode === 'profile' ? getProfile(a.profileId) : undefined
  const pb = b.mode === 'profile' ? getProfile(b.profileId) : undefined
  const ra = pa ? resolveProfile(pa) : null
  const rb = pb ? resolveProfile(pb) : null
  const yearA = a.mode === 'year' ? a.year : ra?.ok ? ra.lunar.y : undefined
  const yearB = b.mode === 'year' ? b.year : rb?.ok ? rb.lunar.y : undefined
  const validYear = (y?: number) => !!y && y >= 1900 && y <= 2100
  const nameA = pa ? profileLabel(pa) : 'Người A'
  const nameB = pb ? profileLabel(pb) : 'Người B'
  const ready = validYear(yearA) && validYear(yearB)

  const results = useMemo(() => {
    if (!ready) return null
    const year = compareByYear(yearA!, yearB!, 'A', 'B')
    const bz = compareByBazi(pa ? baziFor(pa) : null, pb ? baziFor(pb) : null, 'A', 'B')
    return { year, bz }
  }, [ready, yearA, yearB, pa, pb])

  const onlyYear = a.mode === 'year' || b.mode === 'year'
  const incompleteTime = [pa, pb].some((p) => p && p.timeMode === 'unknown')

  return (
    <>
      <PageHead title="Tương hợp" eyebrow="Lá số" back={{ to: '/la-so', label: 'Lá số' }}>
        <p>So hai người qua từng phương pháp riêng. Không có "điểm phần trăm" — chỉ có lý do cụ thể và gợi ý trò chuyện.</p>
      </PageHead>
      {!shown || !results ? (
        <div className="stack">
          <div className="grid-2">
            <SidePicker title="Người A" side={a} onChange={setA} exclude={b.profileId} />
            <SidePicker title="Người B" side={b} onChange={setB} exclude={a.profileId} />
          </div>
          <div className="panel stack-sm">
            <span className="field-label">Bối cảnh</span>
            <Segmented label="Bối cảnh" value={ctx} onChange={setCtx} options={CONTEXTS} />
            <span className="hint">Bối cảnh thay đổi câu hỏi gợi ý; tiêu chí tính toán giữ nguyên.</span>
          </div>
          {(ra && !ra.ok) || (rb && !rb.ok) ? <Notice tone="son">{ra?.error || rb?.error}</Notice> : null}
          <button className="btn btn-primary btn-block" disabled={!ready} onClick={() => setShown(true)}>So sánh</button>
          {!ready && <p className="small muted" style={{ textAlign: 'center' }}>Cần ít nhất năm sinh của cả hai người.</p>}
        </div>
      ) : (
        <div className="stack">
          <div className="panel stack-sm">
            <div className="compat-head">
              <span><b>A</b> · {nameA} · {ganzhiName(yearStem(yearA!), yearBranch(yearA!))}</span>
              <IcSwap aria-hidden="true" width={22} />
              <span><b>B</b> · {nameB} · {ganzhiName(yearStem(yearB!), yearBranch(yearB!))}</span>
            </div>
            <span className="badge badge-dong" style={{ alignSelf: 'flex-start' }}>Bối cảnh: {CONTEXTS.find((c) => c.id === ctx)!.label}</span>
            {onlyYear ? (
              <Notice>Đây là <b>so sánh theo năm sinh</b>, không phải phân tích hai lá số đầy đủ.</Notice>
            ) : (
              <Notice tone="ngoc">Dữ liệu: {incompleteTime ? 'có người chưa rõ giờ sinh — Bát Tự chỉ dùng 3 trụ.' : 'đủ ngày giờ của cả hai.'} Đối chiếu Tử Vi chưa được hỗ trợ.</Notice>
            )}
            <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShown(false)}>Đổi người / bối cảnh</button>
          </div>
          <MethodSection m={results.year} ctx={ctx} />
          <MethodSection m={results.bz} ctx={ctx} />
          <section className="panel">
            <h2 style={{ fontSize: '1.2rem' }}>Đối chiếu Tử Vi</h2>
            <p className="muted">Chưa hỗ trợ. So hai lá số Tử Vi cần một phương pháp có nguyên tắc rõ ràng (ví dụ: sao ở cung Phu Thê người này rơi vào cung nào của người kia). KimKim chưa đưa vào để tránh luận đoán thiếu căn cứ.</p>
          </section>
          <Disclosure title="Giới hạn & cách hiểu">
            <ul className="small">
              <li>Các bảng hợp/xung là quan niệm truyền thống, không phải quy luật tâm lý học.</li>
              <li>Không nên dựa vào đây để quyết định kết hôn, hợp tác hay chấm dứt quan hệ.</li>
              <li>Mỗi phương pháp xét những yếu tố khác nhau nên có thể cho tín hiệu trái ngược — đó là điều bình thường.</li>
            </ul>
          </Disclosure>
          <KimKimExplains explain={{
            simple: 'Mỗi cặp đôi đều có điểm dễ hoà và điểm cần nói chuyện nhiều hơn. Kết quả này giúp gọi tên chúng, không chấm điểm mối quan hệ.',
            terms: [{ term: 'Tam hợp / Lục hợp', plain: 'Các nhóm con giáp được xem là dễ hoà.' }, { term: 'Lục xung', plain: 'Hai con giáp đối diện nhau trên vòng 12 — nhịp sống dễ ngược.' }, { term: 'Nạp âm', plain: 'Ngũ hành "âm thanh" gắn với tuổi Can Chi, ví dụ Hải Trung Kim.' }],
            why: 'Mỗi dòng ở trên ghi rõ cặp can/chi/hành nào tạo nên nhận xét đó, tra từ bảng cố định.',
            reflect: PROMPTS[ctx].harmony[0],
          }} />
          <div className="action-bar">
            <button className="btn btn-secondary" onClick={() => { addEntry({ kind: 'compat', title: `Tương hợp · ${nameA} & ${nameB}`, subtitle: CONTEXTS.find((c) => c.id === ctx)!.label, profileRefs: [pa, pb].filter(Boolean).map((p) => ({ id: p!.id, revision: p!.revision })), data: { lines: [...results.year.observations, ...results.bz.observations].map((o) => ({ h: o.title, t: o.reason })) } }); toast('Đã lưu vào Sổ tay.') }}><IcSave /> Lưu</button>
            <button className="btn btn-secondary" onClick={() => setShare(true)}><IcShare /> Chia sẻ</button>
          </div>
        </div>
      )}
      {share && results && (
        <ShareSheet
          onClose={() => setShare(false)}
          content={{
            kind: 'Tương hợp',
            title: CONTEXTS.find((c) => c.id === ctx)!.label,
            subtitle: onlyYear ? 'So sánh theo năm sinh' : 'Theo tuổi & Bát Tự',
            body: [...results.year.observations, ...results.bz.observations].filter((o) => o.tone === 'harmony').map((o) => o.title).slice(0, 3).join(' · ') || 'Mỗi người một nhịp — điều quan trọng là cùng trò chuyện.',
            fields: [
              { id: 'names', label: 'Tên', value: `${nameA} & ${nameB}`, private: true },
              { id: 'years', label: 'Tuổi', value: `${ganzhiName(yearStem(yearA!), yearBranch(yearA!))} & ${ganzhiName(yearStem(yearB!), yearBranch(yearB!))}`, private: true },
            ],
          }}
        />
      )}
    </>
  )
}
