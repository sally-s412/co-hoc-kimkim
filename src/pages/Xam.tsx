import { useRef, useState } from 'react'
import { StickTube } from '../design-system/art'
import { IcSave, IcShare } from '../design-system/icons'
import { Disclosure, KimKimExplains, Notice, PageHead, Stage, useToast } from '../design-system/ui'
import { useAssistantScreen } from '../ai/assistant'
import { TOPIC_FRAMING, XAM, XAM_SET_NAME, XAM_TOPICS } from '../content/xam'
import { useStored } from '../lib/storage'
import { addEntry } from '../journal/journal'
import { ShareSheet } from '../sharing/share'

interface Draw { topic: string; question: string; n: number; at: number }

/** Số ngẫu nhiên đều 0..n-1 bằng crypto (loại bỏ thiên lệch modulo). */
function randomIndex(n: number): number {
  const max = Math.floor(256 / n) * n
  const b = new Uint8Array(1)
  do crypto.getRandomValues(b)
  while (b[0] >= max)
  return b[0] % n
}

export default function XamPage() {
  const [draw, setDraw] = useStored<Draw | null>('xam.current', null)
  const [topic, setTopic] = useState('chung')
  const [question, setQuestion] = useState('')
  const [stage, setStage] = useState<'setup' | 'tube'>('setup')
  const [shaking, setShaking] = useState(false)
  const [share, setShare] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)
  const toast = useToast()
  const startY = useRef<number | null>(null)
  const drawn = draw ? XAM.find((s) => s.n === draw.n) : null
  useAssistantScreen(
    drawn
      ? { screen: 'xam', title: `Xăm số ${drawn.n}`, facts: { xam_number: drawn.n, xam_title: drawn.title, set: 'Bộ xăm KimKim (sáng tác mới, 2026) — không phải xăm đền chùa nào', note: 'Câu hỏi khi xin xăm là riêng tư, không gửi.' }, suggestions: ['Quẻ xăm này gợi mình suy ngẫm điều gì?', 'Xin xăm khác gieo quẻ Kinh Dịch thế nào?'] }
      : { screen: 'xam-setup', title: 'Xin xăm', suggestions: ['Xin xăm KimKim là gì?', 'Nên đặt câu hỏi thế nào?'] },
    [drawn?.n],
  )

  const shake = () => {
    if (shaking) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const n = XAM[randomIndex(XAM.length)].n
    const commit = () => setDraw({ topic, question: question.trim(), n, at: Date.now() })
    if (reduce) return commit()
    setShaking(true)
    setTimeout(() => {
      setShaking(false)
      commit()
    }, 1100)
  }

  if (draw) {
    const x = XAM.find((s) => s.n === draw.n)!
    const topicLabel = XAM_TOPICS.find((t) => t.id === draw.topic)?.label ?? 'Chung'
    return (
      <>
        <PageHead title={`Xăm số ${x.n} · ${x.title}`} eyebrow={`Xin xăm · ${topicLabel}`} back={{ to: '/gieo-que', label: 'Gieo quẻ' }}>
          {draw.question && <p>Điều bạn hỏi: <i>{draw.question}</i></p>}
        </PageHead>
        <div className="result-layout">
          <div className="panel xam-card">
            <span className={`badge ${x.tone === 'Thuận' ? 'badge-ngoc' : x.tone === 'Chờ' ? 'badge-dong' : 'badge-son'}`}>Quẻ {x.tone}</span>
            <blockquote className="verse">
              <p>{x.verse[0]}</p>
              <p>{x.verse[1]}</p>
            </blockquote>
            <p className="small muted" style={{ margin: 0 }}>Thơ: {XAM_SET_NAME}</p>
          </div>
          <article className="panel reading">
            <p className="lead">{x.explain}</p>
            <p>{TOPIC_FRAMING[draw.topic]?.[x.tone]}</p>
            <h3>Suy ngẫm</h3>
            <p>{x.reflect}</p>
            <h3>Một việc nhỏ</h3>
            <p>{x.action}</p>
            <Disclosure title="Về bộ xăm này">
              <p className="small">Bộ xăm KimKim gồm 24 quẻ lục bát do KimKim sáng tác mới năm 2026. Không trích từ sách cổ hay bộ xăm của bất kỳ đền, chùa nào. "Thuận / Chờ / Ngẫm" là ba sắc thái gợi ý, không phải tốt xấu tuyệt đối. Rút xăm dùng bộ sinh số ngẫu nhiên an toàn của trình duyệt.</p>
            </Disclosure>
          </article>
        </div>
        <KimKimExplains
          explain={{
            simple: `Quẻ này mang sắc thái "${x.tone}": ${x.tone === 'Thuận' ? 'có thể tiến tới với tâm thế cởi mở' : x.tone === 'Chờ' ? 'nên giữ nhịp và chuẩn bị thêm' : 'nên dừng lại quan sát, điều chỉnh'}.`,
            why: 'Que xăm được rút ngẫu nhiên từ 24 quẻ. Ý nghĩa đến từ cách bạn đối chiếu hình ảnh trong thơ với hoàn cảnh của mình.',
            reflect: x.reflect,
          }}
        />
        <div className="action-bar">
          <button className="btn btn-secondary" onClick={() => { addEntry({ kind: 'xam', title: `Xăm số ${x.n} · ${x.title}`, subtitle: draw.question || topicLabel, data: { n: x.n, topic: draw.topic, question: draw.question, verse: x.verse, lines: [{ h: 'Lời giải', t: x.explain }, { h: 'Suy ngẫm', t: x.reflect }, { h: 'Một việc nhỏ', t: x.action }] } }); toast('Đã lưu vào Sổ tay.') }}>
            <IcSave /> Lưu
          </button>
          <button className="btn btn-secondary" onClick={() => setShare(true)}><IcShare /> Chia sẻ</button>
          {confirmNew ? (
            <button className="btn btn-primary" onClick={() => { setDraw(null); setConfirmNew(false); setStage('setup'); setQuestion('') }}>Xác nhận xin quẻ mới</button>
          ) : (
            <button className="btn btn-ghost" onClick={() => setConfirmNew(true)}>Xin quẻ khác</button>
          )}
        </div>
        {confirmNew && <Notice>Quẻ hiện tại sẽ được thay thế. Lưu vào Sổ tay trước nếu muốn giữ.</Notice>}
        {share && (
          <ShareSheet
            onClose={() => setShare(false)}
            content={{ kind: 'Xin xăm KimKim', title: `Xăm số ${x.n} · ${x.title}`, subtitle: `Quẻ ${x.tone}`, verse: x.verse, body: x.explain, fields: [{ id: 'topic', label: 'Chủ đề', value: topicLabel }, ...(draw.question ? [{ id: 'q', label: 'Câu hỏi', value: draw.question, private: true }] : [])] }}
          />
        )}
      </>
    )
  }

  if (stage === 'setup') {
    return (
      <>
        <Stage scene="pond" title="Xin xăm KimKim" eyebrow="Ngẫm việc" back={{ to: '/gieo-que', label: 'Gieo quẻ' }}>
          <p>Một quẻ thơ nhỏ để nghĩ về điều đang bận lòng. Bộ xăm do KimKim sáng tác, không mô phỏng đền chùa nào.</p>
        </Stage>
        <div className="panel stack">
          <div className="field">
            <span className="field-label">Chủ đề</span>
            <div className="chips" role="group" aria-label="Chủ đề">
              {XAM_TOPICS.map((t) => <button key={t.id} className="chip" aria-pressed={topic === t.id} onClick={() => setTopic(t.id)}>{t.label}</button>)}
            </div>
          </div>
          <div className="field">
            <label htmlFor="xq">Điều bạn muốn hỏi <span className="muted small">(không bắt buộc)</span></label>
            <textarea id="xq" className="input" maxLength={200} value={question} onChange={(e) => setQuestion(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-block" onClick={() => setStage('tube')}>Tiếp tục</button>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHead title="Lắc ống xăm" eyebrow="Xin xăm KimKim" />
      <div className="panel stack" style={{ alignItems: 'center' }}>
        <button
          className="tube-btn"
          aria-label="Lắc ống xăm"
          onClick={shake}
          onPointerDown={(e) => (startY.current = e.clientY)}
          onPointerUp={(e) => { if (startY.current !== null && Math.abs(e.clientY - startY.current) > 30) shake(); startY.current = null }}
        >
          <StickTube shaking={shaking} />
        </button>
        <p className="muted small" style={{ textAlign: 'center' }} aria-live="polite">{shaking ? 'Que xăm đang lắc…' : 'Chạm hoặc vuốt lên ống xăm, hoặc bấm nút bên dưới.'}</p>
        <button className="btn btn-primary btn-block" onClick={shake} disabled={shaking}>Rút một que xăm</button>
        <button className="btn btn-ghost" onClick={() => setStage('setup')} disabled={shaking}>Quay lại</button>
      </div>
    </>
  )
}
