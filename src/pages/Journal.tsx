import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Notice, PageHead, downloadBlob, useToast } from '../design-system/ui'
import { IcBook, IcDownload, IcNext, IcTrash } from '../design-system/icons'
import { LotusEmpty } from '../design-system/art'
import { KIND_LABEL, removeEntry, staleness, updateEntry, useJournal, type EntryKind } from '../journal/journal'
import { clearAll, read, storageAvailable } from '../lib/storage'
import { useProfiles } from '../profiles/profiles'
import { HexagramFigure } from './IChing'
import { linesOfHexagram } from '../engines/iching'

export function JournalPage() {
  const [journal] = useJournal()
  const [profiles] = useProfiles()
  const [kind, setKind] = useState<EntryKind | 'all'>('all')
  const [confirmAll, setConfirmAll] = useState(false)
  const toast = useToast()
  const kinds = Array.from(new Set(journal.map((e) => e.kind)))
  const list = kind === 'all' ? journal : journal.filter((e) => e.kind === kind)
  return (
    <>
      <PageHead title="Sổ tay" eyebrow="Của riêng bạn">
        <p>Kết quả đã lưu, ngày đã chọn và ghi chép suy ngẫm. Mọi thứ nằm trên thiết bị này.</p>
      </PageHead>
      {!storageAvailable() && <Notice tone="son">Trình duyệt đang chặn bộ nhớ cục bộ (có thể do chế độ ẩn danh). Dữ liệu chỉ giữ đến khi bạn đóng trang.</Notice>}
      {journal.length === 0 ? (
        <div className="panel empty">
          <LotusEmpty />
          <p>Sổ tay còn trống. Khi gieo quẻ, xin xăm, lập lá số hay chọn ngày, bấm <b>Lưu</b> để giữ lại ở đây.</p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <Link className="btn btn-secondary btn-sm" to="/kham-pha/kinh-dich">Gieo một quẻ</Link>
            <Link className="btn btn-secondary btn-sm" to="/la-so">Lập lá số</Link>
          </div>
        </div>
      ) : (
        <>
          {kinds.length > 1 && (
            <div className="chips" role="group" aria-label="Lọc theo loại" style={{ marginBottom: 12 }}>
              <button className="chip" aria-pressed={kind === 'all'} onClick={() => setKind('all')}>Tất cả ({journal.length})</button>
              {kinds.map((k) => <button key={k} className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>)}
            </div>
          )}
          <ul className="list panel" style={{ padding: '4px 16px' }}>
            {list.map((e) => {
              const st = staleness(e)
              return (
                <li key={e.id}>
                  <Link to={`/so-tay/${e.id}`} className="list-item">
                    <span className="li-ico"><IcBook /></span>
                    <span className="li-main">
                      <span className="li-title">{e.title}</span>
                      <span className="li-sub" style={{ display: 'block' }}>
                        {KIND_LABEL[e.kind]} · {new Date(e.createdAt).toLocaleDateString('vi-VN')}
                        {e.note ? ' · có ghi chép' : ''}
                      </span>
                      {st !== 'ok' && <span className="badge badge-son" style={{ marginTop: 4 }}>{st === 'changed' ? 'Hồ sơ đã sửa — cần xem lại' : 'Hồ sơ đã xoá'}</span>}
                    </span>
                    <IcNext width={20} />
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <section className="panel" style={{ marginTop: 20 }} aria-labelledby="privacy">
        <h2 id="privacy" style={{ fontSize: '1.2rem' }}>Dữ liệu & quyền riêng tư</h2>
        <ul className="small" style={{ paddingLeft: 20 }}>
          <li>Hồ sơ ({profiles.length}), kết quả đã lưu ({journal.length}) và câu hỏi của bạn chỉ lưu trong trình duyệt trên thiết bị này.</li>
          <li>KimKim không có tài khoản, không gửi ngày sinh lên máy chủ, không dùng công cụ phân tích hay quảng cáo.</li>
          <li>Xoá dữ liệu trình duyệt hoặc đổi thiết bị sẽ mất dữ liệu — hãy tải bản sao nếu cần.</li>
        </ul>
        <div className="btn-row">
          <button className="btn btn-secondary btn-sm" onClick={async () => {
            const data = { app: 'KimKim Cổ Học', exportedAt: new Date().toISOString(), profiles: read('profiles', []), journal: read('journal', []) }
            toast((await downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'kimkim-sao-luu.json')) ? 'Đã tải bản sao dữ liệu.' : 'Chưa tải được bản sao.')
          }}><IcDownload /> Tải bản sao (.json)</button>
          {confirmAll ? (
            <>
              <button className="btn btn-danger btn-sm" onClick={() => { clearAll(); setConfirmAll(false); toast('Đã xoá toàn bộ dữ liệu trên thiết bị.') }}>Xác nhận xoá tất cả</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmAll(false)}>Huỷ</button>
            </>
          ) : (
            <button className="btn btn-danger btn-sm" onClick={() => setConfirmAll(true)}><IcTrash /> Xoá tất cả dữ liệu</button>
          )}
        </div>
        {confirmAll && <p className="small" role="alert" style={{ color: 'var(--son-deep)', marginTop: 8 }}>Thao tác này xoá hồ sơ, sổ tay, quẻ đang mở và không thể hoàn tác.</p>}
      </section>
    </>
  )
}

export function JournalEntryPage() {
  const { id } = useParams()
  const [journal] = useJournal()
  const nav = useNavigate()
  const toast = useToast()
  const e = journal.find((x) => x.id === id)
  const [note, setNote] = useState(e?.note ?? '')
  const [confirm, setConfirm] = useState(false)
  if (!e) {
    return (
      <>
        <PageHead title="Không tìm thấy" back={{ to: '/so-tay', label: 'Sổ tay' }} />
        <p>Mục này có thể đã bị xoá.</p>
      </>
    )
  }
  const st = staleness(e)
  const lines = (e.data?.lines as { h: string; t: string }[] | undefined) ?? []
  const verse = e.data?.verse as string[] | undefined
  return (
    <>
      <PageHead title={e.title} eyebrow={`${KIND_LABEL[e.kind]} · ${new Date(e.createdAt).toLocaleString('vi-VN')}`} back={{ to: '/so-tay', label: 'Sổ tay' }}>
        {e.subtitle && <p>{e.subtitle}</p>}
      </PageHead>
      {st !== 'ok' && <Notice tone="son">{st === 'changed' ? 'Hồ sơ dùng cho kết quả này đã được sửa sau khi lưu. Nội dung bên dưới có thể không còn đúng.' : 'Hồ sơ dùng cho kết quả này đã bị xoá.'}{e.link && st === 'changed' && <> <Link to={e.link}>Tính lại với hồ sơ mới</Link>.</>}</Notice>}
      <article className="panel reading" style={{ marginTop: 12 }}>
        {(e.kind === 'iching' || e.kind === 'maihoa') && typeof e.data?.primary === 'number' && (
          <div style={{ display: 'flex', gap: 24, marginBottom: 12 }}>
            <HexagramFigure lines={linesOfHexagram(e.data.primary as number)} moving={(e.data.moving as number[]) ?? []} size="sm" label="Quẻ chủ" />
            {typeof e.data?.resulting === 'number' && <HexagramFigure lines={linesOfHexagram(e.data.resulting as number)} size="sm" label="Quẻ biến" />}
          </div>
        )}
        {verse && <blockquote className="verse">{verse.map((v) => <p key={v}>{v}</p>)}</blockquote>}
        {lines.map((l, i) => (
          <section key={i}>
            <h3>{l.h}</h3>
            <p>{l.t}</p>
          </section>
        ))}
        {e.link && st === 'ok' && <Link className="btn btn-secondary btn-sm" to={e.link}>Mở lại đầy đủ</Link>}
      </article>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="field">
          <label htmlFor="note">Ghi chép suy ngẫm của bạn</label>
          <textarea id="note" className="input" rows={5} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Điều bạn nhận ra, việc bạn định làm…" />
        </div>
        <div className="btn-row" style={{ marginTop: 12 }}>
          <button className="btn btn-primary btn-sm" onClick={() => { updateEntry(e.id, { note }); toast('Đã lưu ghi chép.') }}>Lưu ghi chép</button>
          {confirm ? (
            <button className="btn btn-danger btn-sm" onClick={() => { removeEntry(e.id); toast('Đã xoá.'); nav('/so-tay') }}>Xác nhận xoá</button>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirm(true)}><IcTrash /> Xoá mục này</button>
          )}
        </div>
      </section>
    </>
  )
}
