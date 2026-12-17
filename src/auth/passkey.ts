/**
 * Tài khoản KimKim bằng passkey (Face ID, vân tay, mã PIN máy).
 *
 * Tài khoản chỉ giữ MÃ ĐỒNG BỘ. Hồ sơ và nhật ký vẫn nằm trong kho đồng bộ mã hoá đầu-cuối.
 * Mã đồng bộ được bọc bằng khoá dẫn xuất từ tiện ích PRF của passkey khi trình duyệt hỗ trợ,
 * nên máy chủ không đọc được. Nếu không có PRF, máy chủ giữ mã ở dạng thường và giao diện ghi rõ điều đó.
 */
import { API_BASE } from '../ai/client'
import { read, write } from '../lib/storage'
import { newSyncCode } from '../sync/crypto'
import { CONFIG_KEY, deleteRemote, disableHere, enableNew, joinWithCode, type SyncConfig } from '../sync/sync'

export const SESSION_KEY = 'auth.session'
export type VaultMode = 'prf' | 'server'
export interface AuthSession { token: string; userId: string; mode: VaultMode | null; at: number }
export interface AuthUser { id: string; createdAt: number; passkeys: number; vault: { mode: VaultMode; blob: string } | null }

export type AuthErrorCode = 'unsupported' | 'cancelled' | 'network' | 'not_configured' | 'expired' | 'verify' | 'no_account' | 'no_vault' | 'prf_missing' | 'rate_limited' | 'unauthorized' | 'server' | 'sync'
export const AUTH_ERROR_TEXT: Record<AuthErrorCode, string> = {
  unsupported: 'Trình duyệt này chưa hỗ trợ passkey. Hãy thử Safari (iPhone), Chrome hoặc Edge bản mới.',
  cancelled: 'Bạn đã huỷ, hoặc máy không có passkey nào của KimKim.',
  network: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
  not_configured: 'Máy chủ chưa bật đăng nhập (cần kho Redis trên Vercel).',
  expired: 'Phiên đã hết hạn, hãy thử lại.',
  verify: 'Không xác minh được passkey.',
  no_account: 'Passkey này không còn tài khoản (có thể đã bị xoá).',
  no_vault: 'Tài khoản chưa có dữ liệu. Hãy mở KimKim trên máy đã tạo tài khoản.',
  prf_missing: 'Tài khoản dùng bảo mật đầu-cuối nhưng passkey trên máy này không mở được khoá. Hãy dùng đúng passkey đã tạo (đồng bộ qua iCloud/Google), hoặc nhập mã đồng bộ.',
  rate_limited: 'Thử quá nhiều lần — đợi ít phút.',
  unauthorized: 'Phiên đăng nhập đã hết, hãy đăng nhập lại.',
  server: 'Máy chủ gặp lỗi tạm thời.',
  sync: 'Đăng nhập được nhưng chưa đồng bộ được dữ liệu. KimKim sẽ thử lại.',
}
export class AuthError extends Error {
  code: AuthErrorCode
  constructor(code: AuthErrorCode) { super(code); this.code = code }
}
export const authErrorCode = (e: unknown): AuthErrorCode => (e instanceof AuthError ? e.code : 'server')

// ——— mã hoá base64url ———
const toB64url = (b: ArrayBuffer | Uint8Array) => {
  const u = b instanceof Uint8Array ? b : new Uint8Array(b)
  let s = ''
  for (const x of u) s += String.fromCharCode(x)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const fromB64url = (s: string): Uint8Array<ArrayBuffer> => {
  const p = s.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(p + '='.repeat((4 - (p.length % 4)) % 4)), (c) => c.charCodeAt(0))
}
const enc = new TextEncoder()
const PRF_SALT = enc.encode('kimkim-account-v1:prf')

export const passkeySupported = () => typeof window !== 'undefined' && 'PublicKeyCredential' in window && typeof navigator.credentials?.create === 'function'

// ——— gọi máy chủ ———
async function api<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
  let r: Response
  const h: Record<string, string> = {}
  if (init.body) h['content-type'] = 'application/json'
  if (init.token) h.authorization = `Bearer ${init.token}`
  try {
    r = await fetch(`${API_BASE}/api/auth/${path}`, { ...init, headers: h, cache: 'no-store' })
  } catch {
    throw new AuthError('network')
  }
  let j: { error?: { code?: string } } & Record<string, unknown> = {}
  try { j = await r.json() } catch { throw new AuthError(r.ok ? 'server' : 'not_configured') }
  if (!r.ok) {
    const c = j.error?.code
    if (c === 'not_configured') throw new AuthError('not_configured')
    if (c === 'expired') throw new AuthError('expired')
    if (c === 'no_account') throw new AuthError('no_account')
    if (c === 'rate_limited') throw new AuthError('rate_limited')
    if (c === 'unauthorized') throw new AuthError('unauthorized')
    if (c === 'verify') throw new AuthError('verify')
    throw new AuthError('server')
  }
  return j as T
}

