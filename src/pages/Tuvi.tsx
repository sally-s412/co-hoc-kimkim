import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHead, Notice, Segmented, Sheet, KimKimExplains, MethodBox, Disclosure, useToast } from '../design-system/ui'
import { IcEdit, IcSave, IcShare } from '../design-system/icons'
import { ProfilePicker } from './Profiles'
import { getProfile, resolveProfile, tuviReadiness, profileLabel } from '../profiles/profiles'
import { tuviFor } from '../profiles/tuviFor'
import { TUVI_METHOD, type TuviChart, type TuviPalace } from '../engines/tuvi'
import { BRIGHTNESS_TEXT, MAJOR_STAR_TEXT, MINOR_STAR_TEXT, MUTAGEN_TEXT, PALACE_TEXT, TOPICS } from '../content/tuvi'
import { napAm, STEMS, BRANCHES } from '../engines/canchi'
import { addEntry } from '../journal/journal'
import { ShareSheet } from '../sharing/share'

const POS: Record<number, [number, number]> = {
  5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4],
  4: [2, 1], 9: [2, 4],
  3: [3, 1], 10: [3, 4],
  2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4],
}

function StarChip({ s }: { s: { name: string; brightness?: string; mutagen?: string } }) {
  return (
    <span className="star">
      {s.name}
      {s.brightness && <small> ({s.brightness})</small>}
      {s.mutagen && <em className={`mut mut-${s.mutagen}`}>{s.mutagen}</em>}
    </span>
  )
}

function palaceReading(p: TuviPalace): string {
  if (!p.major.length) return 'Cung không có chính tinh (vô chính diệu) — theo phép xem truyền thống, cung này mượn sao của cung đối diện để luận, và chịu ảnh hưởng nhiều từ phụ tinh.'
  return p.major.map((s) => `${s.name}: ${MAJOR_STAR_TEXT[s.name] ?? ''}`).join(' ')
}

function PalaceDetail({ p, chart }: { p: TuviPalace; chart: TuviChart }) {
  const opposite = chart.palaces.find((x) => x.branchIndex === (p.branchIndex + 6) % 12)!
  return (
    <div className="stack reading">
      <div className="btn-row">
        <span className="badge">{p.stem} {p.branch}</span>
        {p.isSoul && <span className="badge badge-son">Cung Mệnh</span>}
        {p.isBody && <span className="badge badge-ngoc">Cung Thân</span>}
        <span className="badge badge-dong">Đại hạn {p.decadal[0]}–{p.decadal[1]} tuổi</span>
      </div>
      <p className="lead">{PALACE_TEXT[p.name]?.plain}</p>
      <h3>Chính tinh</h3>
      {p.major.length ? (
        <ul>
          {p.major.map((s) => (
            <li key={s.name}>
              <b>{s.name}</b> — {MAJOR_STAR_TEXT[s.name]}
              {s.brightness && <div className="small muted">{BRIGHTNESS_TEXT[s.brightness] ?? s.brightness}</div>}
              {s.mutagen && <div className="small muted">{MUTAGEN_TEXT[s.mutagen]}</div>}
            </li>
          ))}
        </ul>
      ) : (
        <p>Vô chính diệu. Tham khảo cung đối diện <b>{opposite.name}</b> ({opposite.major.map((s) => s.name).join(', ') || 'cũng không có chính tinh'}).</p>
      )}
      {p.minor.length > 0 && (
        <>
          <h3>Phụ tinh</h3>
          <ul>
            {p.minor.map((s) => <li key={s.name}><b>{s.name}</b>{s.mutagen ? ` (Hoá ${s.mutagen})` : ''}{MINOR_STAR_TEXT[s.name] ? ` — ${MINOR_STAR_TEXT[s.name]}` : ''}</li>)}
          </ul>
        </>
      )}
      <Disclosure title={`Tạp tinh (${p.adjective.length}) & vòng Trường Sinh`}>
        <p className="small">{p.adjective.map((s) => s.name).join(', ') || 'Không có'}. Trường Sinh: {p.changsheng}.</p>
        <p className="small muted">KimKim chưa có diễn giải riêng cho từng tạp tinh; danh sách lấy trực tiếp từ engine.</p>
      </Disclosure>
      <h3>Câu hỏi để ngẫm</h3>
      <p>{PALACE_TEXT[p.name]?.asks}</p>
    </div>
  )
}

