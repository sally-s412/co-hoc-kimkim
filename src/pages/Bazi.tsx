import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Disclosure, KimKimExplains, MethodBox, Notice, PageHead, Segmented, useToast } from '../design-system/ui'
import { IcSave, IcShare } from '../design-system/icons'
import { ProfilePicker } from './Profiles'
import { baziFor, getProfile, profileLabel, resolveProfile } from '../profiles/profiles'
import { BAZI_METHOD, type Pillar } from '../engines/bazi'
import { ELEMENTS, type Element } from '../engines/canchi'
import { formatOffset } from '../engines/tz'
import { DAY_MASTER_TEXT, ELEMENT_TEXT, TEN_GOD_TEXT } from '../content/general'
import { addEntry } from '../journal/journal'
import { ShareSheet } from '../sharing/share'

const EL_CLASS: Record<Element, string> = { 'Mộc': 'moc', 'Hỏa': 'hoa', 'Thổ': 'tho', 'Kim': 'kim', 'Thủy': 'thuy' }
const pad = (n: number) => String(n).padStart(2, '0')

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
        <div className="pillar-missing">Chưa rõ giờ sinh</div>
      )}
    </div>
  )
}

export default function BaziPage() {
  const [sp, setSp] = useSearchParams()
  const pid = sp.get('p') ?? undefined
  const profile = getProfile(pid)
  const [boundary, setBoundary] = useState<'23' | '00'>('23')
  const [share, setShare] = useState(false)
  const toast = useToast()
  const res = useMemo(() => (profile ? baziFor(profile, boundary) : null), [profile, boundary])

  const head = (
    <PageHead title="Bát Tự · Tứ Trụ" eyebrow="Lá số" back={{ to: '/la-so', label: 'Lá số' }}>
      <p>Tám chữ Can Chi của năm, tháng, ngày, giờ sinh — tính theo tiết khí thiên văn.</p>
    </PageHead>
  )
  const picker = <ProfilePicker label="Hồ sơ" value={pid} onChange={(id) => setSp({ p: id })} returnTo="/la-so/bat-tu" />
  if (!profile) return <>{head}<div className="panel">{picker}</div></>
  const r = resolveProfile(profile)
  if (!res || !r.ok) return <>{head}<div className="panel stack">{picker}<Notice tone="son">{r.error ?? 'Không tính được.'}</Notice></div></>

  const dm = res.dayMaster
  const dmt = DAY_MASTER_TEXT[dm.name]
  const maxCount = Math.max(...ELEMENTS.map((e) => res.elementCounts[e]), 1)
  const missing = ELEMENTS.filter((e) => res.elementCounts[e] === 0)
  const el = res.meta.effectiveLocal

  return (
    <>
      {head}
      <div className="panel stack" style={{ marginBottom: 16 }}>
        {picker}
        {res.warnings.map((w) => <Notice key={w}>{w}</Notice>)}
      </div>

      <section className="panel reading" aria-labelledby="bz-sum">
        <div className="eyebrow">Tóm tắt cho người mới</div>
        <h2 id="bz-sum">Nhật chủ {dm.name} {dm.element} — hình ảnh "{dmt.image}"</h2>
        <p>{dmt.text}</p>
        <p className="small muted">Sinh vào tháng {res.month.branchName} (mùa {res.seasonState.season}): nhật chủ ở trạng thái <b>{res.seasonState.state}</b> — {res.seasonState.explain} Đây chỉ là một yếu tố, chưa phải kết luận mạnh/yếu của cả lá số.</p>
      </section>

      <section aria-labelledby="bz-pillars" style={{ marginTop: 16 }}>
        <h2 id="bz-pillars" className="sr-only">Bốn trụ</h2>
        <div className="pillars">
          <PillarCol title="Giờ" p={res.hour} />
          <PillarCol title="Ngày" p={res.day} isDay />
          <PillarCol title="Tháng" p={res.month} />
          <PillarCol title="Năm" p={res.year} />
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>Đọc từ phải sang trái theo lối truyền thống: Năm → Tháng → Ngày → Giờ. Dòng nhỏ dưới mỗi chi là tàng can và thập thần.</p>
      </section>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <section className="panel" aria-labelledby="bz-el">
          <h2 id="bz-el" style={{ fontSize: '1.2rem' }}>Ngũ hành lộ ra (đếm thô)</h2>
          <div className="el-bars">
            {ELEMENTS.map((e) => (
              <div key={e} className="el-bar">
                <span>{e}</span>
                <span className="el-track"><span className={`el-fill el-${EL_CLASS[e]}`} style={{ width: `${(res.elementCounts[e] / maxCount) * 100}%` }} /></span>
                <b>{res.elementCounts[e]}</b>
              </div>
            ))}
          </div>
          <p className="small muted">Cách tính: mỗi thiên can và địa chi lộ ra trên {res.countedChars / 2} trụ được đếm 1 lần theo hành chính ({res.countedChars} ký tự). Không tính tàng can, không tính trọng số mùa. Vì vậy đây <b>không</b> phải phân tích vượng suy hay Dụng thần.</p>
          {missing.length > 0 && <p className="small">Hành không lộ ra: {missing.join(', ')}. Điều đó không có nghĩa là "thiếu" theo nghĩa xấu.</p>}
        </section>
        <section className="panel" aria-labelledby="bz-luck">
          <h2 id="bz-luck" style={{ fontSize: '1.2rem' }}>Đại vận</h2>
          {res.luck ? (
            <>
              <p className="small muted">Đi {res.luck.direction}, khởi vận khoảng {res.luck.startAgeYears} tuổi {res.luck.startAgeMonths} tháng (quy ước 3 ngày = 1 năm).</p>
              <div className="luck-row">
                {res.luck.pillars.map((l) => <div key={l.label} className="luck"><small>{l.startAge}</small><b>{l.label}</b></div>)}
              </div>
            </>
          ) : (
            <p className="muted">Cần thông tin giới tính theo quy ước truyền thống để xác định chiều đại vận. {!profile.sample && <Link to={`/la-so/ho-so/${profile.id}/sua?next=${encodeURIComponent('/la-so/bat-tu')}`}>Bổ sung hồ sơ</Link>}</p>
          )}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <Disclosure title="Thập thần là gì?">
          <ul className="small">{Object.entries(TEN_GOD_TEXT).map(([k, v]) => <li key={k}><b>{k}</b>: {v}</li>)}</ul>
        </Disclosure>
        <Disclosure title="Ngũ hành nói gì?">
          <ul className="small">{Object.entries(ELEMENT_TEXT).map(([k, v]) => <li key={k}><b>{k}</b>: {v}</li>)}</ul>
        </Disclosure>
        <Disclosure title="Chi tiết kỹ thuật">
          <dl className="kv small">
            <dt>Múi giờ</dt><dd>{r.timeZone} ({formatOffset(res.meta.offsetMinutes)})</dd>
            <dt>Giờ dùng tính trụ ngày/giờ</dt><dd>{el.hour === null ? 'Không rõ giờ' : `${el.day}/${el.month}/${el.year} ${pad(el.hour)}:${pad(el.minute!)}`}{res.meta.trueSolarApplied ? ' (giờ mặt trời thực)' : ''}</dd>
            <dt>Kinh độ Mặt Trời</dt><dd>{res.meta.sunLongitude.toFixed(2)}° · trong tiết {res.meta.solarTerm}</dd>
            <dt>Tiết trước</dt><dd>{res.meta.prevJie.name}: {res.meta.prevJie.local.day}/{res.meta.prevJie.local.month}/{res.meta.prevJie.local.year} {pad(res.meta.prevJie.local.hour)}:{pad(res.meta.prevJie.local.minute)}</dd>
            <dt>Tiết sau</dt><dd>{res.meta.nextJie.name}: {res.meta.nextJie.local.day}/{res.meta.nextJie.local.month}/{res.meta.nextJie.local.year} {pad(res.meta.nextJie.local.hour)}:{pad(res.meta.nextJie.local.minute)}</dd>
          </dl>
          <div className="field" style={{ marginTop: 12 }}>
            <span className="field-label">Đổi ngày lúc</span>
            <Segmented label="Thời điểm đổi ngày" value={boundary} onChange={setBoundary} options={[{ id: '23', label: '23:00 (đầu giờ Tý)' }, { id: '00', label: '00:00 (nửa đêm)' }]} />
            <span className="hint">Chỉ ảnh hưởng người sinh 23:00–23:59. Các trường phái Tử Bình khác nhau ở điểm này.</span>
          </div>
        </Disclosure>
        <Disclosure title="Phương pháp & quy ước">
          <MethodBox method={BAZI_METHOD} extra={[
            'Trụ năm đổi tại Lập Xuân (Mặt Trời 315°), không đổi tại Tết âm lịch.',
            'Trụ tháng đổi tại 12 tiết (Lập Xuân, Kinh Trập, Thanh Minh…).',
            'Múi giờ theo cơ sở dữ liệu IANA, có tính giờ lịch sử (vd. miền Nam dùng UTC+8 trong giai đoạn 1959–1975).',
            'Hiệu chỉnh giờ mặt trời thực (tuỳ chọn trong hồ sơ): cộng 4 phút/độ kinh độ và phương trình thời gian.',
            'Chưa đưa ra Dụng thần, thần sát hay luận đoán theo năm.',
          ]} />
        </Disclosure>
      </section>

      <KimKimExplains
        explain={{
          simple: `Bát Tự xem bạn như hành ${dm.element} — cụ thể là "${dmt.image}". Bốn trụ còn lại là môi trường xung quanh: có hành nuôi dưỡng, có hành thử thách.`,
          terms: [
            { term: 'Nhật chủ', plain: 'Can của ngày sinh, đại diện cho chính bạn.' },
            { term: 'Tàng can', plain: 'Can ẩn trong địa chi, cho biết những lớp năng lượng phía dưới.' },
            { term: 'Nguyệt lệnh', plain: 'Chi của tháng sinh — mùa bạn sinh ra, ảnh hưởng lớn nhất tới độ mạnh yếu của các hành.' },
          ],
          why: `Ngày sinh ${r.solar.d}/${r.solar.m}/${r.solar.y} có can chi ngày ${res.day.label}. Thời điểm sinh nằm sau tiết ${res.meta.prevJie.name}, nên thuộc tháng ${res.month.label}${res.year.label ? `, năm ${res.year.label}` : ''}.`,
          reflect: 'Hình ảnh nhật chủ của bạn gợi điểm mạnh nào bạn đang dùng tốt, và điểm nào đang bị dùng quá mức?',
        }}
      />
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