/** Máy chủ có bật đăng nhập không. null = mất mạng. */
export async function authEnabled(): Promise<boolean | null> {
  try {
    const r = await fetch(`${API_BASE}/api/auth/health`, { cache: 'no-store' })
    if (!r.ok) return false
    return Boolean(((await r.json()) as { enabled?: boolean }).enabled)
  } catch {
    return null
  }
}

// ——— WebAuthn ———
type Json = Record<string, unknown>
type PrfResults = { enabled?: boolean; results?: { first?: ArrayBuffer } }

function serialize(c: PublicKeyCredential): Json {
  const r = c.response as AuthenticatorAttestationResponse & AuthenticatorAssertionResponse
  const response: Json = { clientDataJSON: toB64url(r.clientDataJSON) }
  if ('attestationObject' in r && r.attestationObject) {
    response.attestationObject = toB64url(r.attestationObject)
    response.transports = typeof r.getTransports === 'function' ? r.getTransports() : []
  } else {
    response.authenticatorData = toB64url(r.authenticatorData)
    response.signature = toB64url(r.signature)
    if (r.userHandle) response.userHandle = toB64url(r.userHandle)
  }
  // không gửi kết quả PRF lên máy chủ
  return { id: c.id, rawId: toB64url(c.rawId), type: c.type, response, clientExtensionResults: {}, authenticatorAttachment: c.authenticatorAttachment ?? undefined }
}
const prfOf = (c: PublicKeyCredential) => (c.getClientExtensionResults() as { prf?: PrfResults }).prf

async function ceremony<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (e) {
    const n = (e as DOMException)?.name
    if (n === 'NotAllowedError' || n === 'AbortError') throw new AuthError('cancelled')
    if (n === 'NotSupportedError' || n === 'SecurityError') throw new AuthError('unsupported')
    throw e
  }
}

async function createPasskey(o: Json): Promise<PublicKeyCredential> {
  const user = o.user as Json
  const pub = {
    ...o,
    challenge: fromB64url(o.challenge as string),
    user: { ...user, id: fromB64url(user.id as string) },
    excludeCredentials: ((o.excludeCredentials as Json[]) ?? []).map((x) => ({ ...x, id: fromB64url(x.id as string) })),
    extensions: { ...(o.extensions as Json), prf: { eval: { first: PRF_SALT } } },
  } as unknown as PublicKeyCredentialCreationOptions
  const c = await ceremony(() => navigator.credentials.create({ publicKey: pub }))
  if (!c) throw new AuthError('cancelled')
  return c as PublicKeyCredential
}

async function getPasskey(o: Json): Promise<PublicKeyCredential> {
  const pub = {
    ...o,
    challenge: fromB64url(o.challenge as string),
    allowCredentials: ((o.allowCredentials as Json[]) ?? []).map((x) => ({ ...x, id: fromB64url(x.id as string) })),
    extensions: { prf: { eval: { first: PRF_SALT } } },
  } as unknown as PublicKeyCredentialRequestOptions
  const c = await ceremony(() => navigator.credentials.get({ publicKey: pub }))
  if (!c) throw new AuthError('cancelled')
  return c as PublicKeyCredential
}

// ——— bọc mã đồng bộ bằng khoá PRF ———
async function prfKey(secret: ArrayBuffer) {
  const ikm = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('kimkim-account-v1'), info: enc.encode('wrap-sync-code') }, ikm, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
export async function wrapCode(code: string, secret: ArrayBuffer): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode('kimkim-code') }, await prfKey(secret), enc.encode(code))
  return `v1.${toB64url(iv)}.${toB64url(ct)}`
}
export async function unwrapCode(blob: string, secret: ArrayBuffer): Promise<string> {
  const [v, iv, ct] = blob.split('.')
  if (v !== 'v1' || !iv || !ct) throw new AuthError('prf_missing')
  try {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64url(iv), additionalData: enc.encode('kimkim-code') }, await prfKey(secret), fromB64url(ct))
    return new TextDecoder().decode(pt)
  } catch {
    throw new AuthError('prf_missing')
  }
}

