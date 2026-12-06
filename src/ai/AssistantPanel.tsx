import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Seal } from '../design-system/art'
import { IcClose, IcSave } from '../design-system/icons'
import { copyText, useToast, type Explain } from '../design-system/ui'
import { SAMPLE_PROFILES, profileLabel, useProfiles } from '../profiles/profiles'
import { addEntry } from '../journal/journal'
import { useAssistant, type Turn } from './assistant'

/** Markdown tối giản và an toàn: **đậm**, gạch đầu dòng, đoạn. Không HTML. */
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (part.startsWith('**') && part.endsWith('**') ? <b key={i}>{part.slice(2, -2)}</b> : part))
}
export function LiteMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, '').split('\n')
  const out: ReactNode[] = []
  let list: string[] = []
  const flush = () => {
    if (list.length) out.push(<ul key={out.length}>{list.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>)
    list = []
  }
  for (const raw of lines) {
    const l = raw.trim()
    if (/^[-•*]\s+/.test(l)) { list.push(l.replace(/^[-•*]\s+/, '')); continue }
    flush()
    if (!l) continue
    const head = /^\*\*([^*]{2,40})\*\*\s*[—:-]?\s*(.*)$/.exec(l)
    if (head && ['Tóm lại', 'Dữ kiện', 'Giải thích', 'Gợi ý'].some((h) => head[1].startsWith(h))) {
      out.push(<h4 key={out.length} className="ai-sec">{head[1]}</h4>)
      if (head[2]) out.push(<p key={out.length}>{inline(head[2])}</p>)
    } else if (/^#{1,4}\s/.test(l)) {
      out.push(<h4 key={out.length} className="ai-sec">{l.replace(/^#+\s/, '')}</h4>)
    } else out.push(<p key={out.length}>{inline(l)}</p>)
  }
  flush()
  return <>{out}</>
}

function CuratedFallback({ curated, reason }: { curated?: Explain; reason: string }) {
  return (
    <div className="ai-fallback">
      <p className="small">{reason}</p>
      {curated ? (
        <article className="ai-answer curated">
          <div className="src-tag src-curated">Nội dung KimKim biên soạn</div>
          {curated.simple && <p>{curated.simple}</p>}
          {curated.why && (<><h4 className="ai-sec">Vì sao có kết quả này</h4><p>{curated.why}</p></>)}
          {curated.terms?.length ? (<><h4 className="ai-sec">Thuật ngữ</h4><ul>{curated.terms.map((t) => <li key={t.term}><b>{t.term}</b>: {t.plain}</li>)}</ul></>) : null}
          {curated.reflect && (<><h4 className="ai-sec">Suy ngẫm</h4><p>{curated.reflect}</p></>)}
        </article>
      ) : (
        <p className="small muted">Mở một lá số, quẻ hoặc ngày cụ thể để xem lời giải thích soạn sẵn cho màn hình đó.</p>
      )}
    </div>
  )
}

function Consent() {
  const { giveConsent, closeAssistant, isDesktop } = useAssistant()
  return (
    <section className="ai-consent" aria-labelledby="ai-consent-h">
      <h3 id="ai-consent-h">Trước khi hỏi KimKim AI</h3>
      <p>KimKim AI dùng một mô hình ngôn ngữ chạy trên máy chủ, không chạy trên điện thoại của bạn. Khi bạn hỏi:</p>
      <ul>
        <li><b>Được gửi đi:</b> câu hỏi bạn gõ, tên màn hình đang xem và kết quả tính toán cần cho câu trả lời.</li>
        <li><b>Hồ sơ ngày sinh</b> chỉ được gửi khi bạn bật chia sẻ cho từng hồ sơ (ngày, giờ, giới tính và lá số tính ra). Tên thật không được gửi — hồ sơ được gọi là "Hồ sơ A, B".</li>
        <li><b>Đi qua:</b> máy chủ KimKim (không lưu nội dung) và <b>Google Gemini API, gói miễn phí</b>. Theo bảng giá của Google, dữ liệu gửi qua gói miễn phí có thể được Google dùng để cải thiện sản phẩm, và có thể được người của Google xem xét theo điều khoản Gemini API. Đừng gõ thông tin bạn không muốn chia sẻ với Google.</li>
        <li><b>Không gửi:</b> các hồ sơ khác, Sổ tay, câu hỏi khi gieo quẻ/xin xăm.</li>
      </ul>
      <p className="small muted">Lời đáp là diễn giải của AI, có thể sai; dữ kiện tính toán luôn lấy từ bộ tính của KimKim. Bạn có thể tắt đồng ý ở trang Giới thiệu.</p>
      <div className="btn-row">
        <button className="btn btn-primary" onClick={giveConsent}>Đồng ý và tiếp tục</button>
        <button className="btn btn-ghost" onClick={() => (isDesktop ? closeAssistant() : window.history.length > 1 ? window.history.back() : (window.location.hash = '#/'))}>Để sau</button>
      </div>
    </section>
  )
}

function ShareRow() {
  const { screen, shared, toggleShare } = useAssistant()
  const [mine] = useProfiles()
  const [more, setMore] = useState(false)
  const all = [...mine, ...SAMPLE_PROFILES]
  const relevant = Array.from(new Set([...(screen?.profileIds ?? []), ...shared])).map((id) => all.find((p) => p.id === id)).filter(Boolean) as typeof all
  const others = all.filter((p) => !relevant.includes(p))
  return (
    <div className="ai-share" role="group" aria-label="Hồ sơ chia sẻ với KimKim AI">
      <span className="small muted">Hồ sơ gửi cho AI:</span>
      {relevant.length === 0 && <span className="small">chưa có</span>}
      {relevant.map((p) => (
        <button key={p.id} className="chip chip-sm" aria-pressed={shared.includes(p.id)} onClick={() => toggleShare(p.id)}>
          {shared.includes(p.id) ? '✓ ' : '+ '}{profileLabel(p)}
        </button>
      ))}
      {others.length > 0 && (more ? (
        <select className="input input-sm" aria-label="Chọn thêm hồ sơ" value="" onChange={(e) => { if (e.target.value) toggleShare(e.target.value); setMore(false) }}>
          <option value="">— thêm hồ sơ —</option>
          {others.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
        </select>
      ) : <button className="btn btn-ghost btn-sm" onClick={() => setMore(true)}>Thêm…</button>)}
    </div>
  )
}

function TurnView({ t }: { t: Turn }) {
  const { retry } = useAssistant()
  const toast = useToast()
  return (
    <div className="ai-turn">
      <div className="ai-q"><span className="sr-only">Bạn hỏi: </span>{t.q}</div>
      {t.status === 'pending' && (
        <div className="ai-pending" role="status"><span className="spinner spinner-sm" /> {t.step ?? 'KimKim đang suy nghĩ…'}</div>
      )}
      {t.status === 'error' && t.error && (
        <div className="ai-error" role={t.error.code === 'cancelled' ? undefined : 'alert'}>
          <p>{t.error.message}{t.error.retryAfter ? ` (thử lại sau khoảng ${Math.ceil(t.error.retryAfter / 60)} phút)` : ''}</p>
          {!['not_configured', 'quota_exhausted', 'provider_auth', 'model_unavailable', 'provider_region'].includes(t.error.code) && <button className="btn btn-secondary btn-sm" onClick={() => retry(t.id)}>Thử lại</button>}
        </div>
      )}
      {t.status === 'done' && t.a && (
        <article className="ai-answer" aria-label="Câu trả lời của KimKim AI">
          <div className="src-row">
            <span className="src-tag src-ai">Diễn giải AI</span>
            {t.tools?.filter((x) => x.ok).length ? <span className="src-tag src-calc">Dữ liệu từ {Array.from(new Set(t.tools.filter((x) => x.ok).map((x) => x.label))).join(', ')}</span> : null}
          </div>
          <LiteMarkdown text={t.a} />
          {t.truncated && <p className="small muted">(Câu trả lời bị cắt vì quá dài — hãy hỏi tiếp để đọc phần còn lại.)</p>}
          {t.tools?.some((x) => !x.ok) && <p className="small muted">Một số bước tính không thực hiện được: {t.tools.filter((x) => !x.ok).map((x) => x.error).join(' · ')}</p>}
          <div className="btn-row">
            <button className="btn btn-ghost btn-sm" onClick={async () => toast((await copyText(t.a!)) ? 'Đã chép câu trả lời.' : 'Không chép được.')}>Chép</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { addEntry({ kind: 'note', title: `KimKim AI · ${t.q.slice(0, 60)}`, data: { lines: [{ h: 'Câu hỏi', t: t.q }, { h: 'Diễn giải AI', t: t.a! }] } }); toast('Đã lưu vào Sổ tay.') }}><IcSave /> Lưu vào Sổ tay</button>
          </div>
        </article>
      )}
    </div>
  )
}

export function AssistantPanel({ variant }: { variant: 'panel' | 'page' }) {
  const a = useAssistant()
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const pending = a.turns.some((t) => t.status === 'pending')
  const sc = a.screen
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [a.turns])
  useEffect(() => {
    if (a.draft && a.consented) inputRef.current?.focus()
  }, [a.draft, a.consented])

  const suggestions = sc?.suggestions?.length ? sc.suggestions : ['Hôm nay theo lịch âm có gì đáng chú ý?', 'Tìm ngày khai trương trong tháng tới', 'Tứ Trụ khác Tử Vi ở điểm nào?']
  const ready = a.status === 'ready'

  return (
    <section className={`ai-panel ai-${variant}`} aria-label="KimKim AI">
      <header className="ai-head">
        {variant === 'panel' && <Seal size={36} mood="think" />}
        <div className="ai-head-text">
          {variant === 'panel' && <b>Hỏi KimKim</b>}
          <span className="small muted">{sc?.title ? `Đang xem: ${sc.title}` : 'Trợ lý dùng chung cho mọi mục'}</span>
        </div>
        {a.turns.length > 0 && <button className="btn btn-ghost btn-sm" onClick={a.clear}>Hỏi lại từ đầu</button>}
        {variant === 'panel' && <button className="icon-btn" onClick={a.closeAssistant} aria-label="Đóng KimKim AI"><IcClose /></button>}
      </header>

      {!a.consented ? (
        <Consent />
      ) : (
        <>
          {a.status === 'checking' && <p className="small muted ai-status"><span className="spinner spinner-sm" /> Đang kiểm tra kết nối KimKim AI…</p>}
          {a.status === 'unconfigured' && <CuratedFallback curated={sc?.curated} reason="KimKim AI chưa được kết nối trên bản này. Bạn vẫn đọc được phần giải thích soạn sẵn dưới đây." />}
          {a.status === 'unreachable' && (
            <div className="ai-error" role="alert">
              <p>Không kết nối được máy chủ KimKim AI.</p>
              <button className="btn btn-secondary btn-sm" onClick={a.recheck}>Kiểm tra lại</button>
            </div>
          )}
          {a.status === 'unreachable' && <CuratedFallback curated={sc?.curated} reason="Trong lúc chờ, đây là phần giải thích soạn sẵn:" />}
          {(a.status === 'quota' || a.status === 'unavailable') && (
            <>
              <div className="ai-error" role="status">
                <p>{a.statusNote ?? (a.status === 'quota' ? 'KimKim AI đã hết hạn mức miễn phí lúc này.' : 'KimKim AI tạm thời không dùng được.')}</p>
                <button className="btn btn-secondary btn-sm" onClick={a.recheck}>Thử kết nối lại</button>
              </div>
              <CuratedFallback curated={sc?.curated} reason="Trong lúc này, đây là phần giải thích soạn sẵn (không phải câu trả lời AI):" />
            </>
          )}
          {ready && <ShareRow />}
          <div className="ai-list" ref={listRef} aria-live="polite">
            {a.turns.map((t) => <TurnView key={t.id} t={t} />)}
          </div>
          {ready && (
            <>
              <div className="ai-suggest" role="group" aria-label="Câu hỏi gợi ý">
                {suggestions.slice(0, a.turns.length ? 2 : 4).map((s) => (
                  <button key={s} className="chip chip-sm" onClick={() => a.send(s)} disabled={pending}>{s}</button>
                ))}
              </div>
              <form className="ai-composer" onSubmit={(e) => { e.preventDefault(); a.send(a.draft) }}>
                <label htmlFor={`ai-in-${variant}`} className="sr-only">Câu hỏi cho KimKim</label>
                <textarea
                  id={`ai-in-${variant}`}
                  ref={inputRef}
                  className="input"
                  rows={2}
                  maxLength={1200}
                  value={a.draft}
                  placeholder="Hỏi về màn hình đang xem, hoặc điều bạn đang băn khoăn…"
                  onChange={(e) => a.setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); a.send(a.draft) } }}
                />
                {pending ? (
                  <button type="button" className="btn btn-secondary" onClick={a.cancel}>Huỷ</button>
                ) : (
                  <button type="submit" className="btn btn-primary" disabled={!a.draft.trim()}>Hỏi</button>
                )}
              </form>
              <p className="ai-legal small muted">Diễn giải AI để tham khảo, không phải lời tiên đoán. Dữ kiện lấy từ bộ tính KimKim.</p>
            </>
          )}
        </>
      )}
    </section>
  )
}

/** Nút mở KimKim với câu hỏi soạn sẵn — dùng trong các trang kết quả. */
export function AskKimKim({ question, label, variant = 'secondary' }: { question: string; label: string; variant?: 'secondary' | 'ghost' | 'primary' }) {
  const { openAssistant } = useAssistant()
  return (
    <button className={`btn btn-${variant} ask-kk`} onClick={() => openAssistant(question)}>
      <Seal size={22} mood="think" /> {label}
    </button>
  )
}
