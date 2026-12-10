/**
 * Vòng hỏi–đáp của KimKim AI phía trình duyệt.
 * Máy chủ giữ khoá API; trình duyệt chạy công cụ tính toán cục bộ rồi gửi kết quả lên.
 * Có giới hạn vòng công cụ, huỷ được (AbortSignal) và lịch sử hội thoại bị cắt gọn.
 */
import { AI_LIMITS, TOOL_LABEL, runTool, serializeOutcome, type ToolEnv } from './tools'

type Block =
  | { type: 'text'; text: string }
  | { type: 'tool_use'; id: string; name: string; input: unknown }
  | { type: 'tool_result'; tool_use_id: string; content: string; is_error?: boolean }
export interface ApiMessage { role: 'user' | 'assistant'; content: string | Block[] }

export interface ToolTrace { name: string; label: string; ok: boolean; error?: string }

export type AiError = { code: string; message: string; retryAfter?: number }
export type AskResult = { ok: true; text: string; tools: ToolTrace[]; truncated: boolean; transcript: ApiMessage[] } | { ok: false; error: AiError }

const RAW_BASE = (import.meta.env.VITE_KIMKIM_API as string | undefined)?.replace(/\/$/, '') ?? ''
export const API_BASE = RAW_BASE

let healthCache: { at: number; configured: boolean; reachable: boolean } | null = null
/** Máy chủ AI có sẵn sàng không? (lưu tạm 60 giây) */
export async function aiStatus(force = false): Promise<'ready' | 'unconfigured' | 'unreachable'> {
  if (!force && healthCache && Date.now() - healthCache.at < 60000) return healthCache.reachable ? (healthCache.configured ? 'ready' : 'unconfigured') : 'unreachable'
  // Không có VITE_KIMKIM_API → gọi cùng tên miền (vd. Vercel: app và /api chung địa chỉ).
  // Nơi chỉ có trang tĩnh trả về HTML thay vì JSON → coi như chưa cấu hình.
  try {
    const ac = new AbortController()
    const t = setTimeout(() => ac.abort(), 8000)
    const r = await fetch(`${API_BASE}/api/kimkim/health`, { signal: ac.signal, cache: 'no-store' })
    clearTimeout(t)
    const isJson = r.ok && (r.headers.get('content-type') ?? '').includes('application/json')
    const j = isJson ? ((await r.json()) as { configured?: boolean }) : {}
    healthCache = { at: Date.now(), configured: Boolean(j.configured), reachable: true }
  } catch {
    healthCache = { at: Date.now(), configured: false, reachable: false }
  }
  return healthCache.reachable ? (healthCache.configured ? 'ready' : 'unconfigured') : 'unreachable'
}

/** Giữ lịch sử gọn: chỉ các cặp hỏi–đáp dạng văn bản gần nhất (bỏ chi tiết công cụ của các lượt cũ). */
export function boundHistory(history: { q: string; a: string }[], maxPairs = 4): ApiMessage[] {
  return history.slice(-maxPairs).flatMap((h) => [
    { role: 'user' as const, content: h.q.slice(0, AI_LIMITS.maxUserTextChars) },
    { role: 'assistant' as const, content: h.a.slice(0, AI_LIMITS.maxAssistantTextChars) },
  ])
}

async function post(body: unknown, signal: AbortSignal): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; error: AiError }> {
  let r: Response
  try {
    r = await fetch(`${API_BASE}/api/kimkim/chat`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal })
  } catch (e) {
    if (signal.aborted) return { ok: false, error: { code: 'cancelled', message: 'Đã huỷ.' } }
    return { ok: false, error: { code: 'network', message: 'Không kết nối được máy chủ KimKim AI. Kiểm tra mạng rồi thử lại.' } }
  }
  let data: Record<string, unknown> = {}
  try { data = await r.json() } catch { /* bỏ qua */ }
  if (!r.ok) {
    const e = (data.error as AiError | undefined) ?? { code: 'http_' + r.status, message: 'KimKim AI gặp lỗi.' }
    const ra = Number(r.headers.get('retry-after'))
    return { ok: false, error: { ...e, retryAfter: Number.isFinite(ra) && ra > 0 ? ra : undefined } }
  }
  return { ok: true, data }
}

export interface AskInput {
  question: string
  history: { q: string; a: string }[]
  context: unknown
  sharedProfiles: { id: string; label: string }[]
  env: ToolEnv
  today: string
  signal: AbortSignal
  onStep?: (s: string) => void
}

export async function ask(inp: AskInput): Promise<AskResult> {
  const messages: ApiMessage[] = [...boundHistory(inp.history), { role: 'user', content: inp.question.slice(0, AI_LIMITS.maxUserTextChars) }]
  const tools: ToolTrace[] = []
  for (let round = 0; round <= AI_LIMITS.maxToolRoundsPerQuestion; round++) {
    inp.onStep?.(round === 0 ? 'KimKim đang đọc câu hỏi…' : 'KimKim đang viết câu trả lời…')
    const r = await post({ messages, context: inp.context, shared_profiles: inp.sharedProfiles, today: inp.today }, inp.signal)
    if (!r.ok) return r
    const d = r.data
    if (d.type === 'answer') return { ok: true, text: String(d.text ?? ''), tools, truncated: Boolean(d.truncated), transcript: messages }
    if (d.type !== 'tool_calls' || !Array.isArray(d.calls) || !Array.isArray(d.assistant)) return { ok: false, error: { code: 'bad_response', message: 'Máy chủ trả dữ liệu không đúng định dạng.' } }
    const calls = d.calls as { id: string; name: string; input: unknown; valid: boolean; errors: string[] }[]
    const results: Block[] = calls.slice(0, AI_LIMITS.maxToolCallsPerRound + 2).map((c) => {
      inp.onStep?.(`Đang dùng ${TOOL_LABEL[c.name] ?? 'công cụ'}…`)
      // Kiểm tra lại cục bộ, không tin hoàn toàn máy chủ
      const out = c.valid ? runTool(c.name, c.input, inp.env) : { ok: false as const, error: c.errors.join('; ') || 'Lệnh gọi không hợp lệ.' }
      tools.push({ name: c.name, label: TOOL_LABEL[c.name] ?? c.name, ok: out.ok, error: out.ok ? undefined : out.error })
      return { type: 'tool_result', tool_use_id: c.id, content: serializeOutcome(out), ...(out.ok ? {} : { is_error: true }) }
    })
    messages.push({ role: 'assistant', content: d.assistant as Block[] }, { role: 'user', content: results })
    if (inp.signal.aborted) return { ok: false, error: { code: 'cancelled', message: 'Đã huỷ.' } }
  }
  return { ok: false, error: { code: 'too_many_rounds', message: 'Câu hỏi cần quá nhiều bước tính. Hãy hỏi cụ thể hơn.' } }
}
