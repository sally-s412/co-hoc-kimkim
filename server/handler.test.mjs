// Máy chủ KimKim AI: kiểm tra yêu cầu, giới hạn, lỗi nhà cung cấp, không lộ khoá, không log nội dung.
import { describe, expect, it, vi } from 'vitest'
import { EventEmitter, Readable } from 'node:stream'
import { checkToolCalls, createHandler, createLimiter, originAllowed, validateChatRequest } from './handler.mjs'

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
const env = { GEMINI_API_KEY: 'AIza-test-secret', KIMKIM_QUIET: '1' }
const gText = (text, extra = {}) => new Response(JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP', ...extra }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5 } }), { status: 200 })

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
  it('Cùng tên miền (app và API chung địa chỉ, vd. Vercel) được phép; khác tên miền thì không', () => {
    const allowed = [ORIGIN]
    const h = (origin, host) => ({ headers: { ...(origin ? { origin } : {}), ...(host ? { host } : {}) } })
    expect(originAllowed(h(ORIGIN, 'x'), allowed)).toBe(true)
    expect(originAllowed(h('https://kimkim.vercel.app', 'kimkim.vercel.app'), allowed)).toBe(true)
    expect(originAllowed(h('https://kimkim.vercel.app', 'KimKim.vercel.app'), allowed)).toBe(true)
    expect(originAllowed(h('https://evil.example', 'kimkim.vercel.app'), allowed)).toBe(false)
    expect(originAllowed(h('https://kimkim.vercel.app.evil.example', 'kimkim.vercel.app'), allowed)).toBe(false)
    expect(originAllowed(h(null, 'kimkim.vercel.app'), allowed)).toBe(false)
    expect(originAllowed(h('null', 'kimkim.vercel.app'), allowed)).toBe(false)
  })
  it('Yêu cầu quá lớn → 413; JSON hỏng → 400', async () => {
    const h = createHandler({ env, fetchImpl: vi.fn() })
    expect((await call(h, { body: 'x'.repeat(100000) })).status).toBe(413)
    expect((await call(h, { body: '{oops' })).status).toBe(400)
  })
  it('Trả lời thường: gọi đúng endpoint Gemini, khoá ở header, không lộ khoá ra phản hồi', async () => {
    const f = vi.fn(async (url, init) => {
      expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent')
      expect(url).not.toContain('key=')
      expect(init.headers['x-goog-api-key']).toBe('AIza-test-secret')
      const b = JSON.parse(init.body)
      expect(b.generationConfig.maxOutputTokens).toBeLessThanOrEqual(1200)
      expect(b.tools[0].functionDeclarations.map((t) => t.name)).toContain('calculate_tuvi')
      expect(b.toolConfig.functionCallingConfig.mode).toBe('AUTO')
      expect(b.systemInstruction.parts[0].text).toContain('Không bao giờ tự điền giờ sinh')
      expect(b.contents[0]).toEqual({ role: 'user', parts: [{ text: 'Hôm nay là ngày gì?' }] })
      return gText('**Tóm lại** — ok')
    })
    const h = createHandler({ env, fetchImpl: f })
    const r = await call(h, { body: goodBody })
    expect(r.status).toBe(200)
    expect(r.json).toMatchObject({ type: 'answer', text: '**Tóm lại** — ok', truncated: false })
    expect(JSON.stringify(r)).not.toContain('AIza-test-secret')
    expect(r.headers['access-control-allow-origin']).toBe(ORIGIN)
  })
  it('KIMKIM_MODEL cấu hình được', async () => {
    const f = vi.fn(async (url) => { expect(url).toContain('/models/gemini-2.5-flash-lite:generateContent'); return gText('ok') })
    await call(createHandler({ env: { ...env, KIMKIM_MODEL: 'gemini-2.5-flash-lite' }, fetchImpl: f }), { body: goodBody, ip: '3.3.3.1' })
    expect(f).toHaveBeenCalledOnce()
  })
  it('functionCall → tool_calls, giữ thoughtSignature và id', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ functionCall: { id: 'fc_1', name: 'calculate_tuvi', args: { profile_id: 'sample-an' } }, thoughtSignature: 'c2lnQQ==' }] }, finishReason: 'STOP' }] }), { status: 200 }))
    const r = await call(createHandler({ env, fetchImpl: f }), { body: goodBody, ip: '3.3.3.2' })
    expect(r.json.type).toBe('tool_calls')
    expect(r.json.assistant[0]).toEqual({ type: 'tool_use', id: 'fc_1', name: 'calculate_tuvi', input: { profile_id: 'sample-an' }, sig: 'c2lnQQ==' })
    expect(r.json.calls[0]).toMatchObject({ name: 'calculate_tuvi', valid: true })
  })
  it('Vòng cuối buộc trả lời (functionCallingConfig NONE)', async () => {
    const m = [{ role: 'user', content: 'q' }]
    for (let i = 0; i < 3; i++) {
      m.push({ role: 'assistant', content: [{ type: 'tool_use', id: `t${i}`, name: 'lookup_glossary', input: { term: 'x' } }] })
      m.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: `t${i}`, content: '{}' }] })
    }
    const f = vi.fn(async (_u, init) => {
      expect(JSON.parse(init.body).toolConfig.functionCallingConfig.mode).toBe('NONE')
      return gText('xong')
    })
    expect((await call(createHandler({ env, fetchImpl: f }), { body: { messages: m } })).json.type).toBe('answer')
  })
  it('Lỗi Gemini → mã lỗi rõ ràng; hết quota → quota_exhausted (429)', async () => {
    const cases = [
      [429, { error: { status: 'RESOURCE_EXHAUSTED', message: 'Quota exceeded' } }, 'quota_exhausted', 429],
      [400, { error: { status: 'INVALID_ARGUMENT', message: 'API key not valid. Please pass a valid API key.' } }, 'provider_auth', 503],
      [403, { error: { status: 'PERMISSION_DENIED' } }, 'provider_auth', 503],
      [404, { error: { status: 'NOT_FOUND', message: 'models/x is not found' } }, 'model_unavailable', 503],
      [503, { error: { status: 'UNAVAILABLE' } }, 'provider_busy', 503],
      [400, { error: { status: 'INVALID_ARGUMENT', message: 'bad' } }, 'provider_error', 502],
    ]
    let i = 0
    for (const [up, body, code, http] of cases) {
      const h = createHandler({ env, fetchImpl: async () => new Response(JSON.stringify(body), { status: up }) })
      const r = await call(h, { body: goodBody, ip: `9.9.9.${i++}` })
      expect([r.json.error.code, r.status]).toEqual([code, http])
    }
    const h = createHandler({ env, fetchImpl: async () => { throw new Error('ECONNRESET') } })
    expect((await call(h, { body: goodBody, ip: '8.8.8.8' })).json.error.code).toBe('network')
  })
  it('Bị chặn an toàn / rỗng → báo lỗi, không bịa câu trả lời', async () => {
    const blocked = createHandler({ env, fetchImpl: async () => new Response(JSON.stringify({ promptFeedback: { blockReason: 'SAFETY' } }), { status: 200 }) })
    expect((await call(blocked, { body: goodBody, ip: '6.6.6.1' })).json.error.code).toBe('blocked')
    const empty = createHandler({ env, fetchImpl: async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [] }, finishReason: 'STOP' }] }), { status: 200 }) })
    expect((await call(empty, { body: goodBody, ip: '6.6.6.2' })).json.error.code).toBe('empty_answer')
    const trunc = createHandler({ env, fetchImpl: async () => gText('dài…', { finishReason: 'MAX_TOKENS' }) })
    expect((await call(trunc, { body: goodBody, ip: '6.6.6.3' })).json.truncated).toBe(true)
  })
  it('Health probe gọi tối đa 1 lần / 10 phút và báo khả năng function calling', async () => {
    let t = 0
    const f = vi.fn(async (_u, init) => {
      expect(JSON.parse(init.body).toolConfig.functionCallingConfig.mode).toBe('ANY')
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ functionCall: { name: 'lookup_glossary', args: { term: 'Can Chi' } }, thoughtSignature: 'eA==' }] }, finishReason: 'STOP' }] }), { status: 200 })
    })
    const h = createHandler({ env, fetchImpl: f, now: () => t })
    const a = await call(h, { method: 'GET', url: '/api/kimkim/health?probe=1' })
    expect(a.json.probe).toEqual({ ok: true, function_calling: true, thought_signature: true })
    expect(f.mock.calls[0][0]).toContain(':generateContent')
    await call(h, { method: 'GET', url: '/api/kimkim/health?probe=1' })
    expect(f).toHaveBeenCalledTimes(1)
    t = 11 * 60 * 1000
    await call(h, { method: 'GET', url: '/api/kimkim/health?probe=1' })
    expect(f).toHaveBeenCalledTimes(2)
  })
  it('Hết thời gian chờ → 504', async () => {
    const f = (_u, init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(new Error('aborted'))))
    const h = createHandler({ env: { ...env, KIMKIM_TIMEOUT_MS: '30' }, fetchImpl: f })
    expect((await call(h, { body: goodBody, ip: '7.7.7.7' })).status).toBe(504)
  })
  it('Vượt giới hạn tốc độ → 429 kèm retry-after; hết hạn mức ngày → quota_exhausted', async () => {
    const d = createHandler({ env: { ...env, KIMKIM_DAILY_CAP: '1' }, fetchImpl: async () => gText('ok') })
    await call(d, { body: goodBody, ip: '5.5.4.1' })
    expect((await call(d, { body: goodBody, ip: '5.5.4.2' })).json.error.code).toBe('quota_exhausted')
    const h = createHandler({ env: { ...env, KIMKIM_RATE_PER_10MIN: '1' }, fetchImpl: async () => gText('ok') })
    await call(h, { body: goodBody, ip: '5.5.5.5' })
    const r = await call(h, { body: goodBody, ip: '5.5.5.5' })
    expect(r.status).toBe(429)
    expect(Number(r.headers['retry-after'])).toBeGreaterThan(0)
  })
  it('Không ghi nội dung câu hỏi vào log', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const h = createHandler({ env: { GEMINI_API_KEY: 'AIza-k' }, fetchImpl: async () => gText('ok') })
    await call(h, { body: { messages: [{ role: 'user', content: 'BÍ-MẬT sinh 15/8/1992' }] }, ip: '4.4.4.4' })
    const logged = spy.mock.calls.flat().join(' ')
    expect(logged).not.toContain('BÍ-MẬT')
    expect(logged).not.toContain('AIza-k')
    spy.mockRestore()
  })
})
