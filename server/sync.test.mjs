// Máy chủ đồng bộ: xác thực, phiên bản/xung đột, giới hạn, kho tệp, không log mã kho.
import { describe, expect, it, vi } from 'vitest'
import { EventEmitter, Readable } from 'node:stream'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createSyncHandler, fileStore, memoryStore, redisEnv, redisRestStore } from './sync.mjs'
import { startRedis, hasRedis } from './redis-test-helper.mjs'

const ORIGIN = 'https://kimkim-co-hoc.onrender.com'
const ID = 'a'.repeat(32)
const TOKEN = 'T'.repeat(43)
const OTHER = 'U'.repeat(43)
const blob = (base, data = 'QUJD') => ({ iv: 'AAAAAAAAAAAAAAAA', data, base })

function req({ method = 'GET', url = `/api/sync/vault/${ID}`, body, origin = ORIGIN, token = TOKEN, ip = '9.9.9.9' }) {
  const r = Readable.from(body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))])
  Object.assign(r, { method, url, socket: { remoteAddress: ip } })
  r.headers = { 'content-type': 'application/json', ...(origin ? { origin } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}), 'x-forwarded-for': ip }
  return r
}
function res() {
  const r = new EventEmitter()
  Object.assign(r, { status: 0, headers: {}, body: '', writableEnded: false })
  r.writeHead = (s, h = {}) => { r.status = s; r.headers = h; return r }
  r.end = (b = '') => { r.body += b; r.writableEnded = true; return r }
  return r
}
const call = async (h, o) => { const x = res(); await h(req(o), x); return { status: x.status, json: x.body ? JSON.parse(x.body) : null, headers: x.headers } }
const env = { KIMKIM_QUIET: '1' }

