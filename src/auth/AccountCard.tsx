/** Thẻ tài khoản passkey (Của tôi). */
import { useEffect, useState } from 'react'
import { Notice, useToast } from '../design-system/ui'
import { IcShield } from '../design-system/icons'
import { useStored } from '../lib/storage'
import { STATUS_KEY, type SyncStatus } from '../sync/sync'
import { AUTH_ERROR_TEXT, SESSION_KEY, authEnabled, authErrorCode, createAccount, deleteAccount, passkeySupported, signIn, signOut, type AuthSession } from './passkey'

export function AccountCard({ compact = false }: { compact?: boolean }) {
  const [session] = useStored<AuthSession | null>(SESSION_KEY, null)
  const [status] = useStored<SyncStatus>(STATUS_KEY, { state: 'idle' })
  const [server, setServer] = useState<boolean | null | undefined>(undefined)
  const [busy, setBusy] = useState<'' | 'create' | 'login' | 'out' | 'delete'>('')
  const [err, setErr] = useState('')
  const [confirm, setConfirm] = useState<'' | 'out' | 'delete'>('')
  const toast = useToast()
  const supported = passkeySupported()

  useEffect(() => { if (!session) void authEnabled().then(setServer) }, [session])

  const run = async (kind: typeof busy, fn: () => Promise<unknown>, ok: string) => {
    setBusy(kind); setErr('')
    try { await fn(); toast(ok); setConfirm('') } catch (e) { setErr(AUTH_ERROR_TEXT[authErrorCode(e)]) } finally { setBusy('') }
  }

  if (!session) {
    const off = !supported || server === false || server === null
    return (
      <div className={`account-card ${compact ? 'compact' : ''}`}>
        <div className="account-ico" aria-hidden="true"><IcShield /></div>
        <div className="account-main">
          <b>Lưu hồ sơ vào tài khoản</b>
          <small>Đăng nhập bằng Face ID, vân tay hoặc mã máy — không cần mật khẩu. Mở KimKim trên máy khác là có lại hồ sơ.</small>
        </div>
        <div className="account-actions">
          <button className="btn btn-primary" disabled={off || !!busy} onClick={() => run('create', createAccount, 'Đã tạo tài khoản và lưu hồ sơ.')}>
            {busy === 'create' ? 'Đang tạo…' : 'Tạo tài khoản'}
          </button>
          <button className="btn btn-secondary" disabled={off || !!busy} onClick={() => run('login', signIn, 'Đã đăng nhập, hồ sơ đã về máy này.')}>
            {busy === 'login' ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </div>
        {!supported && <Notice>{AUTH_ERROR_TEXT.unsupported}</Notice>}
        {supported && server === false && <Notice>Máy chủ chưa bật đăng nhập.</Notice>}
        {supported && server === null && <Notice>{AUTH_ERROR_TEXT.network}</Notice>}
        {err && <Notice tone="son">{err}</Notice>}
      </div>
    )
  }

  const e2e = session.mode === 'prf'
  return (
    <div className={`account-card on ${compact ? 'compact' : ''}`}>
      <div className="account-ico" aria-hidden="true"><IcShield /></div>
      <div className="account-main">
        <b>Đã đăng nhập</b>
        <small>
          {status.state === 'syncing' ? 'Đang lưu…' : status.state === 'error' ? 'Chưa lưu được lần gần nhất' : 'Hồ sơ và nhật ký được lưu tự động'}
          {' · '}
          {e2e ? 'mã hoá đầu-cuối' : 'mã hoá trên máy chủ'}
        </small>
      </div>
      {!compact && (
        <>
          {!e2e && <p className="small muted account-note">Passkey trên máy này không hỗ trợ khoá riêng (PRF), nên máy chủ giữ mã mở dữ liệu của bạn. Dữ liệu vẫn được mã hoá khi lưu, nhưng không phải đầu-cuối.</p>}
          <div className="account-actions">
            {confirm === 'out' ? (
              <button className="btn btn-danger" disabled={!!busy} onClick={() => run('out', () => signOut(), 'Đã đăng xuất. Hồ sơ vẫn còn trên máy này.')}>Xác nhận đăng xuất</button>
            ) : (
              <button className="btn btn-secondary" onClick={() => setConfirm('out')}>Đăng xuất</button>
            )}
            {confirm === 'delete' ? (
              <button className="btn btn-danger" disabled={!!busy} onClick={() => run('delete', deleteAccount, 'Đã xoá tài khoản.')}>Xác nhận xoá tài khoản</button>
            ) : (
              <button className="btn btn-ghost" onClick={() => setConfirm('delete')}>Xoá tài khoản</button>
            )}
          </div>
          {confirm && <p className="small muted account-note">{confirm === 'out' ? 'Máy này ngừng lưu lên tài khoản; hồ sơ trên máy vẫn giữ.' : 'Xoá vĩnh viễn tài khoản và bản lưu trên máy chủ. Hồ sơ trên các máy vẫn còn. Passkey cũ có thể xoá trong cài đặt mật khẩu của máy.'}</p>}
        </>
      )}
      {err && <Notice tone="son">{err}</Notice>}
    </div>
  )
}
