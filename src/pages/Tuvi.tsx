import { usePrimaryProfile } from '../insight/usePrimary'
import { ChonNgayLink, Takeaway } from '../insight/Takeaway'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Stage, Notice, Segmented, Sheet, MethodBox, Disclosure, SourceTag, useToast, type Explain } from '../design-system/ui'
import { IcEdit, IcSave, IcShare } from '../design-system/icons'
import { ProfileGate, ProfilePill } from './Profiles'
import { getProfile, resolveProfile, tuviReadiness, profileLabel } from '../profiles/profiles'
import { tuviFor } from '../profiles/tuviFor'
import { TUVI_METHOD, type TuviChart, type TuviPalace } from '../engines/tuvi'
import { BRIGHTNESS_TEXT, MAJOR_STAR_TEXT, MINOR_STAR_TEXT, MUTAGEN_TEXT, PALACE_TEXT, TOPICS } from '../content/tuvi'
import { napAm, STEMS, BRANCHES } from '../engines/canchi'
import { addEntry } from '../journal/journal'
import { ShareSheet } from '../sharing/share'
import { useAssistantScreen } from '../ai/assistant'
import { AskKimKim } from '../ai/AssistantPanel'

const POS: Record<number, [number, number]> = {
  5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4],
  4: [2, 1], 9: [2, 4],
  3: [3, 1], 10: [3, 4],
  2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4],
}
const RETURN = '/la-so/tu-vi'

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
    <div className="stack-sm reading">
      <div className="btn-row">
        <span className="badge">{p.stem} {p.branch}</span>
        {p.isSoul && <span className="badge badge-son">Cung Mệnh</span>}
        {p.isBody && <span className="badge badge-ngoc">Cung Thân</span>}
        <span className="badge badge-dong">Đại hạn {p.decadal[0]}–{p.decadal[1]} tuổi</span>
      </div>
      <p className="lead" style={{ marginBottom: 4 }}>{PALACE_TEXT[p.name]?.plain}</p>
      <div className="src-row"><SourceTag kind="calc">Sao: dữ liệu từ bộ an sao</SourceTag><SourceTag kind="curated">Ý nghĩa: KimKim biên soạn</SourceTag></div>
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
      <p className="small muted" style={{ marginTop: 8 }}>Đây là tính chất khái quát của từng sao — chưa phải lời luận cả lá số (cần xét tam phương tứ chính, Tứ Hoá, đại hạn).</p>
      <h3>Câu hỏi để ngẫm</h3>
      <p>{PALACE_TEXT[p.name]?.asks}</p>
    </div>
  )
}

/** Tóm tắt có lý do: mỗi nhận định kèm các yếu tố tính toán dẫn tới nó. */
function summarize(chart: TuviChart) {
  const soul = chart.palaces.find((p) => p.isSoul)!
  const body = chart.palaces.find((p) => p.isBody)!
  const all = chart.palaces.flatMap((p) => [...p.major, ...p.minor].filter((s) => s.mutagen).map((s) => ({ s, p })))
  const loc = all.find((x) => x.s.mutagen === 'Lộc')
  const ky = all.find((x) => x.s.mutagen === 'Kỵ')
  const points: { tone: 'pos' | 'neg' | 'neu'; title: string; text: string; factors: string[] }[] = []
  points.push({
    tone: 'neu',
    title: soul.major.length ? `Mệnh có ${soul.major.map((s) => s.name).join(' – ')}` : 'Mệnh vô chính diệu',
    text: palaceReading(soul),
    factors: [`Cung Mệnh tại ${soul.branch}`, ...soul.major.map((s) => `${s.name}${s.brightness ? ` · ${s.brightness}` : ''}`), ...soul.major.filter((s) => s.mutagen).map((s) => `Hoá ${s.mutagen}`)],
  })
  points.push({
    tone: 'neu',
    title: `Thân cư ${body.name}`,
    text: `${PALACE_TEXT[body.name]?.plain ?? ''} Theo cách đọc truyền thống, đây là mảng bạn dồn sức nhiều, thường rõ hơn từ trung niên.`,
    factors: [`Cung Thân tại ${body.branch}`, `Tháng & giờ sinh âm`],
  })
  if (loc) points.push({ tone: 'pos', title: `Hoá Lộc ở cung ${loc.p.name}`, text: `${MUTAGEN_TEXT['Lộc']} Mảng "${PALACE_TEXT[loc.p.name]?.plain.split(',')[0].toLowerCase() ?? loc.p.name}" là nơi dễ có thuận lợi.`, factors: [`${loc.s.name} hoá Lộc`, `Can năm sinh`] })
  if (ky) points.push({ tone: 'neg', title: `Hoá Kỵ ở cung ${ky.p.name}`, text: `${MUTAGEN_TEXT['Kỵ']} Không phải điềm xấu cố định — là nơi đáng để tâm hơn.`, factors: [`${ky.s.name} hoá Kỵ`, `Can năm sinh`] })
  return { soul, body, points }
}