describe('Máy chủ đồng bộ', () => {
  it('health báo trạng thái kho', async () => {
    expect((await call(createSyncHandler({ env, store: null }), { url: '/api/sync/health' })).json).toMatchObject({ enabled: false, store: null })
    expect((await call(createSyncHandler({ env, store: memoryStore() }), { url: '/api/sync/health' })).json).toMatchObject({ enabled: true, store: 'memory' })
  })

  it('tạo kho, đọc lại, cập nhật theo phiên bản; xung đột → 409', async () => {
    const h = createSyncHandler({ env, store: memoryStore() })
    expect((await call(h, {})).status).toBe(404)
    expect((await call(h, { method: 'PUT', body: blob(null) })).json).toEqual({ v: 1 })
    expect((await call(h, { method: 'PUT', body: blob(null) })).status).toBe(409) // đã có kho, base phải là 1
    const g = await call(h, {})
    expect(g.json).toMatchObject({ v: 1, iv: 'AAAAAAAAAAAAAAAA', data: 'QUJD' })
    expect(g.json.authHash).toBeUndefined()
    expect((await call(h, { method: 'PUT', body: blob(1, 'REVG') })).json).toEqual({ v: 2 })
    const c = await call(h, { method: 'PUT', body: blob(1, 'WFla') })
    expect(c.status).toBe(409)
    expect(c.headers['x-sync-version']).toBe('2')
  })

  it('sai khoá xác thực không đọc, không ghi, không xoá được', async () => {
    const h = createSyncHandler({ env, store: memoryStore() })
    await call(h, { method: 'PUT', body: blob(null) })
    expect((await call(h, { token: OTHER })).status).toBe(403)
    expect((await call(h, { method: 'PUT', token: OTHER, body: blob(1) })).status).toBe(403)
    expect((await call(h, { method: 'DELETE', token: OTHER })).status).toBe(403)
    expect((await call(h, { token: null })).status).toBe(401)
    expect((await call(h, {})).status).toBe(200)
  })

  it('xoá kho', async () => {
    const h = createSyncHandler({ env, store: memoryStore() })
    await call(h, { method: 'PUT', body: blob(null) })
    expect((await call(h, { method: 'DELETE' })).json).toEqual({ deleted: true })
    expect((await call(h, {})).status).toBe(404)
  })

  it('kiểm tra đầu vào: nguồn gọi, mã kho, IV, dữ liệu, kích thước, chưa cấu hình', async () => {
    const h = createSyncHandler({ env, store: memoryStore() })
    expect((await call(h, { origin: 'https://evil.example' })).status).toBe(403)
    expect((await call(h, { origin: null })).status).toBe(404) // cùng nguồn (không có Origin) vẫn được phục vụ
    expect((await call(h, { url: '/api/sync/vault/../../etc' })).status).toBe(404)
    expect((await call(h, { url: '/api/sync/vault/ZZZ' })).status).toBe(400)
    expect((await call(h, { method: 'PUT', body: { iv: 'x', data: 'QUJD', base: null } })).status).toBe(400)
    expect((await call(h, { method: 'PUT', body: { iv: 'AAAAAAAAAAAAAAAA', data: '<script>', base: null } })).status).toBe(400)
    expect((await call(h, { method: 'PUT', body: blob(null, 'A'.repeat(800_000)) })).status).toBe(413)
    expect((await call(createSyncHandler({ env, store: null }), {})).status).toBe(503)
  })

  it('giới hạn tần suất theo IP', async () => {
    const h = createSyncHandler({ env: { ...env, SYNC_RATE_PER_10MIN: '3' }, store: memoryStore() })
    for (let i = 0; i < 3; i++) expect((await call(h, {})).status).toBe(404)
    const r = await call(h, {})
    expect(r.status).toBe(429)
    expect(r.headers['retry-after']).toBeDefined()
  })

  it('hai yêu cầu ghi đồng thời cùng base: chỉ một thành công', async () => {
    const h = createSyncHandler({ env, store: memoryStore() })
    await call(h, { method: 'PUT', body: blob(null) })
    const [a, b] = await Promise.all([call(h, { method: 'PUT', body: blob(1, 'REVG') }), call(h, { method: 'PUT', body: blob(1, 'WFla') })])
    expect([a.status, b.status].sort()).toEqual([200, 409])
  })

  it('kho tệp: ghi/đọc/xoá; tệp chỉ chứa dữ liệu mã hoá + băm khoá', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'kk-sync-'))
    try {
      const h = createSyncHandler({ env, store: fileStore(dir) })
      await call(h, { method: 'PUT', body: blob(null) })
      const files = await readdir(dir)
      expect(files).toEqual([`${ID}.json`])
      const raw = await readFile(join(dir, files[0]), 'utf8')
      expect(raw).not.toContain(TOKEN)
      expect(JSON.parse(raw)).toMatchObject({ v: 1, data: 'QUJD' })
      expect((await call(h, {})).json.v).toBe(1)
      await call(h, { method: 'DELETE' })
      expect(await readdir(dir)).toEqual([])
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('kho Redis REST gửi đúng lệnh, có Bearer token', async () => {
    const calls = []
    const fake = async (url, init) => { calls.push({ url, init }); return new Response(JSON.stringify({ result: [] })) }
    const s = redisRestStore('https://redis.example/', 'secret-token', fake)
    expect(await s.get(ID)).toBeNull()
    expect(calls[0].url).toBe('https://redis.example')
    expect(calls[0].init.headers.authorization).toBe('Bearer secret-token')
    expect(JSON.parse(calls[0].init.body)).toEqual(['HGETALL', `kimkim:vault:${ID}`])
  })

  it('nhận biến môi trường Redis của Vercel/Upstash', () => {
    expect(redisEnv({})).toBeNull()
    expect(redisEnv({ KV_REST_API_URL: 'https://a', KV_REST_API_TOKEN: 't' })).toEqual({ url: 'https://a', token: 't' })
    expect(redisEnv({ UPSTASH_REDIS_REST_URL: 'https://b', UPSTASH_REDIS_REST_TOKEN: 'u' })).toEqual({ url: 'https://b', token: 'u' })
    expect(redisEnv({ SYNC_REDIS_REST_URL: 'https://c', SYNC_REDIS_REST_TOKEN: 'v', KV_REST_API_URL: 'https://a', KV_REST_API_TOKEN: 't' }).url).toBe('https://c')
  })

  it('cho phép gọi cùng tên miền (app và API chung địa chỉ), chặn trang khác', async () => {
    const h = createSyncHandler({ env, store: memoryStore() })
    const r1 = req({ method: 'PUT', body: blob(null), origin: 'https://kimkim-abc.vercel.app' })
    r1.headers.host = 'kimkim-abc.vercel.app'
    const same = res()
    await h(r1, same)
    expect(same.status).toBe(200)
    const r2 = req({ origin: 'https://evil.example' })
    r2.headers.host = 'kimkim-abc.vercel.app'
    const other = res()
    await h(r2, other)
    expect(other.status).toBe(403)
  })

  it.skipIf(!hasRedis)('Redis thật: ghi nguyên khối theo phiên bản, 409, sai khoá, xoá', async () => {
    const { fetchImpl, stop } = await startRedis()
    try {
      const h = createSyncHandler({ env, store: redisRestStore('http://redis.local', 'tok', fetchImpl) })
      expect((await call(h, {})).status).toBe(404)
      expect((await call(h, { method: 'PUT', body: blob(null) })).json).toEqual({ v: 1 })
      const c = await call(h, { method: 'PUT', body: blob(null) })
      expect(c.status).toBe(409)
      expect(c.headers['x-sync-version']).toBe('1')
      expect((await call(h, { method: 'PUT', body: blob(1, 'REVG') })).json).toEqual({ v: 2 })
      expect((await call(h, {})).json).toMatchObject({ v: 2, data: 'REVG' })
      expect((await call(h, { token: OTHER })).status).toBe(403)
      expect((await call(h, { method: 'PUT', body: blob(2), token: OTHER })).status).toBe(403)
      // 5 lần ghi đồng thời từ cùng phiên bản gốc → đúng 1 lần thành công
      const rs = await Promise.all([1, 2, 3, 4, 5].map(() => call(h, { method: 'PUT', body: blob(2) })))
      expect(rs.filter((r) => r.status === 200)).toHaveLength(1)
      expect(rs.filter((r) => r.status === 409)).toHaveLength(4)
      expect((await call(h, { method: 'DELETE', token: OTHER })).status).toBe(403)
      expect((await call(h, { method: 'DELETE' })).json).toEqual({ deleted: true })
      expect((await call(h, { method: 'DELETE' })).json).toEqual({ deleted: false })
      expect((await call(h, {})).status).toBe(404)
    } finally {
      await stop()
    }
  })

  it('không ghi log mã kho hay khoá kể cả khi kho lỗi', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const broken = { kind: 'memory', get: async () => { throw new Error('boom ' + ID) }, put: async () => {}, del: async () => {} }
    const h = createSyncHandler({ env: {}, store: broken })
    expect((await call(h, {})).status).toBe(502)
    const logged = spy.mock.calls.flat().join(' ')
    spy.mockRestore()
    expect(logged).not.toContain(ID)
    expect(logged).not.toContain(TOKEN)
  })
})
