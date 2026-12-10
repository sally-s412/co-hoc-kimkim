import { useState } from 'react'
import { IcNext, IcSave } from '../design-system/icons'
import { Disclosure, KimKimExplains, MethodBox, Notice, PageHead, SourceTag, Stage, useToast } from '../design-system/ui'
import { castMaiHoa, MAIHOA_METHOD, wallClock, type MaiHoaInput, type MaiHoaResult } from '../engines/maihoa'
import { BRANCHES } from '../engines/canchi'
import { HEXAGRAMS } from '../content/hexagrams'
import { MAIHOA_TERMS, RELATION_TEXT, TONE_LABEL } from '../content/maihoa'
import { useStored } from '../lib/storage'
import { useSettings } from '../lib/settings'
import { addEntry } from '../journal/journal'
import { HexagramFigure } from './IChing'

interface Cast { question: string; input: MaiHoaInput; timeZone: string; at: number }

const pad = (n: number) => String(n).padStart(2, '0')
const posName = (p: 'upper' | 'lower') => (p === 'upper' ? 'quẻ trên' : 'quẻ dưới')

export default function MaiHoaPage() {
  const [cast, setCast] = useStored<Cast | null>('maihoa.current', null)
  const [settings] = useSettings()
  const [question, setQuestion] = useState('')
  const [method, setMethod] = useState<'time' | 'number'>('time')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [err, setErr] = useState('')
  const [confirmNew, setConfirmNew] = useState(false)
  const toast = useToast()

  const start = () => {
    const at = wallClock(settings.timeZone)
    let input: MaiHoaInput
    if (method === 'number') {
      const na = Number(a), nb = Number(b)
      if (!Number.isInteger(na) || !Number.isInteger(nb) || na < 1 || nb < 1 || na > 9999 || nb > 9999) {
        setErr('Nhập hai số nguyên dương (1–9999).')
        return
      }
      input = { method: 'number', a: na, b: nb, at }
    } else input = { method: 'time', at }
    setErr('')
    setCast({ question: question.trim(), input, timeZone: settings.timeZone, at: Date.now() })
  }

  if (!cast) {
    return (
      <>
        <Stage scene="pond" title="Mai Hoa Dịch Số" eyebrow="Ngẫm việc" back={{ to: '/gieo-que', label: 'Gieo quẻ' }}>
          <p>Lập quẻ từ chính khoảnh khắc bạn hỏi — hoặc từ hai con số chợt nghĩ ra. Không cần đồng xu: mọi thứ tính bằng số Tiên Thiên.</p>
        </Stage>
        <div className="panel stack">
          <div className="field">
            <label htmlFor="mq">Câu hỏi của bạn <span className="muted small">(không bắt buộc, lưu trên máy bạn)</span></label>
            <textarea id="mq" className="input" maxLength={200} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Cuộc hẹn tuần sau nên chuẩn bị gì?" />
            <span className="hint">Mai Hoa hợp với câu hỏi về một việc cụ thể, đang diễn ra.</span>
          </div>
          <div className="field">
            <span className="field-label" id="mh-method">Cách khởi quẻ</span>
            <div className="segmented" role="group" aria-labelledby="mh-method">
              <button aria-pressed={method === 'time'} onClick={() => setMethod('time')}>Theo thời gian</button>
              <button aria-pressed={method === 'number'} onClick={() => setMethod('number')}>Hai con số</button>
            </div>
            <span className="hint">
              {method === 'time'
                ? 'Dùng năm, tháng, ngày, giờ âm lịch ngay lúc bạn bấm lập quẻ.'
                : 'Nghĩ nhanh hai con số đầu tiên hiện ra trong đầu, đừng cân nhắc.'}
            </span>
          </div>
          {method === 'number' && (
            <div className="mh-nums">
              <div className="field">
                <label htmlFor="mh-a">Số thứ nhất</label>
                <input id="mh-a" className="input" inputMode="numeric" pattern="[0-9]*" value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, '').slice(0, 4))} />
              </div>
              <div className="field">
                <label htmlFor="mh-b">Số thứ hai</label>
                <input id="mh-b" className="input" inputMode="numeric" pattern="[0-9]*" value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, '').slice(0, 4))} />
              </div>
            </div>
          )}
          {err && <Notice tone="son">{err}</Notice>}
          <button className="btn btn-primary btn-block" onClick={start}>Lập quẻ</button>
        </div>
        <Disclosure title="Mai Hoa Dịch Số là gì?">
          <p>Phương pháp do Thiệu Khang Tiết (đời Tống) truyền lại: lấy số từ thời điểm hoặc sự vật để lập quẻ, rồi xem quan hệ ngũ hành giữa <b>Thể</b> (bạn) và <b>Dụng</b> (việc). Kinh Dịch gieo xu cho biết <i>tình thế</i>; Mai Hoa nhấn vào <i>tương quan giữa bạn và việc</i>.</p>
          <MethodBox method={MAIHOA_METHOD} extra={['Kết quả là phép tính cố định, không do AI tạo ra.', `Múi giờ dùng để lấy giờ: ${settings.timeZone} (đổi ở Của tôi).`]} />
        </Disclosure>
      </>
    )
  }

  let r: MaiHoaResult
  try {
    r = castMaiHoa(cast.input)
  } catch {
    return <Notice tone="son">Quẻ đã lưu không đọc được. <button className="btn btn-ghost btn-sm" onClick={() => setCast(null)}>Lập quẻ mới</button></Notice>
  }
  const P = HEXAGRAMS[r.primary - 1]
  const M = HEXAGRAMS[r.mutual - 1]
  const C = HEXAGRAMS[r.changed - 1]
  const rel = RELATION_TEXT[r.relation]
  const out = RELATION_TEXT[r.outcome.relation]
  const t = cast.input.at

  return (
    <>
      <PageHead title={P.full} eyebrow={`Mai Hoa · hào ${r.moving} động`} back={{ to: '/gieo-que', label: 'Gieo quẻ' }}>
        {cast.question && <p>Câu hỏi: <i>{cast.question}</i></p>}
      </PageHead>
      <div className="result-layout">
        <div className="panel stack" style={{ alignItems: 'center' }}>
          <div className="hex-pair mh-trio">
            <figure>
              <HexagramFigure lines={r.primaryLines} moving={[r.moving]} size="sm" label={`Quẻ chủ ${P.full}`} />
              <figcaption><b>Chủ</b><br />{P.short}</figcaption>
            </figure>
            <IcNext className="hex-arrow" aria-hidden="true" />
            <figure>
              <HexagramFigure lines={r.mutualLines} size="sm" label={`Quẻ hỗ ${M.full}`} />
              <figcaption><b>Hỗ</b><br />{M.short}</figcaption>
            </figure>
            <IcNext className="hex-arrow" aria-hidden="true" />
            <figure>
              <HexagramFigure lines={r.changedLines} size="sm" label={`Quẻ biến ${C.full}`} />
              <figcaption><b>Biến</b><br />{C.short}</figcaption>
            </figure>
          </div>
          <div className="mh-td">
            <div><small>Thể</small><b>{r.the.trigram.name}</b><span>bạn · {r.the.element}</span></div>
            <div className={`mh-rel mh-${rel.tone}`}><small>{TONE_LABEL[rel.tone]}</small><b>{rel.name}</b></div>
            <div><small>Dụng</small><b>{r.dung.trigram.name}</b><span>việc · {r.dung.element}</span></div>
          </div>
        </div>
        <article className="do-sheet reading">
          <div className="source-block">
            <div className="src-row"><SourceTag kind="calc">Quẻ: tính theo số Tiên Thiên</SourceTag></div>
            <p className="small muted" style={{ margin: 0 }}>
              {cast.input.method === 'time' ? 'Theo thời gian' : 'Theo hai con số'} · lúc {pad(t.h)}:{pad(t.min)} {pad(t.d)}/{pad(t.m)}/{t.y} ({cast.timeZone}) = ngày {r.lunar.day}/{r.lunar.month}{r.lunar.leap ? ' nhuận' : ''} âm, năm {BRANCHES[r.lunar.yearBranch - 1]}, giờ {BRANCHES[r.lunar.hourBranch - 1]}.
            </p>
            <ul className="small mh-steps">
              {r.steps.map((s) => <li key={s.label}><b>{s.label}:</b> {s.expr} · {s.gives}</li>)}
            </ul>
            <p className="small muted" style={{ margin: 0 }}>Hào {r.moving} nằm ở {posName(r.dung.pos)} → {posName(r.dung.pos)} ({r.dung.trigram.name}) là Dụng, {posName(r.the.pos)} ({r.the.trigram.name}) là Thể.</p>
          </div>
          <div className="source-block">
            <div className="src-row"><SourceTag kind="curated">Lời giải: KimKim biên soạn</SourceTag></div>
            <h3 style={{ marginTop: 4 }}>{rel.name} — {rel.short.toLowerCase()}</h3>
            <p>{rel.text}</p>
            <p><b>Gợi ý:</b> {rel.tip}</p>
            <h3>Diễn biến · quẻ hỗ {M.full}</h3>
            <p>
              Quẻ hỗ mang ý “{M.keyword.toLowerCase()}”. Hai quẻ đơn của nó so với Thể: {r.process.map((p) => `${p.trigram.name} (${p.element}) — ${RELATION_TEXT[p.relation].short.toLowerCase()}`).join('; ')}.
            </p>
            <h3>Hướng kết cục · quẻ biến {C.full}</h3>
            <p>
              Dụng biến thành {r.outcome.trigram.name} ({r.outcome.element}), so với Thể là {out.name.toLowerCase()} — {out.short.toLowerCase()}. Quẻ biến mang ý “{C.keyword.toLowerCase()}”.
            </p>
            <h3>Quẻ chủ {P.full}</h3>
            <p>{P.summary}</p>
            <h3>Gợi ý suy ngẫm</h3>
            <p>{P.reflect}</p>
          </div>
          <div className="source-block">
            <div className="src-row"><SourceTag kind="traditional" /></div>
            <p className="small muted">Sách còn xét thêm vượng suy theo mùa, ngoại ứng (âm thanh, sự vật bất chợt) và số quẻ để định thời gian ứng nghiệm. Bản này chưa tính các yếu tố đó — đọc kết quả như một gợi ý, không phải lời phán.</p>
          </div>
          <Disclosure title="Phương pháp & nguồn">
            <MethodBox method={MAIHOA_METHOD} extra={['Lời diễn giải do KimKim biên soạn, không phải nguyên văn sách.']} />
          </Disclosure>
        </article>
      </div>
      <KimKimExplains
        explain={{
          simple: `Bạn (Thể) là ${r.the.trigram.name}, việc (Dụng) là ${r.dung.trigram.name}. ${rel.name}: ${rel.short.toLowerCase()}. Về sau Dụng chuyển thành ${r.outcome.trigram.name} — ${out.short.toLowerCase()}.`,
          terms: MAIHOA_TERMS,
          why: r.steps.map((s) => `${s.label}: ${s.expr} → ${s.gives}`).join('. ') + '.',
          reflect: rel.tip,
        }}
      />
      <div className="action-bar">
        <button
          className="btn btn-secondary"
          onClick={() => {
            addEntry({
              kind: 'maihoa',
              title: `${P.full} → ${C.short}`,
              subtitle: cast.question || undefined,
              data: {
                primary: r.primary, resulting: r.changed, mutual: r.mutual, moving: [r.moving], input: cast.input, question: cast.question,
                lines: [
                  { h: `${rel.name} — ${rel.short}`, t: `${rel.text} Gợi ý: ${rel.tip}` },
                  { h: `Quẻ hỗ ${M.full}`, t: M.keyword },
                  { h: `Quẻ biến ${C.full}`, t: `${out.name}: ${out.short}. ${C.keyword}.` },
                  { h: 'Suy ngẫm', t: P.reflect },
                ],
              },
            })
            toast('Đã lưu vào Sổ tay.')
          }}
        >
          <IcSave /> Lưu
        </button>
        {confirmNew ? (
          <button className="btn btn-primary" onClick={() => { setCast(null); setConfirmNew(false); setQuestion(''); setA(''); setB('') }}>Xác nhận lập quẻ mới</button>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirmNew(true)}>Lập quẻ mới</button>
        )}
      </div>
      {confirmNew && <Notice>Quẻ hiện tại sẽ được thay thế. Hãy lưu vào Sổ tay trước nếu muốn giữ lại.</Notice>}
    </>
  )
}
