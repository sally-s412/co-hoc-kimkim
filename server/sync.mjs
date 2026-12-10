// Đồng bộ nhiều máy — kho dữ liệu MÃ HOÁ ĐẦU-CUỐI.
// Máy chủ chỉ thấy: mã kho (128 bit, dẫn xuất từ mã đồng bộ), khối dữ liệu đã mã hoá AES-GCM, IV, số phiên bản,
// và SHA-256 của khoá xác thực. Không có khoá giải mã, không có tên/ngày sinh. Không ghi log mã kho hay nội dung.
import { createHash, timingSafeEqual } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createLimiter } from './handler.mjs'

const ID_RE = /^[0-9a-f]{32}$/
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/
const B64_RE = /^[A-Za-z0-9+/]+={0,2}$/
export const MAX_DATA_CHARS = 700_000 // ~512 KB sau mã hoá

const sha256 = (s) => createHash('sha256').update(s).digest('hex')
const sameHash = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** Kho trong bộ nhớ (kiểm thử). */
export function memoryStore() {
  const m = new Map()
  return { kind: 'memory', get: async (id) => m.get(id) ?? null, put: async (id, rec) => void m.set(id, rec), del: async (id) => void m.delete(id) }
}

/** Mỗi kho là một tệp JSON trong thư mục (cần ổ đĩa bền vững nếu chạy trên Render). */
export function fileStore(dir) {
  const f = (id) => join(dir, `${id}.json`)
  let ready = null
  const ensure = () => (ready ??= mkdir(dir, { recursive: true }))
  return {
    kind: 'file',
    async get(id) { try { return JSON.parse(await readFile(f(id), 'utf8')) } catch (e) { if (e.code === 'ENOENT') return null; throw e } },
    async put(id, rec) { await ensure(); const tmp = `${f(id)}.${process.pid}.tmp`; await writeFile(tmp, JSON.stringify(rec)); await rename(tmp, f(id)) },
    async del(id) { await rm(f(id), { force: true }) },
  }
}

/** Redis qua REST (định dạng Upstash: POST mảng lệnh, Bearer token). */
export function redisRestStore(url, token, fetchImpl = globalThis.fetch) {
  const cmd = async (...args) => {
    const r = await fetchImpl(url.replace(/\/$/, ''), { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(args) })
    if (!r.ok) throw new Error(`redis ${r.status}`)
    return (await r.json()).result
  }
  const k = (id) => `kimkim:sync:${id}`
  return {
    kind: 'redis',
    async get(id) { const v = await cmd('GET', k(id)); return v ? JSON.parse(v) : null },
    async put(id, rec) { await cmd('SET', k(id), JSON.stringify(rec)) },
    async del(id) { await cmd('DEL', k(id)) },
  }
}

export function storeFromEnv(env) {
  if (env.SYNC_REDIS_REST_URL && env.SYNC_REDIS_REST_TOKEN) return redisRestStore(env.SYNC_REDIS_REST_URL, env.SYNC_REDIS_REST_TOKEN)
  if (env.SYNC_DIR) return fileStore(env.SYNC_DIR)
  return null
}

