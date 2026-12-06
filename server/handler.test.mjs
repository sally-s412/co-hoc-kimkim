// Máy chủ KimKim AI: kiểm tra yêu cầu, giới hạn, lỗi nhà cung cấp, không lộ khoá, không log nội dung.
import { describe, expect, it, vi } from 'vitest'
import { EventEmitter, Readable } from 'node:stream'
import { checkToolCalls, createHandler, createLimiter, validateChatRequest } from './handler.mjs'

const ORIGIN = 'https://kimkim-co-hoc.onrender.com'
function mockReq({ method = 'POST', url = '/api/kimkim/chat', body, origin = ORIGIN, ip = '1.1.1.1' }) {
  const r = Readable.from(body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))])
  r.method = method
  r.url = url
  r.headers = { 'content-type': 'application/json', ...(origin ? { origin } : {}), 'x-forwarded-for': ip }
  r.socket = { remoteAddress: ip }
  return r
}
function mockRes() {
  const res = new EventEmitter()
  res.status = 0
  res.headers = {}
  res.body = ''
  res.writableEnded = false
  res.writeHead = (s, h = {}) => { res.status = s; res.headers = h; return res }
  res.end = (b = '') => { res.body += b; res.writableEnded = true; return res }
  return res
}
const call = async (h, opts) => { const res = mockRes(); await h(mockReq(opts), res); return { status: res.status, json: res.body ? JSON.parse(res.body) : null, headers: res.headers } }
const goodBody = { messages: [{ role: 'user', content: 'Hôm nay là ngày gì?' }], context: { screen: 'home' }, shared_profiles: [], today: '2026-12-06' }
const env = { ANTHROPIC_API_KEY: 'sk-test-secret', KIMKIM_QUIET: '1' }

describe('validateChatRequest', () => {
  it('Nhận yêu cầu hợp lệ', () => expect(validateChatRequest(goodBody).ok).toBe(true))
  it('Từ chối vai trò lạ, thứ tự sai, tin nhắn quá dài, khối HTML/ảnh', () => {
    expect(validateChatRequest({ messages: [{ role: 'system', content: 'x' }] }).ok).toBe(false)
    expect(validateChatRequest({ messages: [{ role: 'assistant', content: 'x' }] }).ok).toBe(false)
    expect(validateChatRequest({ messages: [{ role: 'user', content: 'a'.repeat(5000) }] }).ok).toBe(false)
    expect(validateChatRequest({ messages: [{ role: 'user', content: [{ type: 'image', source: {} }] }] }).ok).toBe(false)
  })
  it('Kết quả công cụ phải khớp lệnh gọi ngay trước đó', () => {
    const m = [
      { role: 'user', content: 'q' },
      { role: 'assistant', content: [{ type: 'tool_use', id: 'tu_1', name: 'lookup_glossary', input: { term: 'Can Chi' } }] },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'tu_2', content: '{}' }] },
    ]
    expect(validateChatRequest({ messages: m }).ok).toBe(false)
    m[2].content[0].tool_use_id = 'tu_1'
    expect(validateChatRequest({ messages: m }).ok).toBe(true)
  })
  it('Giới hạn số vòng công cụ cho một câu hỏi', () => {
    const m = [{ role: 'user', content: 'q' }]
    for (let i = 0; i < 4; i++) {
      m.push({ role: 'assistant', content: [{ type: 'tool_use', id: `t${i}`, name: 'lookup_glossary', input: { term: 'x' } }] })
      m.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: `t${i}`, content: '{}' }] })
    }
    expect(validateChatRequest({ messages: m }).ok).toBe(false)
  })
  it('Giới hạn hồ sơ chia sẻ & ngữ cảnh', () => {
    expect(validateChatRequest({ ...goodBody, shared_profiles: Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, label: 'x' })) }).ok).toBe(false)
    expect(validateChatRequest({ ...goodBody, context: { x: 'a'.repeat(7000) } }).ok).toBe(false)
  })
})

describe('checkToolCalls', () => {
  it('Đánh dấu công cụ lạ, tham số sai, quá số lệnh', () => {
    const calls = checkToolCalls([
      { type: 'tool_use', id: 'a', name: 'lookup_glossary', input: { term: 'Can Chi' } },
      { type: 'tool_use', id: 'b', name: 'fetch_url', input: { url: 'http://evil' } },
      { type: 'tool_use', id: 'c', name: 'get_calendar_day', input: { date: 'hôm nay' } },
      { type: 'tool_use', id: 'd', name: 'lookup_glossary', input: { term: 'x' } },
      { type: 'tool_use', id: 'e', name: 'lookup_glossary', input: { term: 'y' } },
    ])
    expect(calls.map((c) => c.valid)).toEqual([true, false, false, true, false])
  })
})

describe('createLimiter', () => {
  it('Chặn theo cửa sổ, theo ngày và tổng toàn máy chủ', () => {
    let t = 0
    const l = createLimiter({ perWindow: 2, windowMs: 1000, perDay: 3, globalPerDay: 4, now: () => t })
    expect(l('a').ok).toBe(true); expect(l('a').ok).toBe(true); expect(l('a').ok).toBe(false)
    t = 2000; expect(l('a').ok).toBe(true); expect(l('a').scope).toBe('daily')
    expect(l('b').ok).toBe(true); expect(l('c').scope).toBe('global')
  })
})

