// Adapter Gemini: chuyển đổi schema, hội thoại nhiều bước có thoughtSignature, phân tích phản hồi.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { buildGeminiRequest, errorDetail, mapGeminiError, parseGeminiResponse, toGeminiContents, toGeminiSchema } from './gemini.mjs'

const SPEC = JSON.parse(readFileSync(new URL('../shared/kimkim-ai.json', import.meta.url), 'utf8'))

describe('toGeminiSchema', () => {
  it('Giữ type/properties/required/enum, bỏ additionalProperties/pattern, thêm gợi ý định dạng', () => {
    const fd = SPEC.tools.find((t) => t.name === 'find_dates')
    const g = toGeminiSchema(fd.input_schema)
    expect(g.type).toBe('object')
    expect(g.required).toEqual(['purpose', 'start_date', 'end_date'])
    expect(g.properties.purpose.enum).toContain('khai-truong')
    expect(g.properties.start_date.description).toContain('YYYY-MM-DD')
    expect(JSON.stringify(g)).not.toMatch(/additionalProperties|pattern|minLength|maxLength/)
  })
  it('Mọi công cụ đều chuyển được', () => {
    for (const t of SPEC.tools) expect(toGeminiSchema(t.input_schema).type).toBe('object')
  })
})

describe('Hội thoại nhiều bước', () => {
  const messages = [
    { role: 'user', content: [{ type: 'text', text: 'Giải thích lá số' }] },
    { role: 'assistant', content: [{ type: 'tool_use', id: 'fc_A', name: 'calculate_tuvi', input: { profile_id: 'sample-an' }, sig: 'U0lHQQ==' }] },
    { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'fc_A', content: '{"palaces":12}' }] },
    { role: 'assistant', content: [{ type: 'tool_use', id: 'kk_x1', name: 'lookup_glossary', input: { term: 'Cục' }, sig: 'U0lHQg==' }] },
    { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'kk_x1', content: '{"error":"x"}', is_error: true }] },
  ]
  it('functionCall kèm thoughtSignature đúng phần; functionResponse đúng tên; id tự tạo không gửi lại', () => {
    const c = toGeminiContents(messages)
    expect(c[0]).toEqual({ role: 'user', parts: [{ text: 'Giải thích lá số' }] })
    expect(c[1]).toEqual({ role: 'model', parts: [{ functionCall: { name: 'calculate_tuvi', args: { profile_id: 'sample-an' }, id: 'fc_A' }, thoughtSignature: 'U0lHQQ==' }] })
    expect(c[2]).toEqual({ role: 'user', parts: [{ functionResponse: { name: 'calculate_tuvi', response: { result: { palaces: 12 } }, id: 'fc_A' } }] })
    expect(c[3].parts[0]).toEqual({ functionCall: { name: 'lookup_glossary', args: { term: 'Cục' } }, thoughtSignature: 'U0lHQg==' })
    expect(c[4].parts[0]).toEqual({ functionResponse: { name: 'lookup_glossary', response: { error: { error: 'x' } } } })
  })
  it('Mô phỏng ràng buộc Gemini 3: mọi functionCall trong lượt hiện tại phải có chữ ký', () => {
    const req = buildGeminiRequest({ system: 's', messages, specTools: SPEC.tools, forceAnswer: false, maxOutputTokens: 800 })
    const model = req.contents.filter((x) => x.role === 'model')
    expect(model.every((m) => m.parts.filter((p) => p.functionCall).every((p) => typeof p.thoughtSignature === 'string'))).toBe(true)
    expect(req.toolConfig.functionCallingConfig.mode).toBe('AUTO')
    expect(req.generationConfig.maxOutputTokens).toBe(800)
  })
})

describe('parseGeminiResponse', () => {
  it('Song song nhiều functionCall; chỉ phần đầu có chữ ký; tạo id khi thiếu', () => {
    let n = 0
    const p = parseGeminiResponse({ candidates: [{ content: { parts: [
      { text: 'Để mình xem.' },
      { functionCall: { name: 'get_calendar_day', args: { date: '2026-12-06' } }, thoughtSignature: 'QQ==' },
      { functionCall: { name: 'lookup_glossary', args: { term: 'Trực' } } },
      { thought: true, text: 'nội bộ' },
    ] }, finishReason: 'STOP' }] }, () => `kk_${++n}`)
    expect(p.blocks).toEqual([
      { type: 'text', text: 'Để mình xem.' },
      { type: 'tool_use', id: 'kk_1', name: 'get_calendar_day', input: { date: '2026-12-06' }, sig: 'QQ==' },
      { type: 'tool_use', id: 'kk_2', name: 'lookup_glossary', input: { term: 'Trực' } },
    ])
    expect(p.stop).toBe('end')
  })
  it('Các lý do dừng', () => {
    expect(parseGeminiResponse({ candidates: [{ content: { parts: [{ text: 'a' }] }, finishReason: 'MAX_TOKENS' }] }).stop).toBe('max_tokens')
    expect(parseGeminiResponse({ candidates: [{ finishReason: 'SAFETY' }] }).stop).toBe('blocked')
    expect(parseGeminiResponse({ candidates: [{ finishReason: 'MALFORMED_FUNCTION_CALL' }] }).stop).toBe('malformed')
    expect(parseGeminiResponse({ promptFeedback: { blockReason: 'OTHER' } }).stop).toBe('blocked')
    expect(parseGeminiResponse({}).stop).toBe('empty')
  })
  it('mapGeminiError', () => {
    expect(mapGeminiError(429, {}).code).toBe('quota_exhausted')
    expect(mapGeminiError(400, { error: { status: 'FAILED_PRECONDITION', message: 'User location is not supported for the API use.' } }).code).toBe('provider_region')
    expect(mapGeminiError(400, { error: { status: 'INVALID_ARGUMENT', message: 'Invalid value at contents[1].parts[0] (location)' } }).code).toBe('provider_error')
    expect(errorDetail(400, { error: { status: 'X', message: 'bad key AIzaSyABC123' } })).toBe('400 X: bad key [key]')
  })
})