// ——— luồng chính ———
const saveSession = (token: string, user: AuthUser) => write(SESSION_KEY, { token, userId: user.id, mode: user.vault?.mode ?? null, at: Date.now() } satisfies AuthSession)
export const getSession = () => read<AuthSession | null>(SESSION_KEY, null)

async function ensureSyncCode(): Promise<string> {
  const cfg = read<SyncConfig | null>(CONFIG_KEY, null)
  if (cfg?.code) return cfg.code
  const code = newSyncCode()
  try { await enableNew(code) } catch { throw new AuthError('sync') }
  return code
}

/** Tạo tài khoản: tạo passkey, bật đồng bộ (nếu chưa), cất mã đồng bộ vào tài khoản. */
export async function createAccount(): Promise<AuthUser> {
  if (!passkeySupported()) throw new AuthError('unsupported')
  const code = await ensureSyncCode()
  const { flowId, options } = await api<{ flowId: string; options: Json }>('register-options', { method: 'POST', body: '{}' })
  const cred = await createPasskey(options)
  const reg = await api<{ token: string; user: AuthUser }>('register-verify', { method: 'POST', body: JSON.stringify({ flowId, response: serialize(cred) }) })
  let secret = prfOf(cred)?.results?.first
  if (!secret && prfOf(cred)?.enabled) {
    // Một số trình duyệt chỉ trả khoá PRF khi đăng nhập: xác thực thêm một lần.
    try {
      const lo = await api<{ flowId: string; options: Json }>('login-options', { method: 'POST', body: '{}' })
      const a = await getPasskey({ ...lo.options, allowCredentials: [{ id: cred.id, type: 'public-key' }] })
      await api('login-verify', { method: 'POST', body: JSON.stringify({ flowId: lo.flowId, response: serialize(a) }) })
      secret = prfOf(a)?.results?.first
    } catch { /* dùng chế độ máy chủ */ }
  }
  const vault = secret ? { mode: 'prf' as const, blob: await wrapCode(code, secret) } : { mode: 'server' as const, blob: code }
  const done = await api<{ user: AuthUser }>('vault', { method: 'PUT', token: reg.token, body: JSON.stringify({ vault }) })
  saveSession(reg.token, done.user)
  return done.user
}

/** Đăng nhập: xác thực passkey, mở mã đồng bộ, kéo dữ liệu về và gộp với máy này. */
export async function signIn(): Promise<AuthUser> {
  if (!passkeySupported()) throw new AuthError('unsupported')
  const { flowId, options } = await api<{ flowId: string; options: Json }>('login-options', { method: 'POST', body: '{}' })
  const cred = await getPasskey(options)
  const r = await api<{ token: string; user: AuthUser }>('login-verify', { method: 'POST', body: JSON.stringify({ flowId, response: serialize(cred) }) })
  const v = r.user.vault
  if (!v) throw new AuthError('no_vault')
  let code: string
  if (v.mode === 'prf') {
    const secret = prfOf(cred)?.results?.first
    if (!secret) throw new AuthError('prf_missing')
    code = await unwrapCode(v.blob, secret)
  } else code = v.blob
  saveSession(r.token, r.user)
  const cur = read<SyncConfig | null>(CONFIG_KEY, null)
  if (cur?.code !== code) {
    try { await joinWithCode(code) } catch { throw new AuthError('sync') }
  }
  return r.user
}

/** Đăng xuất trên máy này: dừng đồng bộ, giữ dữ liệu trên máy (tuỳ chọn xoá). */
export async function signOut(opts: { wipeLocal?: boolean } = {}) {
  const s = getSession()
  if (s) { try { await api('logout', { method: 'POST', token: s.token, body: '{}' }) } catch { /* vẫn đăng xuất trên máy */ } }
  write(SESSION_KEY, null)
  disableHere()
  if (opts.wipeLocal) {
    write('profiles', [])
    write('journal', [])
  }
}

/** Xoá tài khoản và dữ liệu đồng bộ trên máy chủ. Dữ liệu trên máy này giữ nguyên. */
export async function deleteAccount() {
  const s = getSession()
  if (!s) return
  try { await deleteRemote() } catch { /* kho có thể đã bị xoá */ }
  await api('account', { method: 'DELETE', token: s.token })
  write(SESSION_KEY, null)
}

export async function refreshMe(): Promise<AuthUser | null> {
  const s = getSession()
  if (!s) return null
  try {
    const r = await api<{ user: AuthUser }>('me', { token: s.token })
    return r.user
  } catch (e) {
    if (e instanceof AuthError && e.code === 'unauthorized') write(SESSION_KEY, null)
    return null
  }
}
