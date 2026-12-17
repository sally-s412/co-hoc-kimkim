// Máy chủ đăng nhập passkey: nguồn gọi, phiên, dữ liệu khoá, hạn dùng thử thách.
import { describe, expect, it } from 'vitest'
import { EventEmitter, Readable } from 'node:stream'
import { createAuthHandler, memoryKv } from './auth.mjs'

const ORIGIN = 'https://kimkim.example'
function req({ method = 'POST', url, body, origin = ORIGIN, host = 'kimkim.example', token, ip = '9.9.9.9' }) {
  const r = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))])
  Object.assign(r, { method, url, socket: { remoteAddress: ip } })
  r.headers = { host, 'content-type': 'application/json', 'x-forwarded-for': ip, ...(origin ? { origin } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) }
  return r
}
function res() {
  const r = new EventEmitter()
  Object.assign(r, { status: 0, body: '' })
  r.writeHead = (s) => { r.status = s; return r }
  r.end = (b = '') => { r.body += b; return r }
  return r
}
const call = async (h, o) => { const x = res(); await h(req(o), x); return { status: x.status, json: x.body ? JSON.parse(x.body) : null } }
const env = {}

describe('Máy chủ đăng nhập passkey', () => {
  it('health; không có kho thì báo chưa bật', async () => {
    expect((await call(createAuthHandler({ env, kv: null }), { method: 'GET', url: '/api/auth/health' })).json).toMatchObject({ enabled: false })
    expect((await call(createAuthHandler({ env, kv: null }), { url: '/api/auth/login-options', body: {} })).status).toBe(503)
    expect((await call(createAuthHandler({ env, kv: memoryKv() }), { method: 'GET', url: '/api/auth/health' })).json).toMatchObject({ enabled: true, store: 'memory' })
  })

  it('bước passkey chỉ nhận cùng nguồn; rpID theo tên miền', async () => {
    const h = createAuthHandler({ env, kv: memoryKv() })
    expect((await call(h, { url: '/api/auth/register-options', body: {}, origin: 'https://evil.example' })).status).toBe(403)
    expect((await call(h, { url: '/api/auth/register-options', body: {}, origin: null })).status).toBe(403)
    const ok = await call(h, { url: '/api/auth/register-options', body: {} })
    expect(ok.status).toBe(200)
    expect(ok.json.options.rp.id).toBe('kimkim.example')
    expect(ok.json.options.authenticatorSelection.residentKey).toBe('required')
    const lo = await call(h, { url: '/api/auth/login-options', body: {} })
    expect(lo.json.options.allowCredentials ?? []).toEqual([])
  })

  it('thử thách dùng một lần; phản hồi giả bị từ chối', async () => {
    const h = createAuthHandler({ env, kv: memoryKv() })
    const { json } = await call(h, { url: '/api/auth/register-options', body: {} })
    const bad = { id: 'AAAAAAAAAAAAAAAAAAAAAA', rawId: 'AAAAAAAAAAAAAAAAAAAAAA', type: 'public-key', response: { clientDataJSON: 'e30', attestationObject: 'oA' }, clientExtensionResults: {} }
    expect((await call(h, { url: '/api/auth/register-verify', body: { flowId: json.flowId, response: bad } })).json.error.code).toBe('verify')
    expect((await call(h, { url: '/api/auth/register-verify', body: { flowId: json.flowId, response: bad } })).json.error.code).toBe('expired')
  })

  it('thao tác tài khoản cần phiên hợp lệ', async () => {
    const h = createAuthHandler({ env, kv: memoryKv() })
    expect((await call(h, { method: 'GET', url: '/api/auth/me', origin: null })).status).toBe(401)
    expect((await call(h, { method: 'GET', url: '/api/auth/me', origin: null, token: 'x'.repeat(43) })).status).toBe(401)
    expect((await call(h, { method: 'DELETE', url: '/api/auth/account', token: 'x'.repeat(43) })).status).toBe(401)
  })

  it('kiểm tra dữ liệu khoá và không cho hạ cấp từ PRF', async () => {
    const kv = memoryKv()
    const h = createAuthHandler({ env, kv })
    const token = 'S'.repeat(43)
    const { createHash } = await import('node:crypto')
    await kv.set('kimkim:auth:user:u1', { id: 'u1', createdAt: 1, creds: [], vault: null })
    await kv.set(`kimkim:auth:sess:${createHash('sha256').update(token).digest('hex')}`, { userId: 'u1' })
    const put = (vault) => call(h, { method: 'PUT', url: '/api/auth/vault', token, body: { vault } })
    expect((await put({ mode: 'server', blob: 'not a code' })).status).toBe(400)
    expect((await put({ mode: 'other', blob: 'x' })).status).toBe(400)
    expect((await put({ mode: 'prf', blob: 'v1.AAAA.BBBB' })).status).toBe(200)
    expect((await put({ mode: 'server', blob: 'ABCD-EFGH-JKMN-PQRS-TVWX-YZ01' })).status).toBe(409)
    expect((await call(h, { method: 'GET', url: '/api/auth/me', origin: null, token })).json.user.vault).toEqual({ mode: 'prf', blob: 'v1.AAAA.BBBB' })
  })

  it('hạn dùng trong kho bộ nhớ', async () => {
    let t = 0
    const kv = memoryKv(() => t)
    await kv.set('a', 1, 10)
    expect(await kv.get('a')).toBe(1)
    t = 11_000
    expect(await kv.get('a')).toBeNull()
  })
})
