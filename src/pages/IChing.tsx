import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CoinFace } from '../design-system/art'
import { IcSave, IcShare, IcNext } from '../design-system/icons'
import { Disclosure, KimKimExplains, MethodBox, Notice, PageHead, Stage, SourceTag, useToast } from '../design-system/ui'
import { useAssistantScreen } from '../ai/assistant'
import { AskKimKim } from '../ai/AssistantPanel'
import { castResult, ICHING_METHOD, isMoving, lineFromCoins, linesOfHexagram, tossCoins, trigramsOf, type Coin, type LineValue } from '../engines/iching'
import { HEXAGRAMS, LINE_POSITION_MEANINGS, LINE_POSITIONS, LINE_SOURCE } from '../content/hexagrams'
import { useStored } from '../lib/storage'
import { addEntry } from '../journal/journal'
import { ShareSheet, type ShareContent } from '../sharing/share'

interface Cast {
  question: string
  throws: { coins: Coin[]; value: LineValue }[]
  at: number
}

export function HexagramFigure({ lines, moving = [], size = 'md', label }: { lines: number[]; moving?: number[]; size?: 'sm' | 'md'; label: string }) {
  return (
    <div className={`hexfig hexfig-${size}`} role="img" aria-label={label}>
      {[5, 4, 3, 2, 1, 0].map((i) => (
        <div key={i} className={`hexline ${lines[i] ? 'yang' : 'yin'} ${moving.includes(i + 1) ? 'moving' : ''}`}>
          {lines[i] ? <span /> : (<><span /><span /></>)}
          {moving.includes(i + 1) && <i aria-hidden="true">{lines[i] ? '○' : '×'}</i>}
        </div>
      ))}
    </div>
  )
}

const VALUE_LABEL: Record<LineValue, string> = { 6: 'Lão âm (6) — động', 7: 'Thiếu dương (7)', 8: 'Thiếu âm (8)', 9: 'Lão dương (9) — động' }