export default function TuviPage() {
  const [sp, setSp] = useSearchParams()
  const { profile: primary } = usePrimaryProfile()
  const pid = sp.get('p') ?? primary?.id ?? undefined
  const profile = getProfile(pid)
  const [view, setView] = useState<'list' | 'topic' | 'period'>('topic')
  const [topic, setTopic] = useState(TOPICS[0].id)
  const [sel, setSel] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const [share, setShare] = useState(false)
  const toast = useToast()

  const ready = profile ? tuviReadiness(profile) : null
  const outcome = useMemo(() => (profile && ready?.ready ? tuviFor(profile) : null), [profile, ready?.ready])
  const chart = outcome && outcome.ok ? outcome.chart : null
  const sum = chart ? summarize(chart) : null
  const wideScreen = typeof window !== 'undefined' && window.matchMedia('(min-width: 1000px)').matches
  const selected = chart ? (sel ? chart.palaces.find((p) => p.branch === sel) ?? null : wideScreen ? chart.palaces.find((p) => p.isSoul) ?? null : null) : null
  const r = profile ? resolveProfile(profile) : null

  const curated: Explain | undefined = chart && sum && r ? {
    simple: `Lá số chia đời sống thành 12 "căn phòng". Phòng trung tâm là cung Mệnh — ở đây nằm tại ${sum.soul.branch}${sum.soul.major.length ? `, có sao ${sum.soul.major.map((s) => s.name).join(' và ')}` : ''}. Mỗi sao giống một tính cách; sáng (Miếu, Vượng) thì dễ phát huy mặt tốt.`,
    terms: [
      { term: 'Cung Mệnh / Thân', plain: 'Mệnh: con người gốc. Thân: nơi bạn dồn sức nhiều trong đời.' },
      { term: 'Cục', plain: `${chart.fiveElementsClass}: xác định từ can chi cung Mệnh, dùng để an sao Tử Vi và tính tuổi bắt đầu đại hạn.` },
      { term: 'Tứ Hoá', plain: 'Lộc, Quyền, Khoa, Kỵ — bốn biến hoá theo can năm sinh, làm nổi bật một số sao.' },
    ],
    why: `Cung Mệnh được an bằng cách đếm từ cung Dần thuận theo tháng sinh âm (${r.lunar.m}) rồi nghịch theo giờ sinh. Các sao được an theo ngày âm ${chart.lunarLabel}, cục và can năm.`,
    reflect: PALACE_TEXT['Mệnh'].asks,
  } : undefined

  useAssistantScreen(
    profile && chart
      ? {
          screen: 'tuvi',
          title: `Lá số Tử Vi · ${profileLabel(profile)}`,
          profileIds: [profile.id],
          facts: selected ? { selected_palace: `${selected.name} (${selected.branch})` } : {},
          prefetch: [{ name: 'calculate_tuvi', input: { profile_id: profile.id } }],
          suggestions: selected
            ? [`Cung ${selected.name} của lá số này nói gì?`, `Sao trong cung ${selected.name} tương tác với cung đối diện thế nào?`, 'Đại hạn hiện tại nhấn vào cung nào?']
            : ['KimKim giải thích lá số này theo cách dễ hiểu', 'Điểm mạnh và điểm cần để tâm trong lá số là gì?', 'Đọc lá số theo chủ đề công việc'],
          curated,
        }
      : { screen: 'tuvi-setup', title: 'Lá số Tử Vi (chưa chọn hồ sơ)', suggestions: ['Tử Vi cần những thông tin gì?', 'Không rõ giờ sinh thì xem được gì?', 'Tử Vi khác Bát Tự thế nào?'] },
    [profile?.id, profile?.revision, chart ? 1 : 0, sel],
  )

  const stage = (
    <Stage scene="veranda" title="Lá số Tử Vi" eyebrow="Hiểu mình" back={{ to: '/la-so', label: 'Lá số' }}>
      <p>Mười hai cung như một tấm bản đồ để hiểu mình — không phải bản án định sẵn.</p>
    </Stage>
  )

  if (!profile) return <>{stage}<ProfileGate module="lá số Tử Vi" returnTo={RETURN} needTime="required" onPick={(id) => setSp({ p: id })} /></>
  const pill = <ProfilePill profile={profile} onChange={(id) => { setSel(null); setSp({ p: id }) }} returnTo={RETURN} />
  if (ready && !ready.ready) {
    return (
      <>
        {stage}
        <div className="stack">
          {pill}
          <Notice tone="son">
            <p><b>Chưa thể lập lá số Tử Vi cho hồ sơ này.</b></p>
            <ul style={{ margin: 0, paddingLeft: 18 }}>{ready.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
          </Notice>
          {!profile.sample && <Link className="btn btn-secondary" style={{ alignSelf: 'flex-start' }} to={`/la-so/ho-so/${profile.id}/sua?next=${encodeURIComponent(RETURN)}`}><IcEdit /> Bổ sung hồ sơ</Link>}
          <p className="small muted">Bạn vẫn có thể xem <Link to={`/la-so/bat-tu?p=${profile.id}`}>Bát Tự</Link> (3 trụ, không cần giờ) hoặc <Link to="/la-so/tuong-hop">tương hợp theo tuổi</Link>.</p>
        </div>
      </>
    )
  }
  if (!chart || !sum || !r) {
    return <>{stage}<div className="stack">{pill}<Notice tone="son">{outcome && !outcome.ok ? outcome.reason : 'Không lập được lá số.'}</Notice></div></>
  }

  const yS = STEMS.indexOf(chart.chineseDate.split(' ')[0] as (typeof STEMS)[number])
  const yB = BRANCHES.indexOf(chart.chineseDate.split(' ')[1] as (typeof BRANCHES)[number])
  const banMenh = yS >= 0 && yB >= 0 ? napAm(yS, yB) : null
  const sorted = [...chart.palaces].sort((a, b) => a.index - b.index)
  const T = TOPICS.find((t) => t.id === topic)!
  const summaryLine = `${sum.points[0].title}, Thân cư ${sum.body.name}.`
  const pick = (p: TuviPalace) => {
    setSel(p.branch)
    if (!window.matchMedia('(min-width: 1000px)').matches) setSheet(true)
  }

  return (
    <>
      {stage}
      <div className="layers">
        {pill}

        <Takeaway
          title={summaryLine}
          items={sum.points.slice(0, 3).map((pt) => ({ k: `${pt.title}:`, text: pt.text.split(/(?<=\.)\s/)[0] }))}
          actions={<ChonNgayLink profileId={profile.id} />}
        />

        {/* 1. Tóm tắt + lý do */}
        <section className="do-sheet sealed" aria-labelledby="tv-sum">
          <div className="eyebrow">Tóm lược</div>
          <h2 id="tv-sum">{summaryLine}</h2>
          <div className="src-row"><SourceTag kind="calc" /><SourceTag kind="curated">Ý nghĩa sao: KimKim biên soạn</SourceTag></div>
          <ul className="reasons">
            {sum.points.map((pt) => (
              <li key={pt.title} className={pt.tone}>
                <b>{pt.title}</b>
                <span>{pt.text}</span>
                <span className="factors" aria-label="Dựa trên">{pt.factors.map((f) => <span key={f} className="factor">{f}</span>)}</span>
              </li>
            ))}
          </ul>
          <div className="ai-entry">
            <AskKimKim label="KimKim giải thích lá số này" question="Giải thích lá số Tử Vi này cho người mới: điểm nổi bật, vì sao, và điều gì còn chưa chắc." />
            <AskKimKim variant="ghost" label="Đọc theo một chủ đề" question="Đọc lá số này theo chủ đề công việc: các cung liên quan nói gì?" />
          </div>
          <div className="unknowns">
            <h3>Điều lá số này chưa nói được</h3>
            <ul className="small">
              {profile.timeMode === 'approx' && <li>Giờ sinh là khung ước lượng ({r.timeLabel.replace('Khoảng giờ ', '')}); nếu giờ thật khác canh giờ, cung Mệnh và toàn bộ lá số sẽ khác.</li>}
              <li>Ý nghĩa từng sao là tính chất khái quát; một lời luận đầy đủ cần xét tam phương tứ chính, Tứ Hoá và đại hạn cùng lúc.</li>
              <li>Chưa có lưu niên (từng năm). Một số sao phụ và Tứ Hoá năm Canh/Nhâm có thể khác sách Tử Vi Nam phái.</li>
            </ul>
          </div>
        </section>

        {/* 2. Lá số + đọc cung */}
        <section aria-labelledby="tv-chart">
          <h2 id="tv-chart" className="section-title">Lá số 12 cung</h2>
          <div className="tv-layout">
            <div>
              <div className="tv-grid" role="list" aria-label="Lá số 12 cung — chọn một cung để đọc">
                {chart.palaces.map((p) => {
                  const [row, col] = POS[p.branchIndex]
                  return (
                    <button key={p.branch} role="listitem" aria-pressed={sel === p.branch} className={`tv-cell ${p.isSoul ? 'soul' : ''} ${p.isBody ? 'body' : ''} ${sel === p.branch ? 'selected' : ''}`} style={{ gridRow: row, gridColumn: col }} onClick={() => pick(p)} aria-label={`Cung ${p.name} tại ${p.branch}${p.major.length ? ', chính tinh ' + p.major.map((s) => s.name).join(', ') : ', vô chính diệu'}`}>
                      <span className="tv-name">{p.name}{p.isBody && <span className="tv-than"> · Thân</span>}</span>
                      <span className="tv-stars">{p.major.length ? p.major.map((s) => <StarChip key={s.name} s={s} />) : <span className="tv-empty">Vô chính diệu</span>}</span>
                      <span className="tv-minor">{p.minor.slice(0, 4).map((s) => s.name).join(' · ')}</span>
                      <span className="tv-foot"><span>{p.stem} {p.branch}</span><span>{p.decadal[0]}</span></span>
                    </button>
                  )
                })}
                <div className="tv-center" style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}>
                  <b>{profile.sample ? profile.name : 'Lá số của bạn'}</b>
                  <span>{r.yearCanChi} · {chart.fiveElementsClass}</span>
                  {banMenh && <span className="small">Bản mệnh {banMenh.name}</span>}
                  <span className="small">Mệnh chủ {chart.soulStar} · Thân chủ {chart.bodyStar}</span>
                  <span className="small muted">{chart.lunarLabel} ÂL · {chart.timeLabel}</span>
                </div>
              </div>
              <p className="small muted" style={{ marginTop: 8 }}>Viền son: cung Mệnh. "Thân": cung Thân. Số góc phải: tuổi bắt đầu đại hạn. Trong ngoặc: độ sáng sao.</p>
            </div>
            <aside className="tv-side" aria-live="polite">
              <div className="do-sheet">
                {selected ? (
                  <>
                    <h3 style={{ marginTop: 0 }}>Cung {selected.name}</h3>
                    <PalaceDetail p={selected} chart={chart} />
                    <div className="ai-entry"><AskKimKim label="Giải thích cung đang chọn" question={`Giải thích cung ${selected.name} (${selected.branch}) trong lá số này: các sao trong cung, cung đối diện, và cách hiểu thực tế.`} /></div>
                  </>
                ) : (
                  <p className="tv-side-empty">Chọn một cung trên lá số để đọc ý nghĩa, các sao và câu hỏi gợi ngẫm. Gợi ý: bắt đầu từ cung <b>Mệnh</b> ({sum.soul.branch}).</p>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* 3. Đọc tiếp */}
        <section aria-labelledby="tv-more">
          <h2 id="tv-more" className="section-title">Đọc tiếp</h2>
          <div style={{ marginBottom: 12 }}>
            <Segmented label="Cách xem" value={view} onChange={setView} options={[{ id: 'topic', label: 'Theo chủ đề' }, { id: 'list', label: 'Từng cung' }, { id: 'period', label: 'Đại hạn' }]} />
          </div>
          {view === 'list' && (
            <ul className="list">
              {sorted.map((p) => (
                <li key={p.branch}>
                  <button className="list-item" style={{ width: '100%', background: 'none', border: 0, borderBottom: '1px solid var(--line)', textAlign: 'left', font: 'inherit', cursor: 'pointer' }} onClick={() => pick(p)}>
                    <span className="li-main">
                      <span className="li-title">{p.name} <span className="muted small">· {p.stem} {p.branch}</span></span>
                      <span className="li-sub" style={{ display: 'block' }}>{p.major.map((s) => s.name).join(', ') || 'Vô chính diệu'} — {PALACE_TEXT[p.name]?.plain}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {view === 'topic' && (
            <div className="stack">
              <div className="chips" role="group" aria-label="Chủ đề">
                {TOPICS.map((t) => <button key={t.id} className="chip" aria-pressed={topic === t.id} onClick={() => setTopic(t.id)}>{t.label}</button>)}
              </div>
              <article className="do-sheet reading">
                <div className="src-row"><SourceTag kind="curated" /></div>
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
                <p className="small muted">Diễn giải khái quát theo tính chất sao. Một lá số cần được đọc tổng thể — phần này chỉ là điểm khởi đầu.</p>
              </article>
            </div>
          )}
          {view === 'period' && (
            <article className="panel">
              <p className="muted">Đại hạn 10 năm do engine tính theo cục và chiều thuận/nghịch (âm dương năm sinh + giới tính). Chưa có luận đoán từng năm (lưu niên).</p>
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
        </section>

        {/* 4. Phương pháp */}
        <section aria-labelledby="tv-method">
          <h2 id="tv-method" className="section-title">Phương pháp & giới hạn</h2>
          <Disclosure title="Cách KimKim lập lá số này">
            <MethodBox method={TUVI_METHOD} extra={[...TUVI_METHOD.conventions, `Phiên bản lớp chuyển đổi KimKim: ${TUVI_METHOD.adapterVersion}.`, 'Ngày âm lịch tính bằng engine Âm lịch Việt Nam của KimKim trước khi đưa vào iztro.', 'Đối chiếu Tử Vi giữa hai người chưa được hỗ trợ vì chưa có phương pháp đủ rõ ràng.']} />
          </Disclosure>
          <Disclosure title="Thuật ngữ trên lá số">
            <ul className="small">{curated?.terms?.map((t) => <li key={t.term}><b>{t.term}</b>: {t.plain}</li>)}</ul>
            <p className="small">{curated?.why}</p>
          </Disclosure>
        </section>
      </div>

      <div className="action-bar">
        <button className="btn btn-secondary" onClick={() => { addEntry({ kind: 'tuvi', title: `Tử Vi · ${profileLabel(profile)}`, subtitle: summaryLine, link: `/la-so/tu-vi?p=${profile.id}`, profileRefs: [{ id: profile.id, revision: profile.revision }], data: { lines: sum.points.map((p) => ({ h: p.title, t: p.text })) } }); toast('Đã lưu vào Sổ tay.') }}><IcSave /> Lưu</button>
        <button className="btn btn-secondary" onClick={() => setShare(true)}><IcShare /> Chia sẻ</button>
        <Link className="btn btn-ghost" to="/thuat-ngu">Thuật ngữ</Link>
      </div>
      {sheet && selected && <Sheet title={`Cung ${selected.name}`} onClose={() => setSheet(false)}><PalaceDetail p={selected} chart={chart} /><div className="ai-entry"><AskKimKim label="Giải thích cung đang chọn" question={`Giải thích cung ${selected.name} (${selected.branch}) trong lá số này: các sao trong cung, cung đối diện, và cách hiểu thực tế.`} /></div></Sheet>}
      {share && (
        <ShareSheet
          onClose={() => setShare(false)}
          content={{
            kind: 'Tử Vi',
            title: sum.soul.major.length ? `Mệnh ${sum.soul.major.map((s) => s.name).join(' – ')}` : 'Mệnh vô chính diệu',
            subtitle: chart.fiveElementsClass,
            body: palaceReading(sum.soul),
            fields: [
              { id: 'name', label: 'Tên', value: profileLabel(profile), private: true },
              { id: 'birth', label: 'Ngày giờ sinh', value: `${r.solar.d}/${r.solar.m}/${r.solar.y} · ${r.timeLabel}`, private: true },
              { id: 'year', label: 'Năm sinh', value: r.yearCanChi, private: true },
              { id: 'body', label: 'Cung Thân', value: `${sum.body.name} (${sum.body.branch})` },
            ],
          }}
        />
      )}
    </>
  )
}
