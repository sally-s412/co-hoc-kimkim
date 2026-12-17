// Đăng nhập bằng passkey (WebAuthn) — tài khoản chỉ để GIỮ MÃ ĐỒNG BỘ, không chứa hồ sơ.
//
// Máy chủ lưu: khoá công khai của passkey, bộ đếm, và "mã đồng bộ đã bọc":
//   - mode 'prf'   : mã đồng bộ được mã hoá trên trình duyệt bằng khoá dẫn xuất từ tiện ích PRF của passkey
//                    → máy chủ KHÔNG giải được, hồ sơ vẫn mã hoá đầu-cuối như trước.
//   - mode 'server': trình duyệt/trình quản lý passkey không hỗ trợ PRF → máy chủ giữ mã đồng bộ ở dạng thường.
//                    Giao diện ghi rõ mức bảo mật này.
// Hồ sơ, nhật ký vẫn nằm trong kho đồng bộ (sync.mjs), mã hoá bằng khoá suy ra từ mã đồng bộ.
// Không ghi log mã định danh, khoá hay nội dung.
import { createHash, randomBytes } from 'node:crypto'
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from '@simplewebauthn/server'
import { createLimiter, originAllowed } from './handler.mjs'
import { redisEnv } from './sync.mjs'

const b64url = (buf) => Buffer.from(buf).toString('base64url')
const unb64url = (s) => new Uint8Array(Buffer.from(s, 'base64url'))
const sha256 = (s) => createHash('sha256').update(s).digest('hex')
const ID_RE = /^[A-Za-z0-9_-]{16,64}$/
const CRED_RE = /^[A-Za-z0-9_-]{16,1400}$/
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/
const BLOB_RE = /^[A-Za-z0-9_.-]{1,400}$/
const CODE_RE = /^[0-9A-Z]{4}(-[0-9A-Z]{4}){5}$/

export const CHALLENGE_TTL = 300
export const SESSION_TTL = 30 * 86400
export const ACCOUNT_TTL = 400 * 86400

/** Kho khoá-giá trị JSON có hạn dùng. */
export function memoryKv(now = () => Date.now()) {
  const m = new Map()
  const live = (k) => { const e = m.get(k); if (!e) return null; if (e.exp && e.exp <= now()) { m.delete(k); return null } return e }
  return {
    kind: 'memory',
    get: async (k) => live(k)?.v ?? null,
    set: async (k, v, ttl) => void m.set(k, { v, exp: ttl ? now() + ttl * 1000 : 0 }),
    take: async (k) => { const e = live(k); m.delete(k); return e?.v ?? null },
    del: async (k) => void m.delete(k),
  }
}

export function redisKv(url, token, fetchImpl = globalThis.fetch) {
  const cmd = async (...args) => {
    const r = await fetchImpl(url.replace(/\/$/, ''), { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(args) })
    if (!r.ok) throw new Error(`redis ${r.status}`)
    const j = await r.json()
    if (j.error) throw new Error('redis error')
    return j.result
  }
  const parse = (s) => (s == null ? null : JSON.parse(s))
  return {
    kind: 'redis',
    get: async (k) => parse(await cmd('GET', k)),
    set: async (k, v, ttl) => { await (ttl ? cmd('SET', k, JSON.stringify(v), 'EX', String(ttl)) : cmd('SET', k, JSON.stringify(v))) },
    take: async (k) => parse(await cmd('GETDEL', k)),
    del: async (k) => { await cmd('DEL', k) },
  }
}

export function kvFromEnv(env) {
  const r = redisEnv(env)
  if (r) return redisKv(r.url, r.token)
  if (env.AUTH_MEMORY === '1' || env.SYNC_DIR) return memoryKv() // chạy thử trên máy
  return null
}

const K = {
  chal: (id) => `kimkim:auth:chal:${id}`,
  user: (id) => `kimkim:auth:user:${id}`,
  cred: (id) => `kimkim:auth:cred:${sha256(id)}`,
  sess: (t) => `kimkim:auth:sess:${sha256(t)}`,
}

async function readJson(req, max = 24_000) {
  const chunks = []
  let n = 0
  for await (const c of req) {
    n += c.length
    if (n > max) { const e = new Error('too_large'); e.code = 'too_large'; throw e }
    chunks.push(c)
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}
}