export default function TuviPage() {
  const [sp, setSp] = useSearchParams()
  const pid = sp.get('p') ?? undefined
  const profile = getProfile(pid)
  const [view, setView] = useState<'chart' | 'list' | 'topic' | 'period'>('chart')
  const [topic, setTopic] = useState(TOPICS[0].id)
  const [open, setOpen] = useState<TuviPalace | null>(null)
  const [share, setShare] = useState(false)
  const toast = useToast()

  const ready = profile ? tuviReadiness(profile) : null
  const outcome = useMemo(() => (profile && ready?.ready ? tuviFor(profile) : null), [profile, ready?.ready])

  const head = (
    <PageHead title="Lá số Tử Vi" eyebrow="Lá số" back={{ to: '/la-so', label: 'Lá số' }}>
      <p>Lá số 12 cung lập từ ngày giờ sinh âm lịch. Đọc như một tấm bản đồ để hiểu mình, không phải bản án định sẵn.</p>
    </PageHead>
  )
  const picker = <ProfilePicker label="Hồ sơ" value={pid} onChange={(id) => setSp({ p: id })} returnTo="/la-so/tu-vi" />

  if (!profile) return <>{head}<div className="panel">{picker}</div></>
  if (ready && !ready.ready) {
    return (
      <>
        {head}
        <div className="panel stack">
          {picker}
          <Notice tone="son">
            <p><b>Chưa thể lập lá số Tử Vi cho hồ sơ này.</b></p>
            <ul style={{ margin: 0, paddingLeft: 18 }}>{ready.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          </Notice>
          {!profile.sample && <Link className="btn btn-secondary" to={`/la-so/ho-so/${profile.id}/sua?next=${encodeURIComponent('/la-so/tu-vi')}`}><IcEdit /> Bổ sung hồ sơ</Link>}
          <p className="small muted">Bạn vẫn có thể xem <Link to={`/la-so/bat-tu?p=${profile.id}`}>Bát Tự</Link> (3 trụ) hoặc <Link to="/la-so/tuong-hop">tương hợp theo tuổi</Link>.</p>
        </div>
      </>
    )
  }
  if (!outcome || !outcome.ok) {
    return <>{head}<div className="panel stack">{picker}<Notice tone="son">{outcome && !outcome.ok ? outcome.reason : 'Không lập được lá số.'}</Notice></div></>
  }

  const chart = outcome.chart
  const r = resolveProfile(profile)
  const soul = chart.palaces.find((p) => p.isSoul)!
  const body = chart.palaces.find((p) => p.isBody)!
  const yS = STEMS.indexOf(chart.chineseDate.split(' ')[0] as (typeof STEMS)[number])
  const yB = BRANCHES.indexOf(chart.chineseDate.split(' ')[1] as (typeof BRANCHES)[number])
  const banMenh = yS >= 0 && yB >= 0 ? napAm(yS, yB) : null
  const sorted = [...chart.palaces].sort((a, b) => a.index - b.index)
  const summaryLine = soul.major.length ? `Cung Mệnh tại ${soul.branch} có ${soul.major.map((s) => s.name).join(' – ')}.` : `Cung Mệnh tại ${soul.branch} vô chính diệu.`
  const T = TOPICS.find((t) => t.id === topic)!

  return (
    <>
      {head}
      <div className="panel stack" style={{ marginBottom: 16 }}>
        {picker}
        {profile.timeMode === 'approx' && <Notice>Giờ sinh là ước lượng (khung giờ {r.timeLabel.replace('Khoảng giờ ', '')}). Nếu giờ thật khác canh giờ, cung Mệnh và toàn bộ lá số sẽ khác.</Notice>}
      </div>

      <section className="panel reading" aria-labelledby="tv-sum">
        <div className="eyebrow">Tóm tắt cho người mới</div>
        <h2 id="tv-sum">{summaryLine}</h2>
        <p>{palaceReading(soul)}</p>
        <dl className="kv small">
          <dt>Cung Thân</dt><dd>{body.name} ({body.branch}) — nơi bạn dồn sức nhiều, thường rõ hơn từ trung niên.</dd>
          <dt>Cục</dt><dd>{chart.fiveElementsClass}</dd>
          {banMenh && (<><dt>Bản mệnh (nạp âm năm)</dt><dd>{banMenh.name}</dd></>)}
          <dt>Mệnh chủ · Thân chủ</dt><dd>{chart.soulStar} · {chart.bodyStar}</dd>
          <dt>Ngày giờ âm</dt><dd>{chart.lunarLabel} · {chart.timeLabel} · {chart.chineseDate}</dd>
        </dl>
      </section>

      <div style={{ margin: '20px 0 12px' }}>
        <Segmented label="Cách xem" value={view} onChange={setView} options={[{ id: 'chart', label: 'Lá số' }, { id: 'list', label: 'Từng cung' }, { id: 'topic', label: 'Theo chủ đề' }, { id: 'period', label: 'Đại hạn' }]} />
      </div>

      {view === 'chart' && (
        <>
          <div className="tv-grid" role="list" aria-label="Lá số 12 cung — chạm vào cung để đọc">
            {chart.palaces.map((p) => {
              const [row, col] = POS[p.branchIndex]
              return (
                <button key={p.branch} role="listitem" className={`tv-cell ${p.isSoul ? 'soul' : ''} ${p.isBody ? 'body' : ''}`} style={{ gridRow: row, gridColumn: col }} onClick={() => setOpen(p)} aria-label={`Cung ${p.name} tại ${p.branch}${p.major.length ? ', chính tinh ' + p.major.map((s) => s.name).join(', ') : ', vô chính diệu'}`}>
                  <span className="tv-name">{p.name}{p.isBody && <span className="tv-than"> · Thân</span>}</span>
                  <span className="tv-stars">{p.major.length ? p.major.map((s) => <StarChip key={s.name} s={s} />) : <span className="tv-empty">Vô chính diệu</span>}</span>
                  <span className="tv-minor">{p.minor.slice(0, 4).map((s) => s.name).join(' · ')}</span>
                  <span className="tv-foot"><span>{p.stem} {p.branch}</span><span>{p.decadal[0]}</span></span>
                </button>
              )
            })}
            <div className="tv-center" style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}>
              <b>{profile.sample ? profile.name : 'Lá số của bạn'}</b>
              <span>{r.yearCanChi}</span>
              <span>{chart.fiveElementsClass}</span>
              <span className="small">Chạm một cung để đọc</span>
            </div>
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>Ô viền son: cung Mệnh. Chữ "Thân": cung Thân. Số góc phải: tuổi bắt đầu đại hạn. Trong ngoặc: độ sáng sao.</p>
        </>
      )}

      {view === 'list' && (
        <div className="stack">
          {sorted.map((p) => (
            <article key={p.branch} className="panel panel-tight">
              <div className="btn-row" style={{ justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0 }}>{p.name} <span className="muted small">· {p.stem} {p.branch}</span></h3>
                <button className="btn btn-ghost btn-sm" onClick={() => setOpen(p)}>Chi tiết</button>
              </div>
              <p className="small muted" style={{ margin: '4px 0' }}>{PALACE_TEXT[p.name]?.plain}</p>
              <div className="tv-stars-line">{p.major.length ? p.major.map((s) => <StarChip key={s.name} s={s} />) : <span className="tv-empty">Vô chính diệu</span>}</div>
            </article>
          ))}
        </div>
      )}

      {view === 'topic' && (
        <div className="stack">
          <div className="chips" role="group" aria-label="Chủ đề">
            {TOPICS.map((t) => <button key={t.id} className="chip" aria-pressed={topic === t.id} onClick={() => setTopic(t.id)}>{t.label}</button>)}
          </div>
          <article className="panel reading">
            <p className="muted">{T.intro}</p>
            {T.palaces.map((name) => {
              const p = chart.palaces.find((x) => x.name === name)!
              return (
                <section key={name}>
                  <h3>{name} <span className="muted small">({p.branch})</span></h3>
                  <p>{palaceReading(p)}</p>
                  {[...p.major, ...p.minor].filter((s) => s.mutagen).map((s) => <p key={s.name} className="small">{s.name}: {MUTAGEN_TEXT[s.mutagen!]}</p>)}
                </section>
              )
            })}
            <p className="small muted">Diễn giải khái quát theo tính chất sao, do KimKim biên soạn. Một lá số cần được đọc tổng thể (tam phương tứ chính, tứ hoá, đại hạn) — phần này chỉ là điểm khởi đầu.</p>
          </article>
        </div>
      )}

      {view === 'period' && (
        <article className="panel">
          <p className="muted">Đại hạn 10 năm do engine iztro tính theo cục và chiều thuận/nghịch (âm dương năm sinh + giới tính). KimKim chưa đưa ra luận đoán từng năm (lưu niên) ở bản thử nghiệm.</p>
          <ul className="list">
            {[...chart.palaces].sort((a, b) => a.decadal[0] - b.decadal[0]).map((p) => (
              <li key={p.branch} className="list-item">
                <span className="li-ico" style={{ fontWeight: 700, fontSize: '.9rem' }}>{p.decadal[0]}</span>
                <span className="li-main">
                  <span className="li-title">{p.decadal[0]}–{p.decadal[1]} tuổi · cung {p.name}</span>
                  <span className="li-sub" style={{ display: 'block' }}>{p.major.map((s) => s.name).join(', ') || 'Vô chính diệu'}</span>
                </span>
              </li>
            ))}
          </ul>
        </article>
      )}

      <KimKimExplains
        explain={{
          simple: `Lá số chia đời sống thành 12 "căn phòng". Phòng trung tâm là cung Mệnh — của bạn nằm ở ${soul.branch}${soul.major.length ? `, có sao ${soul.major.map((s) => s.name).join(' và ')}` : ''}. Mỗi sao giống một tính cách; sáng (Miếu, Vượng) thì dễ phát huy mặt tốt.`,
          terms: [
            { term: 'Cung Mệnh / Thân', plain: 'Mệnh: con người gốc. Thân: nơi bạn dồn sức nhiều trong đời.' },
            { term: 'Cục', plain: `${chart.fiveElementsClass}: xác định từ can chi cung Mệnh, dùng để an sao Tử Vi và tính tuổi bắt đầu đại hạn.` },
            { term: 'Tứ Hoá', plain: 'Lộc, Quyền, Khoa, Kỵ — bốn biến hoá theo can năm sinh, làm nổi bật một số sao.' },
          ],
          why: `Cung Mệnh được an bằng cách đếm từ cung Dần thuận theo tháng sinh âm (${r.lunar.m}) rồi nghịch theo giờ sinh. Các sao được an theo ngày âm ${r.lunar.d}, cục và can năm.`,
          reflect: PALACE_TEXT['Mệnh'].asks,
        }}
      />
      <Disclosure title="Phương pháp, quy ước & giới hạn">
        <MethodBox method={TUVI_METHOD} extra={[...TUVI_METHOD.conventions, 'Ngày âm lịch tính bằng engine Âm lịch Việt Nam của KimKim trước khi đưa vào iztro.', 'Đối chiếu Tử Vi giữa hai người chưa được hỗ trợ vì chưa có phương pháp đủ rõ ràng.']} />
      </Disclosure>
      <div className="action-bar">
        <button className="btn btn-secondary" onClick={() => { addEntry({ kind: 'tuvi', title: `Tử Vi · ${profileLabel(profile)}`, subtitle: summaryLine, link: `/la-so/tu-vi?p=${profile.id}`, profileRefs: [{ id: profile.id, revision: profile.revision }], data: { lines: [{ h: summaryLine, t: palaceReading(soul) }, { h: 'Cục', t: chart.fiveElementsClass }] } }); toast('Đã lưu vào Sổ tay.') }}><IcSave /> Lưu</button>
        <button className="btn btn-secondary" onClick={() => setShare(true)}><IcShare /> Chia sẻ</button>
        <Link className="btn btn-ghost" to="/thuat-ngu">Thuật ngữ</Link>
      </div>
      {open && <Sheet title={`Cung ${open.name}`} onClose={() => setOpen(null)}><PalaceDetail p={open} chart={chart} /></Sheet>}
      {share && (
        <ShareSheet
          onClose={() => setShare(false)}
          content={{
            kind: 'Tử Vi',
            title: soul.major.length ? `Mệnh ${soul.major.map((s) => s.name).join(' – ')}` : 'Mệnh vô chính diệu',
            subtitle: chart.fiveElementsClass,
            body: palaceReading(soul),
            fields: [
              { id: 'name', label: 'Tên', value: profileLabel(profile), private: true },
              { id: 'birth', label: 'Ngày giờ sinh', value: `${r.solar.d}/${r.solar.m}/${r.solar.y} · ${r.timeLabel}`, private: true },
              { id: 'year', label: 'Năm sinh', value: r.yearCanChi, private: true },
              { id: 'body', label: 'Cung Thân', value: `${body.name} (${body.branch})` },
            ],
          }}
        />
      )}
    </>
  )
}
