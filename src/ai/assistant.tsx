/**
 * KimKim AI — trạng thái dùng chung giữa các màn hình.
 * Trang đăng ký "ngữ cảnh màn hình" (tên màn hình, hồ sơ liên quan, câu hỏi gợi ý, lời giải thích soạn sẵn).
 * Hội thoại chỉ giữ trong bộ nhớ của tab; không ghi vào máy chủ, không tự lưu vào Sổ tay.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Explain } from '../design-system/ui'
import { getProfile, type Profile } from '../profiles/profiles'
import { read, write } from '../lib/storage'
import { ask, aiStatus, type AiError } from './client'
import { runTool, type ToolEnv } from './tools'
import type { ToolTrace } from './client'

/** Tăng khi nội dung đồng ý thay đổi (v2: chuyển sang Gemini API Free Tier). */
export const CONSENT_VERSION = 2

export interface ScreenContext {
  /** mã màn hình, vd. 'tuvi', 'bazi', 'iching-result' */
  screen: string
  /** mô tả ngắn hiển thị trong khung trợ lý */
  title: string
  /** hồ sơ liên quan tới màn hình (để gợi ý chia sẻ) */
  profileIds?: string[]
  /** dữ liệu không cá nhân của màn hình (vd. cung đang chọn) */
  facts?: Record<string, unknown>
  /** công cụ chạy sẵn để đưa kết quả vào ngữ cảnh (chỉ khi hồ sơ được chia sẻ) */
  prefetch?: { name: string; input: Record<string, unknown> }[]
  suggestions?: string[]
  curated?: Explain
}

export interface Turn {
  id: string
  q: string
  status: 'pending' | 'done' | 'error'
  a?: string
  tools?: ToolTrace[]
  error?: AiError
  truncated?: boolean
  step?: string
  screen: string
}

interface Ctx {
  screen: ScreenContext | null
  setScreen: (s: ScreenContext | null) => void
  turns: Turn[]
  open: boolean
  isDesktop: boolean
  openAssistant: (question?: string) => void
  closeAssistant: () => void
  send: (q: string) => void
  retry: (id: string) => void
  cancel: () => void
  clear: () => void
  draft: string
  setDraft: (s: string) => void
  consented: boolean
  giveConsent: () => void
  revokeConsent: () => void
  shared: string[]
  toggleShare: (id: string) => void
  status: 'checking' | 'ready' | 'unconfigured' | 'unreachable' | 'quota' | 'unavailable'
  statusNote?: string
  recheck: () => void
}

const AssistantCtx = createContext<Ctx | null>(null)
export const useAssistant = () => {
  const c = useContext(AssistantCtx)
  if (!c) throw new Error('AssistantProvider missing')
  return c
}

