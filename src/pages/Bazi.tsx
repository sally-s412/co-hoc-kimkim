import { usePrimaryProfile } from '../insight/usePrimary'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChonNgayLink, ELEMENT_HINT, Takeaway, friendlyBranches } from '../insight/Takeaway'
import { Disclosure, MethodBox, Notice, Stage, Segmented, SourceTag, useToast, type Explain } from '../design-system/ui'
import { IcSave, IcShare } from '../design-system/icons'
import { ProfileGate, ProfilePill } from './Profiles'
import { baziFor, getProfile, profileLabel, resolveProfile } from '../profiles/profiles'
import { BAZI_METHOD, type AgeYM, type Pillar } from '../engines/bazi'
import { ELEMENTS, type Element } from '../engines/canchi'
import { formatOffset } from '../engines/tz'
import { DAY_MASTER_TEXT, ELEMENT_TEXT, TEN_GOD_TEXT } from '../content/general'
import { addEntry } from '../journal/journal'
import { ShareSheet } from '../sharing/share'
import { useAssistantScreen } from '../ai/assistant'
import { AskKimKim } from '../ai/AssistantPanel'

const EL_CLASS: Record<Element, string> = { 'Mộc': 'moc', 'Hỏa': 'hoa', 'Thổ': 'tho', 'Kim': 'kim', 'Thủy': 'thuy' }
const pad = (n: number) => String(n).padStart(2, '0')
const RETURN = '/la-so/bat-tu'
const ym = (a: AgeYM) => `${a.years} tuổi${a.months ? ` ${a.months} tháng` : ''}`

function PillarCol({ title, p, isDay }: { title: string; p: Pillar | null; isDay?: boolean }) {
  return (
    <div className={`pillar ${isDay ? 'is-day' : ''}`}>
      <div className="pillar-title">{title}</div>
      {p ? (
        <>
          <div className="pillar-god">{isDay ? 'Nhật chủ' : p.tenGod}</div>
          <div className={`pillar-char el-${EL_CLASS[p.stemElement]}`}><b>{p.stemName}</b><small>{p.stemElement}</small></div>
          <div className={`pillar-char el-${EL_CLASS[p.branchElement]}`}><b>{p.branchName}</b><small>{p.branchElement}</small></div>
          <div className="pillar-hidden">{p.hidden.map((h) => <span key={h.name}>{h.name}<small> {h.tenGod}</small></span>)}</div>
          <div className="pillar-napam">{p.napAm}</div>
        </>
      ) : (
        <div className="pillar-missing">Chưa rõ giờ sinh — trụ này để trống</div>
      )}
    </div>
  )
}

