import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Notice, PageHead, Segmented, useToast } from '../design-system/ui'
import { IcEdit, IcPerson, IcPlus, IcTrash } from '../design-system/icons'
import { PLACES } from '../engines/tz'
import { zoneOffsetMinutes, formatOffset } from '../engines/tz'
import { daysInSolarMonth } from '../engines/lunar'
import {
  APPROX_OPTIONS, SAMPLE_PROFILES, deleteProfile, getProfile, profileLabel, profileSummary, resolveProfile, saveProfile, tuviReadiness, useProfiles,
  type Profile, type TimeMode,
} from '../profiles/profiles'

const thisYear = new Date().getFullYear()

export function ProfileList() {
  const [profiles] = useProfiles()
  const toast = useToast()
  const [confirm, setConfirm] = useState<string | null>(null)
  return (
    <>
      <PageHead title="Hồ sơ ngày sinh" eyebrow="Lá số" back={{ to: '/la-so', label: 'Lá số' }}>
        <p>Hồ sơ chỉ lưu trên thiết bị này. Khi sửa hồ sơ, các kết quả đã lưu từ hồ sơ cũ sẽ được đánh dấu "cần xem lại".</p>
      </PageHead>
      <Link to="/la-so/ho-so/moi" className="btn btn-primary">
        <IcPlus /> Thêm hồ sơ
      </Link>
      <section className="panel" style={{ marginTop: 16 }} aria-labelledby="mine">
        <h2 id="mine" style={{ fontSize: '1.2rem' }}>Của bạn</h2>
        {profiles.length === 0 ? (
          <p className="muted">Chưa có hồ sơ nào. Bạn có thể dùng thử hồ sơ mẫu bên dưới.</p>
        ) : (
          <ul className="list">
            {profiles.map((p) => (
              <li key={p.id} className="list-item">
                <span className="li-ico"><IcPerson /></span>
                <span className="li-main">
                  <span className="li-title">{profileLabel(p)}</span>
                  <span className="li-sub" style={{ display: 'block' }}>{profileSummary(p)}</span>
                </span>
                <Link className="icon-btn" to={`/la-so/ho-so/${p.id}/sua`} aria-label={`Sửa ${profileLabel(p)}`}><IcEdit /></Link>
                {confirm === p.id ? (
                  <button className="btn btn-danger btn-sm" onClick={() => { deleteProfile(p.id); setConfirm(null); toast('Đã xoá hồ sơ.') }}>Xoá?</button>
                ) : (
                  <button className="icon-btn" onClick={() => setConfirm(p.id)} aria-label={`Xoá ${profileLabel(p)}`}><IcTrash /></button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel" aria-labelledby="samples">
        <h2 id="samples" style={{ fontSize: '1.2rem' }}>Hồ sơ mẫu</h2>
        <p className="small muted">Người hư cấu, dùng để khám phá mà không cần nhập dữ liệu thật. Kết quả vẫn được tính thật từ ngày giờ mẫu.</p>
        <ul className="list">
          {SAMPLE_PROFILES.map((p) => (
            <li key={p.id} className="list-item">
              <span className="li-ico"><IcPerson /></span>
              <span className="li-main">
                <span className="li-title">{p.name}</span>
                <span className="li-sub" style={{ display: 'block' }}>{profileSummary(p)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

/** Khi chưa chọn hồ sơ: lời mời tạo lá số rõ ràng, thử hồ sơ mẫu, giải thích thông tin cần có. */
export function ProfileGate({ module, returnTo, onPick, needTime }: { module: string; returnTo: string; onPick: (id: string) => void; needTime: 'required' | 'optional' }) {
  const [profiles] = useProfiles()
  return (
    <section className="gate-profile" aria-labelledby="gate-h">
      <div className="do-sheet">
        <h2 id="gate-h">Để lập {module}, KimKim cần</h2>
        <ul className="need">
          <li><span>1</span><div><b>Ngày sinh</b> — âm lịch hoặc dương lịch đều được.</div></li>
          <li><span>2</span><div><b>Giờ sinh</b> — {needTime === 'required' ? 'giờ chính xác hoặc khung giờ ước lượng (ví dụ "giờ Thìn"). Không rõ giờ thì Tử Vi chưa lập được, nhưng Bát Tự 3 trụ vẫn xem được.' : 'không bắt buộc. Không rõ giờ: tính 3 trụ, phần phụ thuộc giờ hiển thị dạng khoảng — KimKim không tự giả định 12:00.'}</div></li>
          <li><span>3</span><div><b>Nơi sinh</b> — để lấy đúng múi giờ, kể cả giờ lịch sử.</div></li>
          <li><span>4</span><div><b>Giới tính theo quy ước cổ</b> — chỉ để xác định chiều đại hạn/đại vận. Có thể bỏ trống.</div></li>
        </ul>
        <p className="small muted" style={{ marginTop: 12, marginBottom: 0 }}>Hồ sơ chỉ lưu trên thiết bị này, dùng lại cho Tử Vi, Bát Tự và Tương hợp.</p>
      </div>
      <div className="gate-cta-col">
        <Link className="btn btn-primary btn-block" to={`/la-so/ho-so/moi?next=${encodeURIComponent(returnTo)}`}><IcPlus /> Tạo lá số của tôi</Link>
        <button className="btn btn-secondary btn-block" onClick={() => onPick('sample-an')}>Thử hồ sơ mẫu</button>
        {profiles.length > 0 && (
          <div className="stack-sm" style={{ marginTop: 8 }}>
            <span className="small muted">Hoặc dùng hồ sơ đã lưu:</span>
            {profiles.map((p) => (
              <button key={p.id} className="list-item" style={{ background: 'none', border: 0, borderBottom: '1px solid var(--line)', cursor: 'pointer', textAlign: 'left', font: 'inherit' }} onClick={() => onPick(p.id)}>
                <span className="li-ico"><IcPerson /></span>
                <span className="li-main"><span className="li-title">{profileLabel(p)}</span><span className="li-sub" style={{ display: 'block' }}>{profileSummary(p)}</span></span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/** Hồ sơ đang xem — gọn, đổi được ngay. */
export function ProfilePill({ profile, onChange, returnTo }: { profile: Profile; onChange: (id: string) => void; returnTo: string }) {
  const [profiles] = useProfiles()
  return (
    <div className="profile-pill">
      <IcPerson width={20} />
      <span style={{ flex: '1 1 160px', minWidth: 0 }}>
        <b>{profileLabel(profile)}</b>
        <span className="small" style={{ display: 'block' }}>{profileSummary(profile)}</span>
      </span>
      <label className="sr-only" htmlFor="pill-switch">Đổi hồ sơ</label>
      <select id="pill-switch" className="input" value={profile.id} onChange={(e) => (e.target.value === '__new' ? (window.location.hash = `#/la-so/ho-so/moi?next=${encodeURIComponent(returnTo)}`) : onChange(e.target.value))}>
        {profiles.length > 0 && <optgroup label="Của bạn">{profiles.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}</optgroup>}
        <optgroup label="Hồ sơ mẫu">{SAMPLE_PROFILES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
        <option value="__new">+ Tạo hồ sơ mới…</option>
      </select>
      {!profile.sample && <Link className="icon-btn" to={`/la-so/ho-so/${profile.id}/sua?next=${encodeURIComponent(returnTo)}`} aria-label="Sửa hồ sơ"><IcEdit /></Link>}
    </div>
  )
}

/** Chọn hồ sơ (dùng ở Tử Vi, Bát Tự, Tương hợp) */
export function ProfilePicker({ value, onChange, label, returnTo, exclude }: { value?: string; onChange: (id: string) => void; label: string; returnTo: string; exclude?: string }) {
  const [profiles] = useProfiles()
  const all = [...profiles, ...SAMPLE_PROFILES].filter((p) => p.id !== exclude)
  return (
    <div className="field">
      <label htmlFor={`pick-${label}`}>{label}</label>
      <select id={`pick-${label}`} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>— Chọn hồ sơ —</option>
        {profiles.length > 0 && (
          <optgroup label="Của bạn">
            {profiles.filter((p) => p.id !== exclude).map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
          </optgroup>
        )}
        <optgroup label="Hồ sơ mẫu">
          {SAMPLE_PROFILES.filter((p) => p.id !== exclude).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </optgroup>
      </select>
      {value && all.find((p) => p.id === value) && <span className="hint">{profileSummary(all.find((p) => p.id === value)!)}</span>}
      <Link className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} to={`/la-so/ho-so/moi?next=${encodeURIComponent(returnTo)}`}>
        <IcPlus /> Tạo hồ sơ mới
      </Link>
    </div>
  )
}

type Draft = Omit<Profile, 'id' | 'revision' | 'createdAt' | 'updatedAt'>
type Step = 'date' | 'time' | 'more' | 'review'
const STEPS: { id: Step; label: string }[] = [{ id: 'date', label: 'Ngày sinh' }, { id: 'time', label: 'Giờ & nơi sinh' }, { id: 'more', label: 'Thêm (tuỳ chọn)' }, { id: 'review', label: 'Xem lại' }]
function Stepper({ step }: { step: Step }) {
  const i = STEPS.findIndex((s) => s.id === step)
  return (
    <ol className="stepper" aria-label={`Bước ${i + 1}/${STEPS.length}`}>
      {STEPS.map((s, k) => <li key={s.id} className={k < i ? 'done' : k === i ? 'now' : ''} aria-current={k === i ? 'step' : undefined}><span>{k + 1}</span>{s.label}</li>)}
    </ol>
  )
}
const emptyDraft = (): Draft => ({ name: '', calendar: 'solar', y: 1995, m: 1, d: 1, lunarLeap: false, timeMode: 'exact', hour: 8, minute: 0, placeId: 'hn', sex: undefined, trueSolarTime: false })

let ZONES: string[] = []
try {
  ZONES = (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone')
} catch {
  ZONES = ['Asia/Ho_Chi_Minh', 'UTC']
}

export function ProfileEditor() {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const toast = useToast()
  const existing = id ? getProfile(id) : undefined
  const draftKey = `kimkim.draft.${id ?? 'new'}`
  const saved0 = (() => {
    try {
      const raw = sessionStorage.getItem(draftKey)
      return raw ? (JSON.parse(raw) as { d: Draft; step: Step }) : null
    } catch {
      return null
    }
  })()
  const [d, setD] = useState<Draft>(() => saved0?.d ?? (existing && !existing.sample ? { ...existing } : emptyDraft()))
  const [step, setStep] = useState<Step>(saved0?.step ?? 'date')
  const [touched, setTouched] = useState(false)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))
  // Giữ dữ liệu đang nhập khi quay lại / tải lại trang (chỉ trong phiên của tab này)
  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ d, step }))
    } catch {
      /* bỏ qua */
    }
  }, [d, step, draftKey])
  const go = (s: Step) => {
    setTouched(false)
    setStep(s)
    window.scrollTo(0, 0)
  }

  const errors = useMemo(() => {
    const e: Record<string, string> = {}
    if (!(d.y >= 1900 && d.y <= 2100)) e.y = 'Năm từ 1900 đến 2100.'
    if (!(d.m >= 1 && d.m <= 12)) e.m = 'Tháng 1–12.'
    const maxD = d.calendar === 'solar' ? daysInSolarMonth(d.m, d.y) : 30
    if (!(d.d >= 1 && d.d <= maxD)) e.d = `Ngày 1–${maxD}.`
    if (d.calendar === 'lunar' && !e.y && !e.m && !e.d) {
      const r = resolveProfile({ ...d, id: 'x', revision: 0, createdAt: 0, updatedAt: 0 })
      if (!r.ok) e.d = r.error!
    }
    if (d.timeMode === 'exact' && (d.hour === undefined || Number.isNaN(d.hour))) e.time = 'Nhập giờ sinh, hoặc chọn "Ước lượng" / "Không rõ".'
    if (d.timeMode === 'approx' && d.approxBranch === undefined) e.time = 'Chọn khung giờ.'
    if (d.placeId === 'other') {
      if (!d.customTimeZone) e.tz = 'Chọn múi giờ nơi sinh.'
      if (d.trueSolarTime && (d.customLongitude === undefined || Number.isNaN(d.customLongitude) || Math.abs(d.customLongitude) > 180)) e.lon = 'Kinh độ từ −180 đến 180.'
    }
    return e
  }, [d])
  const valid = Object.keys(errors).length === 0
  const draftProfile: Profile = { ...d, id: existing?.id ?? 'draft', revision: 0, createdAt: 0, updatedAt: 0 }
  const resolved = valid ? resolveProfile(draftProfile) : null

  if (id && !existing) {
    return (
      <>
        <PageHead title="Không tìm thấy hồ sơ" back={{ to: '/la-so/ho-so', label: 'Hồ sơ' }} />
        <p>Hồ sơ này có thể đã bị xoá.</p>
      </>
    )
  }

  const numInput = (k: 'd' | 'm' | 'y', label: string, min: number, max: number) => (
    <div className="field">
      <label htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} className="input" inputMode="numeric" type="number" min={min} max={max} value={Number.isNaN(d[k]) ? '' : d[k]}
        aria-invalid={touched && !!errors[k]} onChange={(e) => set(k, parseInt(e.target.value, 10))} />
    </div>
  )

  const dateErr = errors.d || errors.m || errors.y
  const timeErr = errors.time || errors.tz || errors.lon
  const head = (
    <PageHead title={existing ? 'Sửa hồ sơ' : 'Tạo lá số của bạn'} eyebrow="Hồ sơ ngày sinh" back={{ to: sp.get('next') ?? '/la-so/ho-so', label: 'Quay lại' }}>
      <p>Chỉ cần điều bạn biết chắc. Dữ liệu chỉ lưu trên thiết bị này.</p>
    </PageHead>
  )

  if (step === 'review' && resolved) {
    const offset = zoneOffsetMinutes(resolved.timeZone, resolved.solar.y, resolved.solar.m, resolved.solar.d, resolved.hour ?? 12, resolved.minute ?? 0)
    const tuvi = tuviReadiness(draftProfile)
    return (
      <>
        {head}
        <Stepper step="review" />
        <div className="panel stack">
          <dl className="kv">
            <dt>Tên hiển thị</dt><dd>{d.name || '(không đặt tên)'}</dd>
            <dt>Dương lịch</dt><dd>{resolved.solar.d}/{resolved.solar.m}/{resolved.solar.y}</dd>
            <dt>Âm lịch (VN)</dt><dd>{resolved.lunar.d}/{resolved.lunar.m}{resolved.lunar.leap ? ' (nhuận)' : ''}/{resolved.lunar.y} — năm {resolved.yearCanChi}</dd>
            <dt>Giờ sinh</dt><dd>{resolved.timeLabel}</dd>
            <dt>Nơi sinh</dt><dd>{resolved.placeName} · {resolved.timeZone} ({formatOffset(offset)})</dd>
            <dt>Giới tính</dt><dd>{d.sex === 'male' ? 'Nam' : d.sex === 'female' ? 'Nữ' : 'Không cung cấp'}</dd>
            {d.trueSolarTime && (<><dt>Giờ mặt trời thực</dt><dd>Có hiệu chỉnh (Bát Tự)</dd></>)}
          </dl>
          {resolved.timeZone === 'Asia/Ho_Chi_Minh' && offset !== 420 && (
            <Notice>Theo cơ sở dữ liệu múi giờ, thời điểm này nơi sinh dùng {formatOffset(offset)} (giờ lịch sử), KimKim đã tính theo đúng độ lệch đó.</Notice>
          )}
          <div>
            <b>Có thể tính:</b>
            <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
              <li>Tương hợp theo tuổi — có.</li>
              <li>Bát Tự — {resolved.hour === null ? 'có 3 trụ (thiếu trụ giờ)' : '4 trụ'}{d.sex ? ', có đại vận' : ', chưa có đại vận (cần giới tính)'}.</li>
              <li>Tử Vi — {tuvi.ready ? 'có' : `chưa: ${tuvi.reasons.join(' ')}`}</li>
            </ul>
          </div>
        </div>
        <div className="btn-row" style={{ marginTop: 16 }}>
          <button className="btn btn-secondary" onClick={() => go('date')}><IcEdit /> Sửa lại</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              const saved = saveProfile({ ...d, id: existing?.id })
              try { sessionStorage.removeItem(draftKey) } catch { /* bỏ qua */ }
              toast(existing ? 'Đã cập nhật hồ sơ. Kết quả cũ cần xem lại.' : 'Đã lưu hồ sơ trên thiết bị này.')
              const next = sp.get('next')
              nav(next ? `${next}${next.includes('?') ? '&' : '?'}p=${saved.id}` : '/la-so/ho-so', { replace: true })
            }}
          >
            Lưu hồ sơ
          </button>
        </div>
      </>
    )
  }

  const next = (to: Step, ok: boolean) => (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (ok) go(to)
  }

  if (step === 'date' || (step === 'review' && !resolved)) {
    return (
      <>
        {head}
        <Stepper step="date" />
        <form className="panel stack" noValidate onSubmit={next('time', !dateErr)}>
          <div className="field">
            <span className="field-label">Ngày sinh ghi theo</span>
            <Segmented label="Loại lịch" value={d.calendar} onChange={(v) => set('calendar', v)} options={[{ id: 'solar', label: 'Dương lịch' }, { id: 'lunar', label: 'Âm lịch' }]} />
          </div>
          <div className="row-3">
            {numInput('d', 'Ngày', 1, 31)}
            {numInput('m', 'Tháng', 1, 12)}
            {numInput('y', 'Năm', 1900, 2100)}
          </div>
          {touched && dateErr && <div className="err small" role="alert" style={{ color: 'var(--son-deep)', fontWeight: 600 }}>{dateErr}</div>}
          {d.calendar === 'lunar' && (
            <label className="check">
              <input type="checkbox" checked={d.lunarLeap} onChange={(e) => set('lunarLeap', e.target.checked)} />
              <span>Tháng nhuận <span className="small muted" style={{ display: 'block' }}>Chỉ đánh dấu nếu giấy tờ ghi rõ "tháng nhuận".</span></span>
            </label>
          )}
          <div className="field">
            <label htmlFor="f-name">Tên gọi <span className="muted small">(không bắt buộc)</span></label>
            <input id="f-name" className="input" maxLength={40} value={d.name} onChange={(e) => set('name', e.target.value)} placeholder="Ví dụ: Tôi, Mẹ, Lan" />
            <span className="hint">Tên chỉ hiển thị trên máy bạn, mặc định bị ẩn khi chia sẻ ảnh và không gửi cho KimKim AI.</span>
          </div>
          <div className="btn-row"><button type="submit" className="btn btn-primary">Tiếp: giờ sinh</button></div>
        </form>
      </>
    )
  }

  if (step === 'time') {
    return (
      <>
        {head}
        <Stepper step="time" />
        <form className="panel stack" noValidate onSubmit={next('more', !timeErr)}>
        <div className="field">
          <span className="field-label">Giờ sinh</span>
          <Segmented<TimeMode> label="Giờ sinh" value={d.timeMode} onChange={(v) => set('timeMode', v)} options={[{ id: 'exact', label: 'Biết giờ' }, { id: 'approx', label: 'Ước lượng' }, { id: 'unknown', label: 'Không rõ giờ sinh' }]} />
          {d.timeMode === 'exact' && (
            <input className="input" type="time" aria-label="Giờ phút sinh" value={d.hour !== undefined ? `${String(d.hour).padStart(2, '0')}:${String(d.minute ?? 0).padStart(2, '0')}` : ''}
              onChange={(e) => { const [h, mi] = e.target.value.split(':').map(Number); setD((x) => ({ ...x, hour: h, minute: mi })) }} />
          )}
          {d.timeMode === 'approx' && (
            <select className="input" aria-label="Khung giờ ước lượng" value={d.approxBranch ?? ''} onChange={(e) => set('approxBranch', Number(e.target.value))}>
              <option value="" disabled>— Chọn khung giờ —</option>
              {APPROX_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          )}
          {d.timeMode === 'unknown' && <span className="hint">Không sao. KimKim không tự giả định giờ (ví dụ 12:00): Bát Tự tính 3 trụ và tuổi khởi vận hiển thị dạng khoảng; Tử Vi cần ít nhất khung giờ ước lượng.</span>}
          {touched && errors.time && <span className="err">{errors.time}</span>}
        </div>
        <div className="field">
          <label htmlFor="f-place">Nơi sinh (để xác định múi giờ)</label>
          <select id="f-place" className="input" value={d.placeId} onChange={(e) => set('placeId', e.target.value)}>
            {PLACES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            <option value="other">Nơi khác…</option>
          </select>
          {d.placeId === 'other' && (
            <div className="row-2">
              <div className="field">
                <label htmlFor="f-tz">Múi giờ</label>
                <select id="f-tz" className="input" value={d.customTimeZone ?? ''} onChange={(e) => set('customTimeZone', e.target.value)} aria-invalid={touched && !!errors.tz}>
                  <option value="" disabled>— Chọn —</option>
                  {ZONES.map((z) => <option key={z}>{z}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-lon">Kinh độ (nếu biết)</label>
                <input id="f-lon" className="input" type="number" step="0.01" value={d.customLongitude ?? ''} onChange={(e) => set('customLongitude', e.target.value === '' ? undefined : parseFloat(e.target.value))} />
              </div>
              <div className="field">
                <label htmlFor="f-lat">Vĩ độ (cho cung nhà chiêm tinh)</label>
                <input id="f-lat" className="input" type="number" step="0.01" min={-90} max={90} value={d.customLatitude ?? ''} onChange={(e) => set('customLatitude', e.target.value === '' ? undefined : parseFloat(e.target.value))} />
              </div>
            </div>
          )}
          {touched && (errors.tz || errors.lon) && <span className="err">{errors.tz || errors.lon}</span>}
        </div>
          <div className="btn-row">
            <button type="button" className="btn btn-secondary" onClick={() => go('date')}>Quay lại</button>
            <button type="submit" className="btn btn-primary">Tiếp</button>
          </div>
        </form>
      </>
    )
  }

  return (
    <>
      {head}
      <Stepper step="more" />
      <form className="panel stack" noValidate onSubmit={next('review', valid)}>
        <div className="field">
          <label htmlFor="f-sex">Giới tính theo quy ước truyền thống <span className="muted small">(không bắt buộc)</span></label>
          <select id="f-sex" className="input" value={d.sex ?? ''} onChange={(e) => set('sex', (e.target.value || undefined) as Draft['sex'])}>
            <option value="">Không cung cấp</option>
            <option value="female">Nữ</option>
            <option value="male">Nam</option>
          </select>
          <span className="hint">Chỉ dùng cho phép tính cần đến: chiều đại vận Bát Tự và lá số Tử Vi (an đại hạn). Không dùng ở chỗ khác.</span>
        </div>
        <label className="check">
          <input type="checkbox" checked={!!d.trueSolarTime} onChange={(e) => set('trueSolarTime', e.target.checked)} disabled={d.timeMode === 'unknown'} />
          <span>
            Hiệu chỉnh giờ mặt trời thực cho Bát Tự
            <span className="small muted" style={{ display: 'block' }}>Một số thầy Tử Bình đổi giờ đồng hồ sang giờ mặt trời theo kinh độ nơi sinh. Mặc định tắt.</span>
          </span>
        </label>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={() => go('time')}>Quay lại</button>
          <button type="submit" className="btn btn-primary">Tiếp: xem lại</button>
        </div>
        {touched && !valid && <p className="small" role="alert" style={{ color: 'var(--son-deep)' }}>Còn thông tin chưa hợp lệ ở bước trước: {Object.values(errors).join(' ')}</p>}
      </form>
      <p className="small muted" style={{ marginTop: 12 }}>Ngày sinh âm lịch có giờ Tý muộn (23:00–23:59): nhập ngày theo tờ lịch của buổi tối hôm đó; KimKim tự áp quy ước đổi ngày lúc 23 giờ. Năm sinh trước {thisYear - 100} vẫn tính được nhưng múi giờ lịch sử có thể kém chính xác.</p>
    </>
  )
}