export default function IChingPage() {
  const [cast, setCast] = useStored<Cast | null>('iching.current', null)
  const [question, setQuestion] = useState('')
  const [flipping, setFlipping] = useState(false)
  const [share, setShare] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)
  const toast = useToast()
  const done = cast && cast.throws.length === 6
  const doneSig = done ? cast!.throws.map((t) => t.value).join('') : ''
  useAssistantScreen(
    done
      ? {
          screen: 'iching-result',
          title: 'Quẻ Kinh Dịch vừa gieo',
          facts: { note: 'Câu hỏi khi gieo quẻ là riêng tư và KHÔNG được gửi; người dùng có thể tự nhắc lại trong câu hỏi.' },
          prefetch: [{ name: 'explain_hexagram', input: { cast_id: 'current' } }],
          suggestions: ['Giải thích quẻ vừa gieo bằng lời dễ hiểu', 'Hào động trong quẻ này gợi điều gì?', 'Quẻ chủ và quẻ biến liên hệ với nhau thế nào?'],
        }
      : { screen: 'iching', title: 'Gieo quẻ Kinh Dịch', suggestions: ['Nên đặt câu hỏi thế nào khi gieo quẻ?', 'Hào động là gì?'] },
    [doneSig],
  )

  const start = () => setCast({ question: question.trim(), throws: [], at: Date.now() })
  const throwOnce = () => {
    if (!cast || cast.throws.length >= 6) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coins = tossCoins()
    const commit = () => setCast({ ...cast, throws: [...cast.throws, { coins, value: lineFromCoins(coins) }] })
    if (reduce) return commit()
    setFlipping(true)
    setTimeout(() => {
      setFlipping(false)
      commit()
    }, 550)
  }
  const throwRest = () => {
    if (!cast) return
    const t = [...cast.throws]
    while (t.length < 6) {
      const coins = tossCoins()
      t.push({ coins, value: lineFromCoins(coins) })
    }
    setCast({ ...cast, throws: t })
  }

  if (!cast) {
    return (
      <>
        <Stage scene="pond" title="Gieo quẻ Kinh Dịch" eyebrow="Ngẫm việc" back={{ to: '/gieo-que', label: 'Gieo quẻ' }}>
          <p>Giữ câu hỏi trong đầu, gieo ba đồng xu sáu lần để dựng quẻ từ dưới lên.</p>
        </Stage>
        <div className="panel stack">
          <div className="field">
            <label htmlFor="q">Câu hỏi của bạn <span className="muted small">(không bắt buộc, lưu trên máy bạn)</span></label>
            <textarea id="q" className="input" maxLength={200} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Mình nên nhìn việc đổi chỗ làm thế nào?" />
            <span className="hint">Câu hỏi mở ("nên nhìn thế nào", "cần lưu ý gì") thường hợp hơn câu hỏi có/không.</span>
          </div>
          <button className="btn btn-primary btn-block" onClick={start}>Bắt đầu gieo</button>
        </div>
        <Disclosure title="Cách gieo ba đồng xu">
          <p>Mặt ngửa tính 3, mặt sấp tính 2. Tổng ba xu: 6 là lão âm (hào âm, động), 7 thiếu dương (dương, tĩnh), 8 thiếu âm (âm, tĩnh), 9 lão dương (dương, động). Hào động sẽ đổi âm/dương để tạo quẻ biến.</p>
          <MethodBox method={ICHING_METHOD} extra={['Kết quả gieo không do AI tạo ra; cấu trúc và tên quẻ tra theo bảng Văn Vương cố định.']} />
        </Disclosure>
      </>
    )
  }

  const values = cast.throws.map((t) => t.value)
  const partialLines = values.map((v) => (v === 7 || v === 9 ? 1 : 0))

  if (!done) {
    const last = cast.throws[cast.throws.length - 1]
    return (
      <>
        <PageHead title="Gieo quẻ Kinh Dịch" eyebrow={`Hào ${cast.throws.length + 1}/6`} back={{ to: '/gieo-que', label: 'Gieo quẻ' }} />
        <div className="ritual-wrap">
          <div className="ritual">
            {cast.question && <p className="ritual-q">“{cast.question}”</p>}
            <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={6} aria-valuenow={cast.throws.length} aria-label="Tiến độ gieo">
              {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={i < cast.throws.length ? 'on' : ''} />)}
            </div>
            <span className="sr-only">Quẻ đang hình thành từ dưới lên</span>
            <div className="hexfig hexfig-md partial" aria-label="Các hào đã gieo">
              {[5, 4, 3, 2, 1, 0].map((i) => (
                <div key={`${i}-${i < values.length ? 'on' : 'off'}`} className={`hexline ${i < values.length ? (partialLines[i] ? 'yang' : 'yin') : 'empty'} ${i < values.length && isMoving(values[i]) ? 'moving' : ''} ${i === values.length - 1 && !flipping ? 'just' : ''}`}>
                  {i < values.length ? (partialLines[i] ? <span /> : (<><span /><span /></>)) : <span />}
                </div>
              ))}
            </div>
            <div className={`coins ${flipping ? 'flipping' : ''}`} aria-live="polite">
              {(last && !flipping ? last.coins : [null, null, null]).map((c, i) => (
                <div className="coin" key={i}><CoinFace value={c as Coin | null} /></div>
              ))}
            </div>
            {last && !flipping && <p className="muted" style={{ margin: 0 }}>Hào {cast.throws.length}: {VALUE_LABEL[last.value]}</p>}
            <button className="btn btn-primary btn-block" onClick={throwOnce} disabled={flipping}>
              Gieo hào {cast.throws.length + 1}
            </button>
            <button className="btn btn-ghost" onClick={throwRest} disabled={flipping}>Bỏ qua hiệu ứng · gieo các hào còn lại</button>
          </div>
        </div>
      </>
    )
  }

  const r = castResult(values)
  const P = HEXAGRAMS[r.primary - 1]
  const R = r.resulting ? HEXAGRAMS[r.resulting - 1] : null
  const tri = trigramsOf(r.primary)
  const shareContent: ShareContent = {
    kind: 'Kinh Dịch',
    title: `Quẻ ${P.n} · ${P.full}`,
    subtitle: R ? `biến sang ${R.full}` : P.keyword,
    body: P.summary,
    hexagram: r.primaryLines,
    fields: [
      ...(cast.question ? [{ id: 'q', label: 'Câu hỏi', value: cast.question, private: true }] : []),
      ...(r.moving.length ? [{ id: 'mv', label: 'Hào động', value: r.moving.join(', ') }] : []),
    ],
  }

  return (
    <>
      <PageHead title={`${P.full}`} eyebrow={`Quẻ ${P.n} · Kinh Dịch`} back={{ to: '/gieo-que', label: 'Gieo quẻ' }}>
        {cast.question && <p>Câu hỏi: <i>{cast.question}</i></p>}
      </PageHead>
      <div className="result-layout enter">
        <div className="panel stack" style={{ alignItems: 'center' }}>
          <div className="hex-pair">
            <figure>
              <HexagramFigure lines={r.primaryLines} moving={r.moving} label={`Quẻ chủ ${P.full}`} />
              <figcaption><b>Quẻ chủ</b><br />{P.n}. {P.short}</figcaption>
            </figure>
            {R && (
              <>
                <IcNext className="hex-arrow" aria-hidden="true" />
                <figure>
                  <HexagramFigure lines={r.resultLines} label={`Quẻ biến ${R.full}`} />
                  <figcaption><b>Quẻ biến</b><br />{R.n}. {R.short}</figcaption>
                </figure>
              </>
            )}
          </div>
          <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>
            Trên: {tri.upper.name} ({tri.upper.nature}) · Dưới: {tri.lower.name} ({tri.lower.nature}){r.moving.length ? ` · Hào động: ${r.moving.join(', ')}` : ' · Không có hào động'}
          </p>
        </div>
        <article className="do-sheet reading">
          <div className="source-block">
            <div className="src-row"><SourceTag kind="calc">Quẻ: kết quả gieo, tra bảng Văn Vương</SourceTag></div>
            <p className="small muted" style={{ margin: 0 }}>Quẻ chủ {P.n} · {P.full}{R ? ` → quẻ biến ${R.n} · ${R.full}` : ''}{r.moving.length ? ` · hào động ${r.moving.join(', ')}` : ' · không có hào động'}.</p>
          </div>
          <div className="source-block">
            <div className="src-row"><SourceTag kind="curated">Lời giải: KimKim biên soạn</SourceTag></div>
            <p className="lead">{P.keyword}.</p>
            <p>{P.summary}</p>
            {R && (
              <>
                <h3>Quẻ biến: {R.full}</h3>
                <p>{R.keyword}. {R.summary}</p>
                <p className="small muted">Quẻ chủ thường được hiểu là tình thế hiện tại; quẻ biến gợi hướng chuyển hoá khi các hào động thay đổi.</p>
              </>
            )}
            <h3>Gợi ý suy ngẫm</h3>
            <p>{P.reflect}</p>
          </div>
          {r.moving.length > 0 && (
            <div className="source-block">
              <div className="src-row"><SourceTag kind="curated">{LINE_SOURCE.label}</SourceTag></div>
              <h3 style={{ marginTop: 4 }}>Hào động — ý nghĩa vị trí hào</h3>
              <p className="small muted">{LINE_SOURCE.note}</p>
              <ul>
                {r.moving.map((m) => <li key={m}><b>{LINE_POSITIONS[m - 1]}:</b> {LINE_POSITION_MEANINGS[m - 1]}</li>)}
              </ul>
            </div>
          )}
          <div className="source-block">
            <div className="src-row"><SourceTag kind="traditional" /></div>
            <p className="small muted">Thoán từ và Hào từ nguyên văn (cùng bản dịch có ghi nguồn) chưa có trong bản này. KimKim không tự đặt lời hào riêng cho từng quẻ khi chưa có nguồn rõ ràng.</p>
          </div>
          <div className="ai-entry">
            <AskKimKim label="Giải thích quẻ vừa gieo" question="Giải thích quẻ vừa gieo: quẻ chủ, hào động và quẻ biến nói gì, nói bằng lời dễ hiểu." />
          </div>
          <Disclosure title="Chi tiết sáu lần gieo">
            <ol className="small" style={{ paddingLeft: 20 }}>
              {cast.throws.map((t, i) => <li key={i}>Hào {i + 1}: {t.coins.join(' + ')} = {VALUE_LABEL[t.value]}</li>)}
            </ol>
          </Disclosure>
          <Disclosure title="Phương pháp & nguồn">
            <MethodBox method={ICHING_METHOD} extra={['Lời diễn giải do KimKim biên soạn, không phải bản dịch Thoán từ/Hào từ.']} />
          </Disclosure>
        </article>
      </div>
      <KimKimExplains
        explain={{
          simple: `Bạn gieo được hình ảnh "${P.keyword.toLowerCase()}". ${R ? `Vì có hào động, tình thế có xu hướng chuyển sang "${R.keyword.toLowerCase()}".` : 'Không có hào động nên quẻ được đọc như một tình thế tương đối ổn định.'}`,
          terms: [
            { term: 'Quẻ trên / quẻ dưới', plain: 'Mỗi quẻ 6 hào gồm hai quẻ đơn 3 hào. Quẻ dưới (nội) gợi phía bên trong, quẻ trên (ngoại) gợi phía bên ngoài.' },
            { term: 'Hào động', plain: 'Hào có giá trị 6 hoặc 9 — đang "già" và sẽ đổi sang thái cực ngược lại.' },
          ],
          why: `Sáu lần gieo cho các giá trị ${values.join(', ')} (từ dưới lên). Quẻ dưới là ${tri.lower.name}, quẻ trên là ${tri.upper.name}, tra bảng Văn Vương được quẻ số ${P.n}.`,
          reflect: P.reflect,
        }}
      />
      <div className="action-bar">
        <button
          className="btn btn-secondary"
          onClick={() => {
            addEntry({
              kind: 'iching',
              title: `${P.full}${R ? ' → ' + R.short : ''}`,
              subtitle: cast.question || undefined,
              data: { primary: r.primary, resulting: r.resulting, moving: r.moving, primaryLines: r.primaryLines, values, question: cast.question, lines: [{ h: P.keyword, t: P.summary }, ...(R ? [{ h: `Quẻ biến ${R.full}`, t: R.summary }] : []), { h: 'Suy ngẫm', t: P.reflect }] },
            })
            toast('Đã lưu vào Sổ tay.')
          }}
        >
          <IcSave /> Lưu
        </button>
        <button className="btn btn-secondary" onClick={() => setShare(true)}><IcShare /> Chia sẻ</button>
        {confirmNew ? (
          <button className="btn btn-primary" onClick={() => { setCast(null); setConfirmNew(false); setQuestion('') }}>Xác nhận gieo quẻ mới</button>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirmNew(true)}>Gieo quẻ mới</button>
        )}
      </div>
      {confirmNew && <Notice>Quẻ hiện tại sẽ được thay thế. Hãy lưu vào Sổ tay trước nếu muốn giữ lại.</Notice>}
      {share && <ShareSheet content={shareContent} onClose={() => setShare(false)} />}
    </>
  )
}

