import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Disclosure, useToast } from '../design-system/ui'
import { IcCheck, IcSave, IcWarn } from '../design-system/icons'
import { Mascot } from '../brand/Mascot'
import { addEntry } from '../journal/journal'
import { profileLabel, type Profile } from '../profiles/profiles'
import { INSIGHT_METHOD } from './engine'
import { previousVersions } from './store'
import { parseYmd, periodLabel } from './period'
import type { Insight } from './types'

const PERIOD_KICKER = { day: 'Lời tiên sinh hôm nay', week: 'Lời tiên sinh tuần này', month: 'Lời tiên sinh tháng này' }

export function StatusBadges({ insight, profile }: { insight: Insight; profile: Profile }) {
  return (
    <div className="badge-row">
      {insight.status === 'demo' && <span className="badge badge-demo">Hồ sơ mẫu · minh hoạ</span>}
      {insight.status === 'limited' && <span className="badge badge-limited">Dữ liệu có giới hạn</span>}
      <span className="badge">Theo {profileLabel(profile)}</span>
    </div>
  )
}

/** Thẻ "Lời tiên sinh": tiêu đề, lời nhắn, nên làm/tránh, câu hỏi chiêm nghiệm, căn cứ mở rộng. */
export function WordCard({ insight, profile, kicker, compact, flat }: { insight: Insight; profile: Profile; kicker?: string; compact?: boolean; flat?: boolean }) {
  const toast = useToast()
  const [note, setNote] = useState('')
  const [noting, setNoting] = useState(false)
  if (insight.status === 'unavailable') {
    return (
      <section className="word" aria-labelledby={`w-${insight.id}`}>
        <div className="word-hero">
          <div className="word-kicker"><Mascot size={30} mood="think" /> {kicker ?? PERIOD_KICKER[insight.period]}</div>
          <h2 id={`w-${insight.id}`}>{insight.title}</h2>
          <p className="word-msg">{insight.message}</p>
        </div>
        <div className="word-body">
          <p className="small muted">{insight.limitations.join(' ')}</p>
          <Link className="btn btn-secondary btn-sm" to={`/la-so/ho-so/${profile.id}/sua`}>Sửa hồ sơ</Link>
        </div>
      </section>
    )
  }
  const prev = previousVersions(profile.id, insight.period, parseYmd(insight.localStart)!, insight.inputHash)
  const save = () => {
    addEntry({
      kind: 'insight',
      title: `${insight.title} · ${periodLabel(insight.period, parseYmd(insight.localStart)!)}`,
      subtitle: insight.message,
      link: `/van-trinh?ky=${insight.period}&ngay=${insight.localStart}&p=${profile.id}`,
      profileRefs: [{ id: profile.id, revision: profile.revision }],
      data: { insightId: insight.id, inputHash: insight.inputHash, rulesetVersion: insight.rulesetVersion },
      note: note.trim() || undefined,
    })
    setNote('')
    setNoting(false)
    toast('Đã lưu vào Nhật ký chiêm nghiệm.')
  }
  return (
    <section className={`word ${flat ? 'word-flat' : ''}`} aria-labelledby={`w-${insight.id}`}>
      <div className="word-hero">
        <div className="word-kicker">
          <span className="mascot-enter" key={insight.id}><Mascot size={30} mood="smile" /></span> {kicker ?? PERIOD_KICKER[insight.period]}
        </div>
        <h2 id={`w-${insight.id}`}>{insight.title}</h2>
        <p className="word-msg">“{insight.message}”</p>
      </div>
      <div className="word-body">
      <div className="dodont">
        <div className="dd dd-do">
          <h3><IcCheck width={18} /> Nên làm</h3>
          <ul>{insight.do.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="dd dd-avoid">
          <h3><IcWarn width={18} /> Nên tránh</h3>
          <ul>{insight.avoid.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
      {insight.reflect && (
        <div className="reflect">
          <div><b>Câu hỏi chiêm nghiệm</b>{insight.reflect}</div>
        </div>
      )}
      {insight.timing && !compact && (
        <p className="small muted" style={{ margin: '0 0 12px' }}>{insight.timing.label}. <i>{insight.timing.note}</i></p>
      )}
      <div className="badge-row" style={{ marginBottom: 10 }}>
        <StatusBadges insight={insight} profile={profile} />
      </div>
      <Disclosure title="Căn cứ — vì sao tiên sinh nói vậy?">
        <div className="basis">
          <ul>
            {insight.basis.map((b) => (
              <li key={b.id}>
                {b.fact} <code>[{b.system === 'almanac' ? 'lịch chung' : 'Bát Tự'} · {b.id}]</code>
              </li>
            ))}
          </ul>
          <b>Giới hạn</b>
          <ul>{insight.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
          <p className="small muted">{INSIGHT_METHOD.source} Đây là góc nhìn tham khảo để suy ngẫm — không phải dự đoán chắc chắn.</p>
          {prev.length > 0 && (
            <p className="small">Hồ sơ đã được sửa: có {prev.length} bản tính trước đó cho kỳ này (từ dữ liệu hồ sơ cũ). Bản đang xem tính từ phiên bản hồ sơ r{insight.profileRevision}.</p>
          )}
          <p className="versions">
            engine {insight.engineVersion} · quy tắc {insight.rulesetVersion} · nội dung {insight.knowledgeVersion} · AI: không dùng · input {insight.inputHash} · múi giờ {insight.timeZone} · tạo lúc {new Date(insight.generatedAt).toLocaleString('vi-VN')}
          </p>
        </div>
      </Disclosure>
      {!compact && (
        <div style={{ marginTop: 12 }}>
          {noting ? (
            <div className="stack-sm">
              <label className="field">
                <span className="small muted">Ghi chú chiêm nghiệm (lưu trên máy bạn)</span>
                <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Hôm nay mình nhận ra…" />
              </label>
              <div className="btn-row">
                <button className="btn btn-primary btn-sm" onClick={save}><IcSave /> Lưu</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setNoting(false)}>Huỷ</button>
              </div>
            </div>
          ) : (
            <button className="btn btn-secondary btn-sm" onClick={() => setNoting(true)}><IcSave /> Ghi vào nhật ký</button>
          )}
        </div>
      )}
      </div>
    </section>
  )
}

export function ThemesList({ insight }: { insight: Insight }) {
  if (!insight.themes.length) return null
  return (
    <section aria-labelledby={`t-${insight.id}`}>
      <h2 id={`t-${insight.id}`} className="section-title">Tổng quan theo chủ đề</h2>
      <div className="themes">
        {insight.themes.map((t) => (
          <div className="theme-row" key={t.key}>
            <b>{t.label}</b>
            <p>{t.summary}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