export default function BaziPage() {
  const [sp, setSp] = useSearchParams()
  const { profile: primary } = usePrimaryProfile()
  const pid = sp.get('p') ?? primary?.id ?? undefined
  const profile = getProfile(pid)
  const [boundary, setBoundary] = useState<'23' | '00'>('23')
  const [share, setShare] = useState(false)
  const toast = useToast()
  const res = useMemo(() => (profile ? baziFor(profile, boundary) : null), [profile, boundary])
  const r = profile ? resolveProfile(profile) : null
  const dm = res?.dayMaster
  const dmt = dm ? DAY_MASTER_TEXT[dm.name] : null

  const curated: Explain | undefined = res && dm && dmt && r ? {
    simple: `Bát Tự xem bạn như hành ${dm.element} — cụ thể là "${dmt.image}". Ba (hoặc bốn) trụ còn lại là môi trường xung quanh: có hành nuôi dưỡng, có hành thử thách.`,
    terms: [
      { term: 'Nhật chủ', plain: 'Can của ngày sinh, đại diện cho chính bạn.' },
      { term: 'Tàng can', plain: 'Can ẩn trong địa chi — những lớp năng lượng phía dưới.' },
      { term: 'Nguyệt lệnh', plain: 'Chi của tháng sinh — mùa bạn sinh ra, ảnh hưởng lớn tới độ mạnh yếu của các hành.' },
    ],
    why: `Ngày sinh ${r.solar.d}/${r.solar.m}/${r.solar.y} có can chi ngày ${res.day.label}. Thời điểm sinh nằm sau tiết ${res.meta.prevJie.name}, nên thuộc tháng ${res.month.label}, năm ${res.year.label}.`,
    reflect: 'Hình ảnh nhật chủ gợi điểm mạnh nào bạn đang dùng tốt, và điểm nào đang bị dùng quá mức?',
  } : undefined

  useAssistantScreen(
    profile && res
      ? {
          screen: 'bazi',
          title: `Bát Tự · ${profileLabel(profile)}`,
          profileIds: [profile.id],
          facts: { day_boundary: boundary === '23' ? '23:00' : '00:00' },
          prefetch: [{ name: 'calculate_bazi', input: { profile_id: profile.id } }],
          suggestions: ['Đọc Bát Tự này theo chủ đề công việc', 'Nhật chủ và mùa sinh nói gì về cách mình dùng sức?', 'Đại vận hiện tại là gì và nên hiểu thế nào?'],
          curated,
        }
      : { screen: 'bazi-setup', title: 'Bát Tự (chưa chọn hồ sơ)', suggestions: ['Bát Tự cần những thông tin gì?', 'Không rõ giờ sinh thì Bát Tự còn xem được gì?'] },
    [profile?.id, profile?.revision, res ? 1 : 0, boundary],
  )

  const stage = (
    <Stage scene="veranda" title="Bát Tự · Tứ Trụ" eyebrow="Hiểu mình" back={{ to: '/la-so', label: 'Lá số' }}>
      <p>Tám chữ của năm, tháng, ngày, giờ sinh — hiểu tính cách gốc và mùa nào trong đời.</p>
    </Stage>
  )
  if (!profile) return <>{stage}<ProfileGate module="Bát Tự" returnTo={RETURN} needTime="optional" onPick={(id) => setSp({ p: id })} /></>
  const pill = <ProfilePill profile={profile} onChange={(id) => setSp({ p: id })} returnTo={RETURN} />
  if (!res || !r?.ok || !dm || !dmt) return <>{stage}<div className="stack">{pill}<Notice tone="son">{r?.error ?? 'Không tính được.'}</Notice></div></>

  const maxCount = Math.max(...ELEMENTS.map((e) => res.elementCounts[e]), 1)
  const missing = ELEMENTS.filter((e) => res.elementCounts[e] === 0)
  const el = res.meta.effectiveLocal
  const strongest = ELEMENTS.filter((e) => res.elementCounts[e] === maxCount)

  return (
    <>
      {stage}
      <div className="layers">
        {pill}
        {res.warnings.length > 0 && (
          <div className="stack-sm">{res.warnings.map((w) => <Notice key={w}>{w}</Notice>)}</div>
        )}

        <Takeaway
          title={`Bạn là ${dm.name} ${dm.element}: "${dmt.image}"`}
          items={[
            { k: 'Tính cách gốc:', text: dmt.text },
            { k: 'Ngũ hành:', text: <>nhiều <b>{strongest.join(', ')}</b>{missing.length ? <>, thiếu <b>{missing.join(', ')}</b>. Theo quy ước cổ, {missing.map((e) => ELEMENT_HINT[e]).join('; ')} giúp cân bằng.</> : ', đủ cả năm hành.'}</> },
            { k: 'Ngày hợp với bạn:', text: <>ngày {friendlyBranches(res.day.branch).join(', ')} (hợp với nhật chi {res.day.label.split(' ')[1]}). Tránh việc lớn vào ngày xung.</> },
          ]}
          actions={<ChonNgayLink profileId={profile?.id} />}
        />

        {/* 1. Tóm lược */}
        <section className="do-sheet sealed" aria-labelledby="bz-sum">
          <div className="eyebrow">Tóm lược</div>
          <h2 id="bz-sum">Nhật chủ {dm.name} {dm.element} — "{dmt.image}"</h2>
          <div className="src-row"><SourceTag kind="calc" /><SourceTag kind="curated">Hình ảnh nhật chủ: KimKim biên soạn</SourceTag></div>
          <p className="lead">{dmt.text}</p>
          <ul className="reasons">
            <li className="neu"><b>Vì sao là {dm.name} {dm.element}?</b><span className="why">Can của ngày sinh ({res.day.label}) đại diện cho chính bạn.</span><span className="factors"><span className="factor">Ngày {r.solar.d}/{r.solar.m}/{r.solar.y}</span><span className="factor">Đổi ngày lúc {boundary}:00</span></span></li>
            <li className={res.seasonState.state === 'Vượng' || res.seasonState.state === 'Tướng' ? 'pos' : 'neg'}><b>Sinh mùa {res.seasonState.season}: trạng thái {res.seasonState.state}</b><span className="why">{res.seasonState.explain} Đây là một yếu tố — chưa phải kết luận mạnh/yếu của cả lá số.</span><span className="factors"><span className="factor">Tháng {res.month.label}</span><span className="factor">Sau tiết {res.meta.prevJie.name}</span></span></li>
          </ul>
          <div className="ai-entry">
            <AskKimKim label="Đọc Bát Tự theo chủ đề" question="Đọc Bát Tự này theo chủ đề công việc và cách làm việc: dựa trên nhật chủ, mùa sinh và các trụ." />
            <AskKimKim variant="ghost" label="KimKim giải thích thuật ngữ" question="Giải thích các thuật ngữ trên Bát Tự này (nhật chủ, thập thần, tàng can, nạp âm) bằng ví dụ từ chính lá số." />
          </div>
        </section>

        {/* 2. Bốn trụ */}
        <section aria-labelledby="bz-pillars">
          <h2 id="bz-pillars" className="section-title">Bốn trụ</h2>
          <div className="pillars pillars-v2">
            <PillarCol title="Giờ" p={res.hour} />
            <PillarCol title="Ngày" p={res.day} isDay />
            <PillarCol title="Tháng" p={res.month} />
            <PillarCol title="Năm" p={res.year} />
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>Đọc từ phải sang trái theo lối truyền thống: Năm → Tháng → Ngày → Giờ. Dòng nhỏ: tàng can và thập thần; dưới cùng: nạp âm.</p>
        </section>

        {/* 3. Đọc từng lớp */}
        <section aria-labelledby="bz-layers">
          <h2 id="bz-layers" className="section-title">Đọc từng lớp</h2>
          <div className="bz-steps">
            <div className="bz-step">
              <h3>Ngũ hành lộ ra (đếm thô)</h3>
              <div className="el-bars">
                {ELEMENTS.map((e) => (
                  <div key={e} className="el-bar">
                    <span>{e}</span>
                    <span className="el-track"><span className={`el-fill el-${EL_CLASS[e]}`} style={{ width: `${(res.elementCounts[e] / maxCount) * 100}%` }} /></span>
                    <b>{res.elementCounts[e]}</b>
                  </div>
                ))}
              </div>
              <p className="small">Nhiều nhất: {strongest.join(', ')}.{missing.length > 0 && ` Không lộ ra: ${missing.join(', ')} — điều đó không có nghĩa là "thiếu" theo nghĩa xấu.`}</p>
              <p className="small muted">Mỗi can/chi lộ trên {res.countedChars / 2} trụ đếm 1 lần ({res.countedChars} ký tự). Không tính tàng can, không trọng số mùa — nên đây <b>không</b> phải phân tích vượng suy hay Dụng thần.</p>
            </div>
            <div className="bz-step">
              <h3>Đại vận — các "mùa" 10 năm</h3>
              {res.luck ? (
                <>
                  <p className="small">
                    Đi {res.luck.direction}. Khởi vận {res.luck.precise ? <b>{ym(res.luck.startMin)}</b> : <><b>trong khoảng {ym(res.luck.startMin)} – {ym(res.luck.startMax)}</b> (giờ sinh chưa chắc chắn nên chỉ biết khoảng)</>}. Quy ước 3 ngày = 1 năm.
                  </p>
                  <div className="luck-row">
                    {res.luck.pillars.map((l) => (
                      <div key={l.label} className="luck">
                        <small className={l.startAge !== l.startAgeMax ? 'rng' : ''}>{l.startAge === l.startAgeMax ? l.startAge : `${l.startAge}–${l.startAgeMax}`}</small>
                        <b>{l.label}</b>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="muted small">{res.luckUnavailable} {!profile.sample && !profile.sex && <Link to={`/la-so/ho-so/${profile.id}/sua?next=${encodeURIComponent(RETURN)}`}>Bổ sung hồ sơ</Link>}</p>
              )}
            </div>
            <div className="bz-step">
              <h3>Ý nghĩa các ký hiệu</h3>
              <Disclosure title="Thập thần là gì?">
                <ul className="small">{Object.entries(TEN_GOD_TEXT).map(([k, v]) => <li key={k}><b>{k}</b>: {v}</li>)}</ul>
              </Disclosure>
              <Disclosure title="Ngũ hành nói gì?">
                <ul className="small">{Object.entries(ELEMENT_TEXT).map(([k, v]) => <li key={k}><b>{k}</b>: {v}</li>)}</ul>
              </Disclosure>
            </div>
          </div>
        </section>

        {/* 4. Phương pháp */}
        <section aria-labelledby="bz-method">
          <h2 id="bz-method" className="section-title">Phương pháp & giới hạn</h2>
          <Disclosure title="Chi tiết kỹ thuật">
            <dl className="kv small">
              <dt>Múi giờ</dt><dd>{r.timeZone} ({formatOffset(res.meta.offsetMinutes)})</dd>
              <dt>Giờ dùng tính trụ ngày/giờ</dt><dd>{el.hour === null ? 'Không rõ giờ' : `${el.day}/${el.month}/${el.year} ${pad(el.hour)}:${pad(el.minute!)}`}{res.meta.trueSolarApplied ? ' (giờ mặt trời thực)' : ''}</dd>
              <dt>Kinh độ Mặt Trời</dt><dd>{profile.timeMode === 'unknown' ? 'không xác định (không rõ giờ)' : `${res.meta.sunLongitude.toFixed(2)}°`} · trong tiết {res.meta.solarTerm}</dd>
              <dt>Tiết trước</dt><dd>{res.meta.prevJie.name}: {res.meta.prevJie.local.day}/{res.meta.prevJie.local.month}/{res.meta.prevJie.local.year} {pad(res.meta.prevJie.local.hour)}:{pad(res.meta.prevJie.local.minute)}</dd>
              <dt>Tiết sau</dt><dd>{res.meta.nextJie.name}: {res.meta.nextJie.local.day}/{res.meta.nextJie.local.month}/{res.meta.nextJie.local.year} {pad(res.meta.nextJie.local.hour)}:{pad(res.meta.nextJie.local.minute)}</dd>
            </dl>
            <div className="field" style={{ marginTop: 12 }}>
              <span className="field-label">Đổi ngày lúc</span>
              <Segmented label="Thời điểm đổi ngày" value={boundary} onChange={setBoundary} options={[{ id: '23', label: '23:00 (đầu giờ Tý)' }, { id: '00', label: '00:00 (nửa đêm)' }]} />
              <span className="hint">Ảnh hưởng người sinh 23:00–23:59 (và người không rõ giờ). Các trường phái Tử Bình khác nhau ở điểm này.</span>
            </div>
          </Disclosure>
          <Disclosure title="Phương pháp & quy ước">
            <MethodBox method={BAZI_METHOD} extra={[
              'Trụ năm đổi tại Lập Xuân (Mặt Trời 315°), không đổi tại Tết âm lịch.',
              'Trụ tháng đổi tại 12 tiết (Lập Xuân, Kinh Trập, Thanh Minh…).',
              'Múi giờ theo cơ sở dữ liệu IANA, có tính giờ lịch sử (vd. miền Nam dùng UTC+8 giai đoạn 1959–1975).',
              'Không rõ giờ: không có trụ giờ; tuổi khởi vận tính cho cả ngày (00:00–23:59) và hiển thị dạng khoảng; nếu ngày sinh trùng ngày giao tiết thì không hiển thị đại vận.',
              'Chưa đưa ra Dụng thần, thần sát hay luận đoán theo năm.',
            ]} />
          </Disclosure>
        </section>
      </div>

      <div className="action-bar">
        <button className="btn btn-secondary" onClick={() => { addEntry({ kind: 'bazi', title: `Bát Tự · ${profileLabel(profile)}`, subtitle: `${res.year.label} · ${res.month.label} · ${res.day.label} · ${res.hour?.label ?? '—'}`, link: `/la-so/bat-tu?p=${profile.id}`, profileRefs: [{ id: profile.id, revision: profile.revision }], data: { lines: [{ h: `Nhật chủ ${dm.name} ${dm.element}`, t: dmt.text }] } }); toast('Đã lưu vào Sổ tay.') }}><IcSave /> Lưu</button>
        <button className="btn btn-secondary" onClick={() => setShare(true)}><IcShare /> Chia sẻ</button>
      </div>
      {share && (
        <ShareSheet
          onClose={() => setShare(false)}
          content={{
            kind: 'Bát Tự',
            title: `Nhật chủ ${dm.name} ${dm.element}`,
            subtitle: `"${dmt.image}"`,
            body: dmt.text,
            fields: [
              { id: 'pillars', label: 'Tứ trụ', value: `${res.year.label} · ${res.month.label} · ${res.day.label} · ${res.hour?.label ?? '—'}`, private: true },
              { id: 'name', label: 'Tên', value: profileLabel(profile), private: true },
              { id: 'season', label: 'Mùa sinh', value: `${res.seasonState.season} (${res.seasonState.state})` },
            ],
          }}
        />
      )}
    </>
  )
}