/** Trang gọi hook này để mô tả ngữ cảnh của mình cho KimKim. */
export function useAssistantScreen(s: ScreenContext | null, deps: unknown[]) {
  const { setScreen } = useAssistant()
  useEffect(() => {
    setScreen(s)
    return () => setScreen(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

const DESKTOP_Q = '(min-width: 1100px)'
const todayVN = () => {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  return p
}

export const aiLabelOf = (p: Profile, order: string[]) => (p.sample ? p.name : `Hồ sơ ${String.fromCharCode(65 + Math.max(0, order.indexOf(p.id)))}`)

export function AssistantProvider({ children }: { children: ReactNode }) {
  const nav = useNavigate()
  const loc = useLocation()
  const [screen, setScreenState] = useState<ScreenContext | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [consent, setConsent] = useState(() => read<{ v: number; at: number } | null>('ai.consent', null))
  const [shared, setShared] = useState<string[]>([])
  const [status, setStatus] = useState<Ctx['status']>('checking')
  const [statusNote, setStatusNote] = useState<string | undefined>()
  const pause = useRef<{ until: number; status: Ctx['status']; note: string } | null>(null)
  const [isDesktop, setDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia(DESKTOP_Q).matches)
  const abort = useRef<AbortController | null>(null)
  const lastScreen = useRef<ScreenContext | null>(null)
  const [recent, setRecent] = useState<ScreenContext | null>(null)

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_Q)
    const on = () => setDesktop(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Khi hết hạn mức / máy chủ cấu hình sai: tạm dừng gọi AI, chuyển về giải thích soạn sẵn (không giả lập trả lời)
  const applyHealth = useCallback((st: 'ready' | 'unconfigured' | 'unreachable') => {
    const p = pause.current
    if (p && Date.now() < p.until && st === 'ready') { setStatus(p.status); setStatusNote(p.note); return }
    pause.current = null
    setStatusNote(undefined)
    setStatus(st)
  }, [])
  const recheck = useCallback(() => {
    pause.current = null
    setStatus('checking')
    aiStatus(true).then(applyHealth)
  }, [applyHealth])
  useEffect(() => {
    if (open || loc.pathname === '/kimkim') aiStatus().then(applyHealth)
  }, [open, loc.pathname, applyHealth])

  const setScreen = useCallback((s: ScreenContext | null) => {
    if (s) { lastScreen.current = s; setRecent(s) }
    setScreenState(s)
  }, [])

  const openAssistant = useCallback(
    (question?: string) => {
      if (question) setDraft(question)
      if (window.matchMedia(DESKTOP_Q).matches) setOpen(true)
      else nav('/kimkim', { state: { from: loc.pathname + loc.search } })
    },
    [nav, loc.pathname, loc.search],
  )

  const toggleShare = useCallback((id: string) => setShared((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-4))), [])

  const run = useCallback(
    (turnId: string, q: string, history: { q: string; a: string }[]) => {
      abort.current?.abort()
      const ac = new AbortController()
      abort.current = ac
      const sc = screen ?? lastScreen.current
      const order = shared
      const profiles = shared.map((id) => getProfile(id)).filter((p): p is Profile => Boolean(p))
      const env: ToolEnv = { sharedProfileIds: new Set(profiles.map((p) => p.id)), labelOf: (p) => aiLabelOf(p, order) }
      // Ngữ cảnh gọn: dữ liệu không cá nhân + kết quả tính sẵn cho hồ sơ ĐÃ chia sẻ
      const facts: Record<string, unknown> = { ...(sc?.facts ?? {}) }
      for (const pf of sc?.prefetch ?? []) {
        const pid = (pf.input.profile_id as string | undefined) ?? undefined
        if (pid && !env.sharedProfileIds.has(pid)) continue
        const o = runTool(pf.name, pf.input, env)
        if (o.ok) facts[pf.name] = o.data
      }
      let context: unknown = { screen: sc?.screen ?? 'chung', title: sc?.title, facts }
      if (JSON.stringify(context).length > 5800) context = { screen: sc?.screen ?? 'chung', title: sc?.title, note: 'Ngữ cảnh lớn — hãy gọi công cụ để lấy dữ liệu.', facts: sc?.facts ?? {} }
      ask({
        question: q,
        history,
        context,
        sharedProfiles: profiles.map((p) => ({ id: p.id, label: aiLabelOf(p, order) })),
        env,
        today: todayVN(),
        signal: ac.signal,
        onStep: (step) => setTurns((ts) => ts.map((t) => (t.id === turnId ? { ...t, step } : t))),
      }).then((r) => {
        if (ac.signal.aborted && !r.ok && r.error.code !== 'cancelled') return
        if (!r.ok && ['quota_exhausted', 'not_configured', 'provider_auth', 'model_unavailable', 'provider_region'].includes(r.error.code)) {
          const st: Ctx['status'] = r.error.code === 'quota_exhausted' ? 'quota' : 'unavailable'
          const ms = r.error.retryAfter ? Math.min(r.error.retryAfter * 1000, 24 * 3600 * 1000) : 30 * 60 * 1000
          pause.current = { until: Date.now() + ms, status: st, note: r.error.message }
          setStatus(st)
          setStatusNote(r.error.message)
        }
        setTurns((ts) =>
          ts.map((t) =>
            t.id === turnId ? (r.ok ? { ...t, status: 'done', a: r.text, tools: r.tools, truncated: r.truncated, step: undefined } : { ...t, status: 'error', error: r.error, step: undefined }) : t,
          ),
        )
        if (abort.current === ac) abort.current = null
      })
    },
    [screen, shared],
  )

  const send = useCallback(
    (raw: string) => {
      const q = raw.trim().slice(0, 1200)
      if (!q || abort.current || status !== 'ready') return
      const history = turns.filter((t) => t.status === 'done' && t.a).map((t) => ({ q: t.q, a: t.a! }))
      const id = Math.random().toString(36).slice(2)
      setTurns((ts) => [...ts.slice(-11), { id, q, status: 'pending', screen: (screen ?? lastScreen.current)?.screen ?? 'chung' }])
      setDraft('')
      run(id, q, history)
    },
    [turns, run, screen, status],
  )
  const retry = useCallback(
    (id: string) => {
      const t = turns.find((x) => x.id === id)
      if (!t || abort.current) return
      const history = turns.filter((x) => x.status === 'done' && x.a && x.id !== id).map((x) => ({ q: x.q, a: x.a! }))
      setTurns((ts) => ts.map((x) => (x.id === id ? { ...x, status: 'pending', error: undefined } : x)))
      run(id, t.q, history)
    },
    [turns, run],
  )
  const cancel = useCallback(() => {
    abort.current?.abort()
    abort.current = null
    setTurns((ts) => ts.map((t) => (t.status === 'pending' ? { ...t, status: 'error', error: { code: 'cancelled', message: 'Bạn đã huỷ câu hỏi này.' }, step: undefined } : t)))
  }, [])
  const clear = useCallback(() => {
    abort.current?.abort()
    abort.current = null
    setTurns([])
  }, [])

  const value = useMemo<Ctx>(
    () => ({
      screen: screen ?? recent,
      setScreen,
      turns,
      open,
      isDesktop,
      openAssistant,
      closeAssistant: () => setOpen(false),
      send,
      retry,
      cancel,
      clear,
      draft,
      setDraft,
      consented: consent?.v === CONSENT_VERSION,
      giveConsent: () => {
        const c = { v: CONSENT_VERSION, at: Date.now() }
        write('ai.consent', c)
        setConsent(c)
      },
      revokeConsent: () => {
        write('ai.consent', null)
        setConsent(null)
        setShared([])
      },
      shared,
      toggleShare,
      status,
      statusNote,
      recheck,
    }),
    [screen, recent, setScreen, turns, open, isDesktop, openAssistant, send, retry, cancel, clear, draft, consent, shared, toggleShare, status, statusNote, recheck],
  )
  return <AssistantCtx.Provider value={value}>{children}</AssistantCtx.Provider>
}