export function HexagramLibrary() {
  const { n } = useParams()
  const [q, setQ] = useState('')
  const sel = n ? HEXAGRAMS[Number(n) - 1] : null
  if (sel) {
    const t = trigramsOf(sel.n)
    return (
      <>
        <PageHead title={sel.full} eyebrow={`Quẻ ${sel.n}`} back={{ to: '/kham-pha/kinh-dich/thu-vien', label: 'Thư viện 64 quẻ' }} />
        <div className="result-layout enter">
          <div className="panel" style={{ display: 'grid', placeItems: 'center', gap: 12 }}>
            <HexagramFigure lines={linesOfHexagram(sel.n)} label={sel.full} />
            <span className="small muted">Trên {t.upper.name} ({t.upper.nature}) · Dưới {t.lower.name} ({t.lower.nature})</span>
          </div>
          <article className="panel reading">
            <p className="lead">{sel.keyword}.</p>
            <p>{sel.summary}</p>
            <h3>Gợi ý suy ngẫm</h3>
            <p>{sel.reflect}</p>
          </article>
        </div>
      </>
    )
  }
  const qq = q.trim().toLowerCase()
  const list = HEXAGRAMS.filter((h) => !qq || h.full.toLowerCase().includes(qq) || String(h.n) === qq || h.keyword.toLowerCase().includes(qq))
  return (
    <>
      <PageHead title="Thư viện 64 quẻ" eyebrow="Kinh Dịch" back={{ to: '/kham-pha', label: 'Khám phá' }}>
        <p>Thứ tự Văn Vương. Lời diễn giải khái quát do KimKim biên soạn.</p>
      </PageHead>
      <div className="field" style={{ marginBottom: 16 }}>
        <label htmlFor="hq">Tìm quẻ</label>
        <input id="hq" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tên, số hoặc ý nghĩa — ví dụ: Thái, 11, kiên nhẫn" />
      </div>
      {list.length === 0 ? <p className="empty">Không tìm thấy quẻ phù hợp.</p> : (
        <ul className="hex-grid">
          {list.map((h) => (
            <li key={h.n}>
              <Link to={`/kham-pha/kinh-dich/thu-vien/${h.n}`} className="hex-cell">
                <HexagramFigure lines={linesOfHexagram(h.n)} size="sm" label={h.full} />
                <span><b>{h.n}. {h.short}</b><small>{h.full}</small></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