describe('createHandler', () => {
  it('Chưa có khoá → 503 not_configured; health báo configured=false', async () => {
    const h = createHandler({ env: { KIMKIM_QUIET: '1' }, fetchImpl: vi.fn() })
    expect((await call(h, { body: goodBody })).json.error.code).toBe('not_configured')
    const health = await call(h, { method: 'GET', url: '/api/kimkim/health' })
    expect(health.json.configured).toBe(false)
  })
  it('Nguồn gọi lạ bị chặn, không gọi nhà cung cấp', async () => {
    const f = vi.fn()
    const h = createHandler({ env, fetchImpl: f })
    expect((await call(h, { body: goodBody, origin: 'https://evil.example' })).status).toBe(403)
    expect((await call(h, { body: goodBody, origin: null })).status).toBe(403)
    expect(f).not.toHaveBeenCalled()
  })
  it('Yêu cầu quá lớn → 413; JSON hỏng → 400', async () => {
    const h = createHandler({ env, fetchImpl: vi.fn() })
    expect((await call(h, { body: 'x'.repeat(60000) })).status).toBe(413)
    expect((await call(h, { body: '{oops' })).status).toBe(400)
  })
  it('Trả lời thường: gửi đúng tham số giới hạn, không lộ khoá ra phản hồi', async () => {
    const f = vi.fn(async (_u, init) => {
      const b = JSON.parse(init.body)
      expect(b.max_tokens).toBeLessThanOrEqual(1100)
      expect(b.tools.map((t) => t.name)).toContain('calculate_tuvi')
      expect(b.system).toContain('Không bao giờ tự điền giờ sinh')
      return new Response(JSON.stringify({ content: [{ type: 'text', text: '**Tóm lại** — ok' }], stop_reason: 'end_turn' }), { status: 200 })
    })
    const h = createHandler({ env, fetchImpl: f })
    const r = await call(h, { body: goodBody })
    expect(r.status).toBe(200)
    expect(r.json.type).toBe('answer')
    expect(JSON.stringify(r)).not.toContain('sk-test-secret')
    expect(r.headers['access-control-allow-origin']).toBe(ORIGIN)
  })
  it('Lệnh gọi công cụ được kiểm tra rồi chuyển về trình duyệt', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ content: [{ type: 'tool_use', id: 'tu_9', name: 'calculate_tuvi', input: { profile_id: 'sample-an' } }], stop_reason: 'tool_use' }), { status: 200 }))
    const r = await call(createHandler({ env, fetchImpl: f }), { body: goodBody })
    expect(r.json.type).toBe('tool_calls')
    expect(r.json.calls[0]).toMatchObject({ name: 'calculate_tuvi', valid: true })
  })
  it('Vòng cuối buộc trả lời (tool_choice none)', async () => {
    const m = [{ role: 'user', content: 'q' }]
    for (let i = 0; i < 3; i++) {
      m.push({ role: 'assistant', content: [{ type: 'tool_use', id: `t${i}`, name: 'lookup_glossary', input: { term: 'x' } }] })
      m.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: `t${i}`, content: '{}' }] })
    }
    const f = vi.fn(async (_u, init) => {
      expect(JSON.parse(init.body).tool_choice).toEqual({ type: 'none' })
      return new Response(JSON.stringify({ content: [{ type: 'text', text: 'xong' }] }), { status: 200 })
    })
    expect((await call(createHandler({ env, fetchImpl: f }), { body: { messages: m } })).json.type).toBe('answer')
  })
  it('Lỗi nhà cung cấp → mã lỗi rõ ràng', async () => {
    for (const [up, code] of [[429, 'provider_busy'], [401, 'provider_auth'], [500, 'provider_error']]) {
      const h = createHandler({ env, fetchImpl: async () => new Response('{}', { status: up }) })
      expect((await call(h, { body: goodBody, ip: `9.9.9.${up}` })).json.error.code).toBe(code)
    }
    const h = createHandler({ env, fetchImpl: async () => { throw new Error('ECONNRESET') } })
    expect((await call(h, { body: goodBody, ip: '8.8.8.8' })).json.error.code).toBe('network')
  })
  it('Hết thời gian chờ → 504', async () => {
    const f = (_u, init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(new Error('aborted'))))
    const h = createHandler({ env: { ...env, KIMKIM_TIMEOUT_MS: '30' }, fetchImpl: f })
    expect((await call(h, { body: goodBody, ip: '7.7.7.7' })).status).toBe(504)
  })
  it('Vượt giới hạn tốc độ → 429 kèm retry-after', async () => {
    const h = createHandler({ env: { ...env, KIMKIM_RATE_PER_10MIN: '1' }, fetchImpl: async () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }] }), { status: 200 }) })
    await call(h, { body: goodBody, ip: '5.5.5.5' })
    const r = await call(h, { body: goodBody, ip: '5.5.5.5' })
    expect(r.status).toBe(429)
    expect(Number(r.headers['retry-after'])).toBeGreaterThan(0)
  })
  it('Không ghi nội dung câu hỏi vào log', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const h = createHandler({ env: { ANTHROPIC_API_KEY: 'k' }, fetchImpl: async () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }] }), { status: 200 }) })
    await call(h, { body: { messages: [{ role: 'user', content: 'BÍ-MẬT sinh 15/8/1992' }] }, ip: '4.4.4.4' })
    expect(spy.mock.calls.flat().join(' ')).not.toContain('BÍ-MẬT')
    spy.mockRestore()
  })
})