const validVault = (v) => v && ((v.mode === 'prf' && typeof v.blob === 'string' && BLOB_RE.test(v.blob)) || (v.mode === 'server' && typeof v.blob === 'string' && CODE_RE.test(v.blob)))

export function createAuthHandler({ env, kv = kvFromEnv(env), now = () => Date.now() }) {
  const allowed = (env.KIMKIM_ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4173').split(',').map((s) => s.trim()).filter(Boolean)
  const rpName = env.KIMKIM_RP_NAME || 'KimKim Cổ Học'
  const limiter = createLimiter({ perWindow: Number(env.AUTH_RATE_PER_10MIN || 40), windowMs: 10 * 60 * 1000, perDay: Number(env.AUTH_RATE_PER_DAY || 400), globalPerDay: Number(env.AUTH_DAILY_CAP || 50000), now })

  const newSession = async (userId) => {
    const token = b64url(randomBytes(32))
    await kv.set(K.sess(token), { userId, at: now() }, SESSION_TTL)
    return token
  }
  const sessionUser = async (req) => {
    const t = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
    if (!TOKEN_RE.test(t)) return null
    const s = await kv.get(K.sess(t))
    if (!s) return null
    const u = await kv.get(K.user(s.userId))
    return u ? { user: u, token: t } : null
  }
  const publicUser = (u) => ({ id: u.id, createdAt: u.createdAt, passkeys: u.creds.length, vault: u.vault ? { mode: u.vault.mode, blob: u.vault.blob } : null })

  return async function handleAuth(req, res) {
    const origin = req.headers.origin
    const send = (status, body) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)) }
    const fail = (status, code, message) => send(status, { error: { code, message } })
    const url = new URL(req.url, 'http://x')
    const action = url.pathname.replace(/^\/api\/auth\/?/, '')

    if (action === 'health' && req.method === 'GET') return send(200, { ok: true, enabled: Boolean(kv), store: kv?.kind ?? null })
    if (!kv) return fail(503, 'not_configured', 'Máy chủ chưa bật đăng nhập.')
    // WebAuthn gắn với tên miền: các bước passkey chỉ nhận yêu cầu cùng nguồn (hoặc nguồn được phép).
    // Các bước còn lại xác thực bằng token phiên; trình duyệt không gửi Origin cho GET cùng nguồn.
    const ceremony = /^(register|login)-/.test(action)
    if ((ceremony || origin) && (!origin || !originAllowed(req, allowed))) return fail(403, 'origin', 'Nguồn gọi không được phép.')
    const rpID = ceremony ? new URL(origin).hostname : ''
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown'
    const rl = limiter(ip)
    if (!rl.ok) return fail(429, 'rate_limited', 'Thử lại sau ít phút.')

    let body = {}
    if (req.method === 'POST' || req.method === 'PUT') {
      try { body = await readJson(req) } catch (e) { return e.code === 'too_large' ? fail(413, 'too_large', 'Yêu cầu quá lớn.') : fail(400, 'bad_json', 'JSON không hợp lệ.') }
    }

    try {
      if (action === 'register-options' && req.method === 'POST') {
        const userId = b64url(randomBytes(16))
        const options = await generateRegistrationOptions({
          rpName, rpID, userName: 'KimKim', userDisplayName: 'Tài khoản KimKim', userID: unb64url(userId), attestationType: 'none',
          authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'preferred' },
        })
        const flowId = b64url(randomBytes(16))
        await kv.set(K.chal(flowId), { kind: 'reg', challenge: options.challenge, userId, rpID, origin }, CHALLENGE_TTL)
        return send(200, { flowId, options })
      }

      if (action === 'register-verify' && req.method === 'POST') {
        if (!ID_RE.test(String(body.flowId || ''))) return fail(400, 'bad_request', 'Thiếu mã phiên.')
        const flow = await kv.take(K.chal(body.flowId))
        if (!flow || flow.kind !== 'reg' || flow.origin !== origin) return fail(400, 'expired', 'Phiên tạo passkey đã hết hạn, hãy thử lại.')
        let v
        try {
          v = await verifyRegistrationResponse({ response: body.response, expectedChallenge: flow.challenge, expectedOrigin: origin, expectedRPID: flow.rpID, requireUserVerification: false })
        } catch { return fail(400, 'verify', 'Không xác minh được passkey.') }
        if (!v.verified || !v.registrationInfo) return fail(400, 'verify', 'Không xác minh được passkey.')
        const c = v.registrationInfo.credential
        const user = { id: flow.userId, createdAt: now(), creds: [{ id: c.id, publicKey: b64url(c.publicKey), counter: c.counter, transports: c.transports ?? [], createdAt: now() }], vault: null }
        await kv.set(K.user(user.id), user, ACCOUNT_TTL)
        await kv.set(K.cred(c.id), user.id, ACCOUNT_TTL)
        return send(200, { token: await newSession(user.id), user: publicUser(user) })
      }

      if (action === 'login-options' && req.method === 'POST') {
        const options = await generateAuthenticationOptions({ rpID, userVerification: 'preferred', allowCredentials: [] })
        const flowId = b64url(randomBytes(16))
        await kv.set(K.chal(flowId), { kind: 'login', challenge: options.challenge, rpID, origin }, CHALLENGE_TTL)
        return send(200, { flowId, options })
      }

      if (action === 'login-verify' && req.method === 'POST') {
        if (!ID_RE.test(String(body.flowId || ''))) return fail(400, 'bad_request', 'Thiếu mã phiên.')
        const flow = await kv.take(K.chal(body.flowId))
        if (!flow || flow.kind !== 'login' || flow.origin !== origin) return fail(400, 'expired', 'Phiên đăng nhập đã hết hạn, hãy thử lại.')
        const credId = String(body.response?.id || '')
        if (!CRED_RE.test(credId)) return fail(400, 'bad_request', 'Passkey không hợp lệ.')
        const userId = await kv.get(K.cred(credId))
        const user = userId ? await kv.get(K.user(userId)) : null
        const cred = user?.creds.find((x) => x.id === credId)
        if (!user || !cred) return fail(404, 'no_account', 'Passkey này không còn tài khoản trên máy chủ.')
        let v
        try {
          v = await verifyAuthenticationResponse({ response: body.response, expectedChallenge: flow.challenge, expectedOrigin: origin, expectedRPID: flow.rpID, requireUserVerification: false, credential: { id: cred.id, publicKey: unb64url(cred.publicKey), counter: cred.counter, transports: cred.transports } })
        } catch { return fail(401, 'verify', 'Không xác minh được passkey.') }
        if (!v.verified) return fail(401, 'verify', 'Không xác minh được passkey.')
        cred.counter = v.authenticationInfo.newCounter
        cred.usedAt = now()
        await kv.set(K.user(user.id), user, ACCOUNT_TTL)
        await kv.set(K.cred(cred.id), user.id, ACCOUNT_TTL)
        return send(200, { token: await newSession(user.id), user: publicUser(user) })
      }

      const s = await sessionUser(req)
      if (!s) return fail(401, 'unauthorized', 'Phiên đăng nhập đã hết, hãy đăng nhập lại.')

      if (action === 'me' && req.method === 'GET') return send(200, { user: publicUser(s.user) })

      if (action === 'vault' && req.method === 'PUT') {
        if (!validVault(body.vault)) return fail(400, 'bad_request', 'Dữ liệu khoá không hợp lệ.')
        // không cho hạ từ 'prf' xuống 'server'
        if (s.user.vault?.mode === 'prf' && body.vault.mode !== 'prf') return fail(409, 'downgrade', 'Tài khoản đã dùng bảo mật đầu-cuối.')
        s.user.vault = { mode: body.vault.mode, blob: body.vault.blob, at: now() }
        await kv.set(K.user(s.user.id), s.user, ACCOUNT_TTL)
        return send(200, { user: publicUser(s.user) })
      }

      if (action === 'logout' && req.method === 'POST') {
        await kv.del(K.sess(s.token))
        return send(200, { ok: true })
      }

      if (action === 'account' && req.method === 'DELETE') {
        for (const c of s.user.creds) await kv.del(K.cred(c.id))
        await kv.del(K.user(s.user.id))
        await kv.del(K.sess(s.token))
        return send(200, { deleted: true })
      }

      return fail(404, 'not_found', 'Không tìm thấy.')
    } catch {
      return fail(500, 'server', 'Lỗi máy chủ.')
    }
  }
}
