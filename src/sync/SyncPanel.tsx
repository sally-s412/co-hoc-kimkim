/** Mục "Đồng bộ nhiều máy" trong Của tôi. */
import { useEffect, useState } from 'react'
import { Notice, useToast } from '../design-system/ui'
import { useStored } from '../lib/storage'
import { newSyncCode } from './crypto'
import { CONFIG_KEY, ERROR_TEXT, STATUS_KEY, deleteRemote, disableHere, enableNew, errorCode, joinWithCode, reupload, serverSyncEnabled, syncNow, type SyncConfig, type SyncStatus } from './sync'

const ago = (t?: number) => {
  if (!t) return 'chưa đồng bộ'
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 60) return 'vừa xong'
  if (s < 3600) return `${Math.round(s / 60)} phút trước`
  return new Date(t).toLocaleString('vi-VN')
}

export function SyncPanel() {
  const [cfg] = useStored<SyncConfig | null>(CONFIG_KEY, null)
  const [status] = useStored<SyncStatus>(STATUS_KEY, { state: 'idle' })
  const [server, setServer] = useState<boolean | null | undefined>(undefined)
  const [mode, setMode] = useState<'idle' | 'join' | 'new'>('idle')
  const [draftCode, setDraftCode] = useState('')
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [show, setShow] = useState(false)
  const [confirm, setConfirm] = useState<'' | 'off' | 'delete'>('')
  const toast = useToast()

  useEffect(() => { void serverSyncEnabled().then(setServer) }, [])

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true); setErr('')
    try { await fn(); toast(ok); setMode('idle'); setInput('') } catch (e) { setErr(ERROR_TEXT[errorCode(e)]) } finally { setBusy(false) }
  }
  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(code); toast('Đã chép mã đồng bộ.') } catch { toast('Không chép được — hãy chép tay.') }
  }

  if (!cfg) {
    return (
      <div className="group sync-panel">
        <div className="row" style={{ cursor: 'default', alignItems: 'flex-start' }}>
          <span className="grow">
            <b>Đồng bộ nhiều máy</b>
            <small>Dùng chung hồ sơ và nhật ký trên điện thoại, máy tính bảng, máy tính — không cần tài khoản. Dữ liệu được <b>mã hoá ngay trên máy</b> bằng một mã bí mật; máy chủ chỉ giữ bản đã mã hoá, không đọc được.</small>
          </span>
        </div>
        <div className="sync-body">
          {server === false && <Notice>Máy chủ hiện chưa bật đồng bộ. Tính năng sẽ dùng được khi máy chủ được cấu hình.</Notice>}
          {server === null && <Notice>Không kết nối được máy chủ đồng bộ. Kiểm tra mạng rồi thử lại.</Notice>}
          {mode === 'idle' && (
            <div className="btn-row">
              <button className="btn btn-primary btn-sm" disabled={!server} onClick={() => { setDraftCode(newSyncCode()); setMode('new'); setErr('') }}>Bật đồng bộ</button>
              <button className="btn btn-secondary btn-sm" disabled={!server} onClick={() => { setMode('join'); setErr('') }}>Nhập mã từ máy khác</button>
            </div>
          )}
          {mode === 'new' && (
            <div className="stack">
              <p className="small" style={{ margin: 0 }}>Đây là <b>mã đồng bộ</b> của bạn. Nhập mã này trên máy khác để dùng chung dữ liệu.</p>
              <code className="sync-code">{draftCode}</code>
              <Notice tone="son">Giữ mã như mật khẩu: <b>ai có mã đều đọc được dữ liệu</b>. Mất mã thì không khôi phục được bản trên máy chủ (dữ liệu trên máy này vẫn còn).</Notice>
              <div className="btn-row">
                <button className="btn btn-secondary btn-sm" onClick={() => copy(draftCode)}>Chép mã</button>
                <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => run(() => enableNew(draftCode), 'Đã bật đồng bộ.')}>{busy ? 'Đang tải lên…' : 'Tôi đã lưu mã — bật đồng bộ'}</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setMode('idle')}>Huỷ</button>
              </div>
            </div>
          )}
          {mode === 'join' && (
            <div className="stack">
              <div className="field">
                <label htmlFor="sync-code">Mã đồng bộ (24 ký tự)</label>
                <input id="sync-code" className="input" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" />
                <span className="hint">Dữ liệu trên máy này sẽ được <b>gộp</b> với dữ liệu đã đồng bộ, không bị ghi đè.</span>
              </div>
              <div className="btn-row">
                <button className="btn btn-primary btn-sm" disabled={busy || input.replace(/[\s-]/g, '').length !== 24} onClick={() => run(() => joinWithCode(input), 'Đã nối máy này vào đồng bộ.')}>{busy ? 'Đang đồng bộ…' : 'Đồng bộ'}</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setMode('idle')}>Huỷ</button>
              </div>
            </div>
          )}
          {err && <Notice tone="son">{err}</Notice>}
        </div>
      </div>
    )
  }

  return (
    <div className="group sync-panel">
      <div className="row" style={{ cursor: 'default', alignItems: 'flex-start' }}>
        <span className="grow">
          <b>Đồng bộ nhiều máy · đang bật</b>
          <small>
            {status.state === 'syncing' ? 'Đang đồng bộ…' : status.state === 'error' ? 'Lỗi lần gần nhất' : `Lần cuối: ${ago(status.lastAt)}`}
            {' · '}mã hoá đầu-cuối. Đồng bộ hồ sơ, nhật ký, múi giờ, hồ sơ chính; giao diện sáng/tối giữ riêng từng máy.
          </small>
        </span>
        <span className={`sync-dot ${status.state}`} aria-hidden="true" />
      </div>
      <div className="sync-body">
        {status.state === 'error' && status.error && <Notice tone="son">{ERROR_TEXT[status.error]}</Notice>}
        {status.error === 'gone' && (
          <div className="btn-row">
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => run(reupload, 'Đã tải dữ liệu máy này lên lại.')}>Tải dữ liệu máy này lên lại</button>
          </div>
        )}
        <div className="btn-row">
          <button className="btn btn-secondary btn-sm" disabled={busy || status.state === 'syncing'} onClick={() => run(() => syncNow(), 'Đã đồng bộ.')}>Đồng bộ ngay</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setShow(!show)}>{show ? 'Ẩn mã' : 'Xem mã đồng bộ'}</button>
        </div>
        {show && (
          <div className="stack">
            <code className="sync-code">{cfg.code}</code>
            <div className="btn-row"><button className="btn btn-secondary btn-sm" onClick={() => copy(cfg.code)}>Chép mã</button></div>
            <p className="small muted" style={{ margin: 0 }}>Nhập mã này ở Của tôi › Đồng bộ nhiều máy › "Nhập mã từ máy khác". Đừng chia sẻ cho người khác.</p>
          </div>
        )}
        <div className="btn-row">
          {confirm === 'off' ? (
            <button className="btn btn-danger btn-sm" onClick={() => { disableHere(); setConfirm(''); toast('Đã tắt đồng bộ trên máy này.') }}>Xác nhận tắt trên máy này</button>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirm('off')}>Tắt trên máy này</button>
          )}
          {confirm === 'delete' ? (
            <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => run(async () => { await deleteRemote(); setConfirm('') }, 'Đã xoá dữ liệu trên máy chủ.')}>Xác nhận xoá trên máy chủ</button>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirm('delete')}>Xoá bản trên máy chủ</button>
          )}
        </div>
        {confirm && <p className="small muted" style={{ margin: 0 }}>{confirm === 'off' ? 'Dữ liệu trên máy này và trên máy chủ vẫn giữ nguyên; máy này chỉ ngừng đồng bộ.' : 'Bản mã hoá trên máy chủ bị xoá vĩnh viễn; dữ liệu trên từng máy vẫn còn. Các máy khác sẽ báo "đã bị xoá".'}</p>}
        {err && <Notice tone="son">{err}</Notice>}
      </div>
    </div>
  )
}