async function readJson(req, max) {
  const chunks = []
  let n = 0
  for await (const c of req) {
    n += c.length
    if (n > max) { const e = new Error('too_large'); e.code = 'too_large'; throw e }
    chunks.push(c)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

export function createSyncHandler({ env, store = storeFromEnv(env), now = () => Date.now() }) {
  const allowed = (env.KIMKIM_ALLOWED_ORIGINS || 'https://kimkim-co-hoc.onrender.com,http://localhost:5173,http://localhost:4173')
    .split(',').map((s) => s.trim()).filter(Boolean)
  const limiter = createLimiter({ perWindow: Number(env.SYNC_RATE_PER_10MIN || 120), windowMs: 10 * 60 * 1000, perDay: Number(env.SYNC_RATE_PER_DAY || 3000), globalPerDay: Number(env.SYNC_DAILY_CAP || 200000), now })
  // khoá theo kho để hai yêu cầu ghi cùng lúc không đè nhau (một tiến trình)
  const locks = new Map()
  const withLock = async (id, fn) => {
    const prev = locks.get(id) ?? Promise.resolve()
    let release
    const next = new Promise((r) => (release = r))
    locks.set(id, prev.then(() => next))
    await prev
    try { return await fn() } finally { release(); if (locks.get(id) === next) locks.delete(id) }
  }

  return async function handleSync(req, res) {
    const origin = req.headers.origin
    const okOrigin = Boolean(origin && allowed.includes(origin))
    const cors = okOrigin ? { 'access-control-allow-origin': origin, vary: 'Origin', 'access-control-allow-headers': 'content-type, authorization', 'access-control-allow-methods': 'GET, PUT, DELETE, OPTIONS', 'access-control-max-age': '600' } : {}
    const send = (status, body, extra = {}) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors, ...extra }); res.end(JSON.stringify(body)) }
    const fail = (status, code, message, extra) => send(status, { error: { code, message } }, extra)
    const url = new URL(req.url, 'http://x')

    if (req.method === 'OPTIONS') { res.writeHead(okOrigin ? 204 : 403, cors).end(); return }
    if (url.pathname === '/api/sync/health' && req.method === 'GET') return send(200, { ok: true, enabled: Boolean(store), store: store?.kind ?? null, maxBytes: MAX_DATA_CHARS })

    const m = /^\/api\/sync\/vault\/([^/]+)$/.exec(url.pathname)
    if (!m) return fail(404, 'not_found', 'Không tìm thấy.')
    // Trình duyệt không gửi Origin cho GET cùng nguồn; khoá xác thực mới là lớp bảo vệ chính.
    if (origin && !okOrigin) return fail(403, 'origin', 'Nguồn gọi không được phép.')
    if (!store) return fail(503, 'not_configured', 'Máy chủ chưa bật đồng bộ.')
    const id = m[1]
    if (!ID_RE.test(id)) return fail(400, 'bad_id', 'Mã kho không hợp lệ.')
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
    if (!TOKEN_RE.test(token)) return fail(401, 'unauthorized', 'Thiếu khoá xác thực.')
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown'
    const rl = limiter(ip)
    if (!rl.ok) return fail(429, 'rate_limited', 'Đồng bộ quá nhanh — thử lại sau ít phút.', { 'retry-after': String(rl.retryAfter) })
    const authHash = sha256(token)

    try {
      if (req.method === 'GET') {
        const rec = await store.get(id)
        if (!rec) return fail(404, 'no_vault', 'Chưa có dữ liệu đồng bộ cho mã này.')
        if (!sameHash(rec.authHash, authHash)) return fail(403, 'forbidden', 'Khoá xác thực không khớp.')
        return send(200, { v: rec.v, iv: rec.iv, data: rec.data, updatedAt: rec.updatedAt })
      }
      if (req.method === 'PUT') {
        if (!String(req.headers['content-type'] || '').includes('application/json')) return fail(415, 'content_type', 'Cần JSON.')
        let body
        try { body = await readJson(req, MAX_DATA_CHARS + 2000) } catch (e) { return e.code === 'too_large' ? fail(413, 'too_large', 'Dữ liệu đồng bộ quá lớn.') : fail(400, 'bad_json', 'JSON không hợp lệ.') }
        const { iv, data, base } = body ?? {}
        if (typeof iv !== 'string' || iv.length !== 16 || !B64_RE.test(iv)) return fail(400, 'bad_request', 'IV không hợp lệ.')
        if (typeof data !== 'string' || !data || data.length > MAX_DATA_CHARS || !B64_RE.test(data)) return fail(400, 'bad_request', 'Dữ liệu không hợp lệ.')
        if (!(base === null || (Number.isInteger(base) && base >= 1))) return fail(400, 'bad_request', 'Phiên bản gốc không hợp lệ.')
        return await withLock(id, async () => {
          const cur = await store.get(id)
          if (cur && !sameHash(cur.authHash, authHash)) return fail(403, 'forbidden', 'Khoá xác thực không khớp.')
          const curV = cur?.v ?? null
          if (curV !== base) return fail(409, 'conflict', 'Dữ liệu trên máy chủ đã thay đổi.', { 'x-sync-version': String(curV ?? 0) })
          const v = (curV ?? 0) + 1
          await store.put(id, { v, iv, data, authHash, updatedAt: now() })
          return send(200, { v })
        })
      }
      if (req.method === 'DELETE') {
        return await withLock(id, async () => {
          const cur = await store.get(id)
          if (!cur) return send(200, { deleted: false })
          if (!sameHash(cur.authHash, authHash)) return fail(403, 'forbidden', 'Khoá xác thực không khớp.')
          await store.del(id)
          return send(200, { deleted: true })
        })
      }
      return fail(405, 'method', 'Phương thức không hỗ trợ.')
    } catch {
      if (env.KIMKIM_QUIET !== '1') console.log('[kimkim-sync] store error')
      return fail(502, 'store_error', 'Kho đồng bộ tạm thời không phản hồi.')
    }
  }
}
