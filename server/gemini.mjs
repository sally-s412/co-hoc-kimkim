// Adapter Gemini API (generateContent, function calling) cho KimKim AI.
// Hợp đồng giữa trình duyệt và máy chủ giữ nguyên dạng khối trung lập:
//   text · tool_use {id, name, input, sig?} · tool_result {tool_use_id, content, is_error?}
// Adapter chuyển sang/ từ định dạng Gemini: contents[].parts[] với functionCall / functionResponse,
// và giữ nguyên thoughtSignature (bắt buộc với Gemini 3 khi gọi hàm — thiếu sẽ bị lỗi 400).
// Tài liệu: ai.google.dev/gemini-api/docs/function-calling, .../thought-signatures

export const GEMINI_DEFAULT_MODEL = 'gemini-3.5-flash-lite'
export const GEMINI_BASE = 'https://generativelanguage.googleapis.com'
const SYNTHETIC = 'kk_' // id do KimKim tự tạo khi Gemini không trả id → không gửi lại cho Gemini

/** JSON Schema (dùng chung) → Schema kiểu OpenAPI mà `parameters` của Gemini nhận.
 *  Bỏ các từ khoá Gemini có thể không nhận (additionalProperties, pattern, minLength…);
 *  ràng buộc vẫn được KimKim kiểm tra ở cả máy chủ lẫn trình duyệt. Gợi ý định dạng đưa vào description. */
export function toGeminiSchema(s) {
  const out = { type: s.type }
  if (s.description) out.description = s.description
  if (s.enum) out.enum = [...s.enum]
  if (s.type === 'string' && s.pattern && !s.enum) {
    out.description = [s.description, s.pattern.includes('\\d{2}-\\d{2}') ? 'Định dạng YYYY-MM-DD.' : `Định dạng: ${s.pattern}`].filter(Boolean).join(' ')
  }
  if (s.type === 'object') {
    out.properties = Object.fromEntries(Object.entries(s.properties || {}).map(([k, v]) => [k, toGeminiSchema(v)]))
    if (s.required?.length) out.required = [...s.required]
  }
  return out
}

export function geminiTools(specTools) {
  return [{ functionDeclarations: specTools.map((t) => ({ name: t.name, description: t.description, parameters: toGeminiSchema(t.input_schema) })) }]
}

/** Khối trung lập → contents của Gemini. */
export function toGeminiContents(messages) {
  const nameById = new Map()
  return messages.map((m) => {
    if (m.role === 'assistant') {
      const parts = m.content.map((b) => {
        if (b.type === 'text') return { text: b.text }
        nameById.set(b.id, b.name)
        const fc = { name: b.name, args: b.input }
        if (!String(b.id).startsWith(SYNTHETIC)) fc.id = b.id
        return b.sig ? { functionCall: fc, thoughtSignature: b.sig } : { functionCall: fc }
      })
      return { role: 'model', parts }
    }
    const parts = m.content.map((b) => {
      if (b.type === 'text') return { text: b.text }
      let payload
      try { payload = JSON.parse(b.content) } catch { payload = b.content }
      const fr = { name: nameById.get(b.tool_use_id) || 'unknown', response: b.is_error ? { error: payload } : { result: payload } }
      if (!String(b.tool_use_id).startsWith(SYNTHETIC)) fr.id = b.tool_use_id
      return { functionResponse: fr }
    })
    return { role: 'user', parts }
  })
}

export function buildGeminiRequest({ system, messages, specTools, forceAnswer, maxOutputTokens }) {
  return {
    systemInstruction: { parts: [{ text: system }] },
    contents: toGeminiContents(messages),
    tools: geminiTools(specTools),
    toolConfig: { functionCallingConfig: { mode: forceAnswer ? 'NONE' : 'AUTO' } },
    generationConfig: { maxOutputTokens, temperature: 0.4, candidateCount: 1 },
  }
}

/** Phản hồi Gemini → { blocks, stop, usage } với khối trung lập. */
export function parseGeminiResponse(data, makeId = () => SYNTHETIC + Math.random().toString(36).slice(2, 12)) {
  if (data?.promptFeedback?.blockReason) return { blocks: [], stop: 'blocked', usage: data.usageMetadata }
  const cand = data?.candidates?.[0]
  if (!cand) return { blocks: [], stop: 'empty', usage: data?.usageMetadata }
  const blocks = []
  for (const p of cand.content?.parts ?? []) {
    if (p.thought) continue // phần suy nghĩ nội bộ (nếu có) không hiển thị
    if (p.functionCall) {
      const id = typeof p.functionCall.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(p.functionCall.id) ? p.functionCall.id : makeId()
      blocks.push({ type: 'tool_use', id, name: String(p.functionCall.name || ''), input: p.functionCall.args && typeof p.functionCall.args === 'object' ? p.functionCall.args : {}, ...(p.thoughtSignature ? { sig: p.thoughtSignature } : {}) })
    } else if (typeof p.text === 'string' && p.text.trim()) {
      blocks.push({ type: 'text', text: p.text })
    }
  }
  const fr = cand.finishReason
  const stop = fr === 'MAX_TOKENS' ? 'max_tokens' : fr === 'SAFETY' || fr === 'PROHIBITED_CONTENT' || fr === 'BLOCKLIST' || fr === 'SPII' ? 'blocked' : fr === 'MALFORMED_FUNCTION_CALL' ? 'malformed' : 'end'
  return { blocks, stop, usage: data.usageMetadata }
}

/** Mã lỗi HTTP + thân lỗi của Gemini → mã lỗi KimKim. */
/** Mô tả lỗi ngắn để chẩn đoán (chỉ mã trạng thái + đầu thông điệp lỗi của Google; không chứa nội dung người dùng hay khoá). */
export function errorDetail(status, body) {
  const st = String(body?.error?.status || '')
  const msg = String(body?.error?.message || '').replace(/AIza[0-9A-Za-z_-]+/g, '[key]').replace(/\s+/g, ' ').slice(0, 160)
  return `${status}${st ? ' ' + st : ''}${msg ? ': ' + msg : ''}`
}

export function mapGeminiError(status, body) {
  const st = body?.error?.status || ''
  const msg = String(body?.error?.message || '')
  if (status === 429 || st === 'RESOURCE_EXHAUSTED') return { http: 429, code: 'quota_exhausted', message: 'KimKim AI đã dùng hết hạn mức miễn phí của Gemini lúc này. Phần giải thích soạn sẵn vẫn dùng được; bạn thử lại sau nhé.' }
  if (status === 401 || status === 403 || /API key|API_KEY/i.test(msg) || st === 'PERMISSION_DENIED' || st === 'UNAUTHENTICATED') return { http: 503, code: 'provider_auth', message: 'Máy chủ chưa xác thực được với Gemini (kiểm tra GEMINI_API_KEY).' }
  if (status === 404 || st === 'NOT_FOUND') return { http: 503, code: 'model_unavailable', message: 'Mô hình Gemini đã cấu hình không còn khả dụng (kiểm tra KIMKIM_MODEL).' }
  if (status === 400 && (st === 'FAILED_PRECONDITION' || /user location|not supported in your (country|region)|region is not supported/i.test(msg))) return { http: 503, code: 'provider_region', message: 'Gemini API không phục vụ khu vực của máy chủ này.' }
  if (status === 500 || status === 503 || st === 'UNAVAILABLE' || st === 'INTERNAL') return { http: 503, code: 'provider_busy', message: 'Gemini đang quá tải, vui lòng thử lại sau.' }
  return { http: 502, code: 'provider_error', message: 'Nhà cung cấp AI trả lỗi.' }
}
